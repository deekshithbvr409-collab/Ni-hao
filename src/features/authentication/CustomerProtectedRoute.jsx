import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { useAuth } from "@/features/authentication/AuthContext";

/**
 * Guards customer shopping/cart/checkout and private customer account routes.
 * - Unauthenticated visitors redirect to unified /login (returning after sign-in).
 * - Admin & Staff accounts are strictly blocked from customer carts, checkout, and order placement.
 */
export function CustomerProtectedRoute({ shoppingOnly = false }) {
  const { loading, session, isAdmin, isStaff, isCustomer, role, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <StatePanel
          kind="loading"
          title="Verifying Account Permissions"
          description="Checking your Ni Hao session..."
        />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isAdmin || isStaff || (role && role !== "customer")) {
    const portalDest = isAdmin ? "/dashboard" : isStaff ? "/staff/dashboard" : "/";
    const portalLabel = isAdmin ? "Return to Admin Console" : isStaff ? "Return to Staff Portal" : "Return Home";

    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-[var(--color-error)]" strokeWidth={1.5} />
          <p className="editorial-label mt-4 text-[var(--text-muted)]">Role-Based Restriction</p>
          <h1 className="mt-2 text-2xl font-extrabold uppercase tracking-tight">
            {shoppingOnly
              ? "Shopping & Checkout Restricted"
              : "Customer Account Access Restricted"}
          </h1>
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            {isAdmin
              ? "Administrator accounts cannot maintain a personal shopping bag, proceed through customer checkout, or place customer orders."
              : isStaff
                ? "Staff accounts cannot shop or place customer orders. Process existing customer orders through the Staff Portal instead."
                : "Your account is not authorized for customer shopping access."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {(isAdmin || isStaff) && (
              <Link to={portalDest}>
                <Button>{portalLabel}</Button>
              </Link>
            )}
            <Button variant="secondary" onClick={logout}>
              Sign Out & Switch Account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!isCustomer) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
