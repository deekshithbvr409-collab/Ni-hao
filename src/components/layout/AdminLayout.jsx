import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Boxes,
  CheckSquare,
  CreditCard,
  ExternalLink,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Percent,
  ReceiptIndianRupee,
  Search,
  Settings,
  ShoppingCart,
  Sun,
  Truck,
  UserCheck,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/features/authentication/AuthContext";
import { getUnreadNotificationCount } from "@/services/notificationService";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Catalogue & Supply",
    items: [
      { to: "/products", label: "Products", icon: Package },
      { to: "/categories", label: "Categories", icon: FolderTree },
      { to: "/collections", label: "Collections", icon: Layers },
      { to: "/brands", label: "Brands", icon: Award },
      { to: "/suppliers", label: "Suppliers", icon: Warehouse },
      { to: "/inventory", label: "Inventory", icon: Boxes },
    ],
  },
  {
    label: "Sales & Marketing",
    items: [
      { to: "/orders", label: "Orders", icon: ShoppingCart },
      { to: "/payments", label: "Payments & Refunds", icon: CreditCard },
      { to: "/deliveries", label: "Deliveries & Shipments", icon: Truck },
      { to: "/invoices", label: "GST & Invoices", icon: FileText },
      { to: "/customers", label: "Customers", icon: Users },
      { to: "/promotions", label: "Promotions", icon: Percent },
      { to: "/banners", label: "Banners & Content", icon: ImageIcon },
    ],
  },
  {
    label: "Operations & Governance",
    items: [
      { to: "/staff-management", label: "Staff & Permissions", icon: UserCheck },
      { to: "/tasks", label: "Team Tasks & Support", icon: CheckSquare },
      { to: "/reports", label: "Reports & Analytics", icon: BarChart3 },
      { to: "/shipping", label: "Shipping Settings", icon: Truck },
      { to: "/tax", label: "GST & Tax Settings", icon: ReceiptIndianRupee },
      { to: "/notifications", label: "Notifications", icon: Bell },
      { to: "/activity-logs", label: "Activity Logs", icon: Activity },
      { to: "/settings", label: "Website Settings", icon: Settings },
    ],
  },
];

const ROUTE_TITLES = {
  "/dashboard": "Dashboard",
  "/products": "Products",
  "/categories": "Categories",
  "/collections": "Collections",
  "/brands": "Brands",
  "/suppliers": "Suppliers",
  "/inventory": "Inventory",
  "/orders": "Orders",
  "/payments": "Payments & Refunds",
  "/deliveries": "Deliveries & Shipments",
  "/invoices": "GST & Invoices",
  "/customers": "Customers",
  "/promotions": "Promotions",
  "/banners": "Banners & Content",
  "/staff-management": "Staff & RBAC Management",
  "/tasks": "Team Tasks & Support",
  "/reports": "Reports & Analytics",
  "/shipping": "Shipping Settings",
  "/tax": "GST & Tax Settings",
  "/notifications": "Notifications",
  "/activity-logs": "Activity Logs",
  "/settings": "Website Settings",
};

export function AdminLayout() {
  const { adminProfile, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const profileMenuRef = useRef(null);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setProfileOpen(false);
    try {
      await logout();
    } finally {
      setSigningOut(false);
      navigate("/login", { replace: true, state: { signedOut: true } });
    }
  };

  const pageTitle = ROUTE_TITLES[location.pathname] || "Admin";
  const currentGroup =
    NAV_GROUPS.find((g) => g.items.some((item) => item.to === location.pathname))?.label ||
    "Console";

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!profileOpen) return undefined;
    const handlePointerDown = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  useEffect(() => {
    let active = true;
    getUnreadNotificationCount()
      .then((c) => {
        if (active) setUnreadCount(c);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    navigate(`/products?q=${encodeURIComponent(q)}`);
  };

  const renderNavContent = (collapsed = false) => (
    <div className="flex h-full flex-col bg-[var(--bg-sidebar)] text-[var(--text-sidebar)]">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        {!collapsed ? (
          <BrandLogo size="sm" subtitle="Admin Console" inverse />
        ) : (
          <BrandLogo size="sm" showText={false} inverse className="mx-auto" />
        )}
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Admin sidebar" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-sidebar-muted)]">
                {group.label}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-[2px] px-2.5 py-2 text-xs font-medium tracking-[0.04em] transition-colors ${
                          isActive
                            ? "bg-[var(--bg-sidebar-active)] text-white"
                            : "text-[var(--text-sidebar)]/80 hover:bg-[var(--bg-sidebar-hover)] hover:text-white"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          disabled={signingOut}
          onClick={handleLogout}
          title="Sign Out"
          className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-white/20 px-2.5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-white/10 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.6} />
          {!collapsed && <span>{signingOut ? "Signing Out..." : "Sign Out"}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[var(--border-line)] transition-all duration-200 lg:block ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(sidebarCollapsed)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[80vw]">{renderNavContent(false)}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--border-line)] bg-[var(--bg-surface)] px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label="Toggle sidebar width"
              className="hidden h-10 w-10 items-center justify-center border border-[var(--border-line)] lg:inline-flex"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Admin / {currentGroup}
              </p>
              <h1 className="truncate text-base font-bold tracking-tight">{pageTitle}</h1>
            </div>
          </div>

          <form onSubmit={handleGlobalSearch} className="hidden max-w-xs flex-1 md:flex">
            <div className="relative w-full">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.6}
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search products or SKU..."
                aria-label="Global product search"
                className="h-9 w-full rounded-[2px] border border-[var(--border-line)] bg-[var(--bg-page)] pl-9 pr-3 text-xs placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)]"
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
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
              onClick={() => navigate("/notifications")}
              aria-label="Notifications"
              className="relative inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] hover:bg-[var(--bg-subtle)]"
            >
              <Bell className="h-4 w-4" strokeWidth={1.6} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center bg-[var(--color-error)] px-1 text-[9px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] hover:bg-[var(--bg-subtle)]"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.6} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.6} />
              )}
            </button>

            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((v) => !v)}
                className="inline-flex h-10 items-center gap-2 border border-[var(--border-line)] px-3 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
              >
                <span className="hidden sm:inline">{adminProfile?.full_name || "Admin"}</span>
                <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                  {adminProfile?.role || "admin"}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-1 w-56 border border-[var(--border-line)] bg-[var(--bg-surface)] p-3 shadow-sm">
                  <p className="truncate text-xs font-bold">{adminProfile?.full_name}</p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">
                    {adminProfile?.email}
                  </p>
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleLogout}
                    className="mt-3 flex w-full items-center gap-2 border-t border-[var(--border-line)] pt-2.5 text-left text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-error)] hover:underline disabled:opacity-60"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {signingOut ? "Signing Out..." : "Sign Out"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
