import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  HelpCircle,
  LogOut,
  Menu,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Trash2,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/common/Button";
import { useCart } from "@/context/CartContext";
import { SEED_COUNTRIES } from "@/data/globalSnacksSeed";
import { useAuth } from "@/features/authentication/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { formatInr } from "@/lib/utilities/format";
import { getPrimaryProductImageUrl } from "@/lib/utilities/productImages";
import { listCustomerNotifications } from "@/services/customerPortalService";
import {
  fetchActiveCategories,
  fetchStorefrontProducts,
  fetchStorefrontSettings,
} from "@/services/storefrontService";

const TOP_NAV = [
  { to: "/shop", label: "Shop All" },
  { to: "/countries", label: "Countries" },
  { to: "/collections", label: "Collections" },
  { to: "/category/instant-noodles-packaged-ramen", label: "Ramen & Noodles" },
  { to: "/category/chips-crisps", label: "Chips & Snacks" },
];

export function StorefrontLayout() {
  const {
    user,
    isAdmin,
    isStaff,
    isCustomer,
    shoppingRestricted,
    customerProfile,
    adminProfile,
    staffProfile,
    logout,
  } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const {
    items,
    drawerOpen,
    setDrawerOpen,
    itemCount,
    subtotalInr,
    updateQuantity,
    removeItem,
  } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [catalogIndex, setCatalogIndex] = useState({ products: [], categories: [] });
  const [settings, setSettings] = useState(null);
  const [unreadCustomerNotifs, setUnreadCustomerNotifs] = useState(0);
  const searchWrapperRef = useRef(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    fetchStorefrontSettings().then(setSettings).catch(() => {});
    Promise.all([
      fetchStorefrontProducts({ sort: "popular" }).catch(() => []),
      fetchActiveCategories().catch(() => []),
    ]).then(([products, categories]) => setCatalogIndex({ products, categories }));
  }, []);

  useEffect(() => {
    if (!isCustomer) {
      setUnreadCustomerNotifs(0);
      return;
    }
    listCustomerNotifications(30)
      .then((list) => setUnreadCustomerNotifs(list.filter((n) => !n.is_read).length))
      .catch(() => {});
  }, [isCustomer, location.pathname]);

  const suggestions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (q.length < 2) return { products: [], categories: [] };
    const matchedCats = (catalogIndex.categories || [])
      .filter((c) => (c.name || "").toLowerCase().includes(q))
      .slice(0, 3);
    const matchedProds = (catalogIndex.products || [])
      .filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          (p.sku || "").toLowerCase().includes(q) ||
          (p.flavour || "").toLowerCase().includes(q) ||
          (p.country_of_origin || "").toLowerCase().includes(q),
      )
      .slice(0, 5);
    return { products: matchedProds, categories: matchedCats };
  }, [searchTerm, catalogIndex]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const handleBagClick = () => {
    if (shoppingRestricted) return;
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/cart" } } });
      return;
    }
    setDrawerOpen(true);
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* 5.1 Announcement Bar */}
      <div className="bg-[var(--color-black)] px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
          <p className="truncate">
            {settings?.announcement_text ||
              "NI HAO — A WORLD OF SNACKS, ALL IN ONE PLACE · SHELF-STABLE PACKAGED IMPORTS ACROSS INDIA"}
          </p>
          <div className="hidden shrink-0 items-center gap-4 sm:flex">
            <Link to="/support" className="hover:underline">
              Support
            </Link>
            <span className="text-white/30">|</span>
            {isAdmin ? (
              <Link to="/dashboard" className="font-bold text-amber-300 hover:underline">
                Admin Console
              </Link>
            ) : isStaff ? (
              <Link to="/staff/dashboard" className="font-bold text-amber-300 hover:underline">
                Staff Portal
              </Link>
            ) : isCustomer ? (
              <Link to="/account?tab=orders" className="hover:underline">
                My Orders
              </Link>
            ) : (
              <Link to="/register" className="hover:underline">
                Create Account
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Role-Restricted Shopping Notice for Admin / Staff browsing Storefront */}
      {shoppingRestricted && (
        <div className="border-b border-amber-500/40 bg-amber-500/10 px-4 py-2 text-center text-xs">
          <span>
            Signed in as{" "}
            <strong>{isAdmin ? adminProfile?.full_name || "Administrator" : staffProfile?.full_name || "Staff"}</strong>.
            Customer shopping & checkout are disabled for internal accounts.{" "}
          </span>
          <Link
            to={isAdmin ? "/dashboard" : "/staff/dashboard"}
            className="font-bold uppercase tracking-[0.08em] underline"
          >
            Return to {isAdmin ? "Admin Console" : "Staff Portal"}
          </Link>
        </div>
      )}

      {/* 5.2 Main Three-Zone Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-line)] bg-[var(--bg-page)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-4 lg:flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <nav aria-label="Primary categories" className="hidden items-center gap-5 lg:flex">
              {TOP_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                      isActive
                        ? "border-b border-[var(--text-primary)] pb-0.5 text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <Link to="/" className="shrink-0" aria-label="Ni Hao Homepage">
            <BrandLogo src={settings?.logo_url} size="sm" subtitle="A World of Snacks" />
          </Link>

          <div className="flex items-center justify-end gap-2 lg:flex-1">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search snacks"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] hover:bg-[var(--bg-subtle)]"
            >
              <Search className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="hidden h-10 w-10 items-center justify-center border border-[var(--border-line)] hover:bg-[var(--bg-subtle)] sm:inline-flex"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.6} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.6} />
              )}
            </button>

            {isCustomer && (
              <Link
                to="/account?tab=notifications"
                aria-label="Customer notifications"
                className="relative hidden h-10 w-10 items-center justify-center border border-[var(--border-line)] hover:bg-[var(--bg-subtle)] sm:inline-flex"
              >
                <Bell className="h-4 w-4" strokeWidth={1.6} />
                {unreadCustomerNotifs > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--color-error)]" />
                )}
              </Link>
            )}

            <Link
              to={
                isAdmin
                  ? "/dashboard"
                  : isStaff
                    ? "/staff/dashboard"
                    : isCustomer
                      ? "/account"
                      : "/login"
              }
              aria-label="Account portal"
              className="hidden h-10 items-center gap-2 border border-[var(--border-line)] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-[var(--bg-subtle)] sm:inline-flex"
            >
              <User className="h-4 w-4" strokeWidth={1.6} />
              <span className="max-w-28 truncate">
                {isAdmin
                  ? "Admin Console"
                  : isStaff
                    ? "Staff Portal"
                    : isCustomer
                      ? customerProfile?.full_name?.split(" ")[0] || "Account"
                      : "Sign In"}
              </span>
            </Link>

            {!shoppingRestricted && (
              <button
                type="button"
                onClick={handleBagClick}
                aria-label={`Shopping bag (${itemCount} items)`}
                className="relative inline-flex h-10 items-center gap-2 border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] hover:border-[var(--text-primary)]"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                <span className="hidden sm:inline">Bag</span>
                <span className="inline-flex h-5 min-w-5 items-center justify-center bg-[var(--color-ink)] px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Search Overlay Bar + Instant Suggestions */}
        {searchOpen && (
          <div
            ref={searchWrapperRef}
            className="border-t border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-3 sm:px-8 lg:px-12"
          >
            <div className="mx-auto max-w-[1440px]">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="search"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Korean ramen, Japanese KitKat, chips, SKU, flavour, or country..."
                  className="h-10 flex-1 bg-transparent text-sm focus:outline-none"
                />
                <Button type="submit" size="sm">
                  Search
                </Button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              {(suggestions.categories.length > 0 || suggestions.products.length > 0) && (
                <div className="mt-2 grid gap-4 border-t border-[var(--border-line)] pt-3 md:grid-cols-3">
                  {suggestions.categories.length > 0 && (
                    <div>
                      <p className="editorial-label mb-1.5 text-[var(--text-muted)]">Categories</p>
                      <ul className="space-y-1 text-xs">
                        {suggestions.categories.map((cat) => (
                          <li key={cat.id}>
                            <Link
                              to={`/category/${cat.slug}`}
                              onClick={() => setSearchOpen(false)}
                              className="block py-1 font-semibold hover:underline"
                            >
                              {cat.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <p className="editorial-label mb-1.5 text-[var(--text-muted)]">Matching Snacks</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {suggestions.products.map((prod) => {
                        const img = getPrimaryProductImageUrl(prod);
                        return (
                          <Link
                            key={prod.id}
                            to={`/product/${prod.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-2.5 border border-[var(--border-line)] p-2 text-xs hover:border-[var(--text-primary)]"
                          >
                            {img && (
                              <img src={img} alt={prod.name} className="h-9 w-9 object-cover" />
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold">{prod.name}</p>
                              <p className="text-[11px] text-[var(--text-muted)]">
                                {prod.country_of_origin} · {formatInr(prod.selling_price_inr)}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Slide-In Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-80 max-w-[85vw] flex-col bg-[var(--bg-surface)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-4">
              <BrandLogo size="sm" subtitle="A World of Snacks" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="mt-6 flex-1 space-y-3 overflow-y-auto">
              {TOP_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block border-b border-[var(--border-line)] py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/support"
                className="block border-b border-[var(--border-line)] py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Customer Support
              </Link>
              {isCustomer ? (
                <Link
                  to="/account"
                  className="block border-b border-[var(--border-line)] py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  My Account & Orders
                </Link>
              ) : isAdmin ? (
                <Link
                  to="/dashboard"
                  className="block border-b border-[var(--border-line)] py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Admin Console
                </Link>
              ) : isStaff ? (
                <Link
                  to="/staff/dashboard"
                  className="block border-b border-[var(--border-line)] py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Staff Portal
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block border-b border-[var(--border-line)] py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="block border-b border-[var(--border-line)] py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </nav>
            <div className="space-y-2 pt-4">
              {user && (
                <Button variant="secondary" className="w-full" onClick={handleSignOut}>
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </Button>
              )}
              <Button variant="secondary" className="w-full" onClick={toggleTheme}>
                {resolvedTheme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Slide-Over Cart Drawer (Customers Only) */}
      {drawerOpen && isCustomer && !shoppingRestricted && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Shopping Bag"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-line)] bg-[var(--bg-surface)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-line)] px-6 py-4">
              <div>
                <p className="editorial-label text-[var(--text-muted)]">Shopping Bag</p>
                <h2 className="text-base font-bold">{itemCount} Packaged Items</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close bag"
                className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="border border-[var(--border-line)] p-8 text-center">
                  <ShoppingBag className="mx-auto mb-3 h-7 w-7 text-[var(--text-muted)]" strokeWidth={1.5} />
                  <p className="text-xs font-bold uppercase tracking-[0.14em]">Your bag is empty</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Explore packaged snacks, ramen, chocolates, and regional treats from 15 countries.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.variant_id} className="flex gap-3 border-b border-[var(--border-line)] pb-4">
                    <div className="h-20 w-20 shrink-0 border border-[var(--border-line)] bg-[var(--bg-subtle)]">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-[var(--text-muted)]">
                          {item.country_code || "SNK"}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {item.variant_name} · {item.sku}
                      </p>
                      <p className="mt-1 text-xs font-bold">{formatInr(item.selling_price_inr)}</p>
                      {item.is_available === false && (
                        <p className="mt-1 text-[11px] font-semibold text-[var(--color-error)]">
                          Unavailable / Insufficient Stock
                        </p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[var(--border-line)]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variant_id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 hover:bg-[var(--bg-subtle)]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variant_id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 hover:bg-[var(--bg-subtle)]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variant_id)}
                          aria-label="Remove item"
                          className="p-1 text-[var(--text-muted)] hover:text-[var(--color-error)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[var(--border-line)] bg-[var(--bg-subtle)] p-6">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>Subtotal</span>
                  <span>{formatInr(subtotalInr)}</span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Shipping & applicable GST calculated at checkout. FEFO batch dispatch assured.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate("/cart");
                    }}
                  >
                    View Bag
                  </Button>
                  <Button
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate("/checkout");
                    }}
                  >
                    Checkout
                  </Button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Storefront Footer */}
      <footer className="border-t border-[var(--border-line)] bg-[var(--color-black)] text-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="space-y-3">
              <BrandLogo size="sm" subtitle="A World of Snacks" inverse />
              <p className="text-xs leading-relaxed text-white/70">
                A World of Snacks, All in One Place. Commercially packaged, sealed, and shelf-stable
                international snacks and instant noodles delivered across India.
              </p>
              <div className="inline-flex items-center gap-2 border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-white/80">
                <ShieldCheck className="h-3.5 w-3.5" />
                FEFO Batch & Shelf-Life Tracked
              </div>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">
                Shop by Country
              </p>
              <ul className="grid grid-cols-2 gap-1.5 text-xs text-white/80">
                {SEED_COUNTRIES.slice(0, 12).map((c) => (
                  <li key={c.code}>
                    <Link to={`/country/${c.slug}`} className="hover:underline">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">
                Popular Collections
              </p>
              <ul className="space-y-1.5 text-xs text-white/80">
                <li>
                  <Link to="/collection/korean-ramen-collection" className="hover:underline">
                    Korean Ramen Collection
                  </Link>
                </li>
                <li>
                  <Link to="/collection/japanese-snack-collection" className="hover:underline">
                    Japanese Snack Collection
                  </Link>
                </li>
                <li>
                  <Link to="/collection/chocolate-lovers-collection" className="hover:underline">
                    Chocolate Lovers Collection
                  </Link>
                </li>
                <li>
                  <Link to="/collection/spicy-snacks-collection" className="hover:underline">
                    Spicy Snacks Collection
                  </Link>
                </li>
                <li>
                  <Link to="/collection/under-99" className="hover:underline">
                    Under ₹99
                  </Link>
                </li>
                <li>
                  <Link to="/collection/mystery-snack-boxes" className="hover:underline">
                    Mystery Snack Boxes
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">
                Customer Care & Access
              </p>
              <ul className="space-y-1.5 text-xs text-white/80">
                <li>
                  <Link to="/shop" className="hover:underline">
                    Full Packaged Catalogue
                  </Link>
                </li>
                <li>
                  <Link to="/account" className="hover:underline">
                    Customer Account & Orders
                  </Link>
                </li>
                <li>
                  <Link to="/support" className="inline-flex items-center gap-1.5 hover:underline">
                    <HelpCircle className="h-3.5 w-3.5" />
                    Support & FAQs
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:underline">
                    Account Sign In
                  </Link>
                </li>
                {settings?.support_email && (
                  <li className="pt-2 text-white/60">Email: {settings.support_email}</li>
                )}
                {settings?.support_phone && (
                  <li className="text-white/60">Phone: {settings.support_phone}</li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[11px] text-white/50">
            <p>© {new Date().getFullYear()} NI HAO — A World of Snacks, All in One Place.</p>
            <p>Shelf-Stable Packaged Snacks Only · Prices in INR (₹)</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
