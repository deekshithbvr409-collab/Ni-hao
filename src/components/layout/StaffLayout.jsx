import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Boxes,
  CheckSquare,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  ShoppingCart,
  Sun,
  Truck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { BrandLogo } from "@/components/common/BrandLogo";
import { useAuth } from "@/features/authentication/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { getUnreadStaffNotificationCount } from "@/services/staffOperationsService";

const STAFF_NAV_ITEMS = [
  { to: "/staff/dashboard", label: "Dashboard", icon: LayoutDashboard, perms: ["dashboard.view"] },
  { to: "/staff/tasks", label: "My Tasks", icon: CheckSquare, perms: ["tasks.view", "tasks.manage"] },
  { to: "/staff/orders", label: "Orders", icon: ShoppingCart, perms: ["orders.view"] },
  { to: "/staff/products", label: "Products", icon: Package, perms: ["products.view"] },
  { to: "/staff/inventory", label: "Inventory & Batches", icon: Boxes, perms: ["inventory.view", "inventory.alerts"] },
  { to: "/staff/customers", label: "Customers & Support", icon: Users, perms: ["customers.view", "customers.search", "customers.support"] },
  { to: "/staff/deliveries", label: "Deliveries", icon: Truck, perms: ["delivery.view"] },
  {
    to: "/staff/finance",
    label: "Finance & Reports",
    icon: BarChart3,
    perms: ["finance.view_summary", "finance.view_records", "finance.view_invoices", "reports.view"],
  },
  { to: "/staff/notifications", label: "Notifications", icon: Bell, perms: [] },
  { to: "/staff/profile", label: "Profile & Security", icon: UserCheck, perms: [] },
];

const STAFF_ROUTE_TITLES = {
  "/staff/dashboard": "Staff Dashboard",
  "/staff/tasks": "Tasks & Assignments",
  "/staff/orders": "Order Fulfillment",
  "/staff/products": "Product Catalogue",
  "/staff/inventory": "Inventory & Batches",
  "/staff/customers": "Customers & Support",
  "/staff/deliveries": "Deliveries & Shipments",
  "/staff/finance": "Permitted Finance & Reports",
  "/staff/notifications": "Staff Notifications",
  "/staff/profile": "My Staff Profile",
};

export function StaffLayout() {
  const { staffProfile, staffRole, canStaffAny, logoutStaff } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let mounted = true;
    getUnreadStaffNotificationCount()
      .then((count) => {
        if (mounted) setUnreadCount(count);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [location.pathname]);

  const pageTitle = STAFF_ROUTE_TITLES[location.pathname] || "Staff Operations";
  const visibleNavItems = STAFF_NAV_ITEMS.filter(
    (item) => item.perms.length === 0 || canStaffAny(item.perms),
  );

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logoutStaff();
    } finally {
      setSigningOut(false);
      navigate("/login", { replace: true, state: { signedOut: true } });
    }
  };

  const renderNav = () => (
    <nav aria-label="Staff navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      <p className="editorial-label px-3 pb-2 text-[var(--text-muted)]">Authorized Workspace</p>
      {visibleNavItems.map((item) => {
        const Icon = item.icon;
        const isNotif = item.to === "/staff/notifications";
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-[var(--text-primary)] text-[var(--bg-surface)]"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span>{item.label}</span>
            </span>
            {isNotif && unreadCount > 0 && (
              <span className="ml-2 rounded-[2px] border border-current px-1.5 py-0.5 text-[10px] font-bold leading-none">
                {unreadCount}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-line)] bg-[var(--bg-surface)] lg:flex">
        <div className="border-b border-[var(--border-line)] px-5 py-5">
          <BrandLogo size="sm" subtitle="Staff Portal" />
          {(staffRole || staffProfile?.department) && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {staffRole && <Badge variant="dark">{staffRole.name}</Badge>}
              {staffProfile?.department && (
                <Badge variant="neutral">{staffProfile.department}</Badge>
              )}
            </div>
          )}
        </div>
        {renderNav()}
        <div className="border-t border-[var(--border-line)] p-4">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="mb-3 flex items-center justify-between border border-[var(--border-line)] px-3 py-2 text-xs hover:bg-[var(--bg-subtle)]"
          >
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <p className="truncate text-xs font-semibold">{staffProfile?.full_name || "Staff User"}</p>
          <p className="truncate text-[11px] text-[var(--text-muted)]">
            {staffProfile?.staff_code} · {staffProfile?.email}
          </p>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 border border-[var(--border-line)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[var(--bg-subtle)] disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            {signingOut ? "Signing Out..." : "Sign Out"}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[var(--border-line)] bg-[var(--bg-surface)]">
            <div className="flex items-center justify-between border-b border-[var(--border-line)] px-5 py-4">
              <BrandLogo size="sm" subtitle="Staff Portal" />
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-line)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNav()}
            <div className="border-t border-[var(--border-line)] p-4">
              <button
                type="button"
                disabled={signingOut}
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 border border-[var(--border-line)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" />
                {signingOut ? "Signing Out..." : "Sign Out"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--border-line)] bg-[var(--bg-surface)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open staff menu"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="editorial-label truncate text-[var(--text-muted)]">
                Staff Operations / {staffRole?.name || "Authorized Workspace"}
              </p>
              <h1 className="truncate text-base font-bold sm:text-lg">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="hidden h-10 items-center gap-1.5 border border-[var(--border-line)] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-[var(--bg-subtle)] sm:inline-flex"
              title="Open Storefront"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
              Storefront
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] hover:bg-[var(--bg-subtle)]"
            >
              {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => navigate("/staff/notifications")}
              aria-label="Staff notifications"
              className="relative inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] hover:bg-[var(--bg-subtle)]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--color-error)]" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
