import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { useAuth } from "@/features/authentication/AuthContext";

export function ProtectedRoute() {
  const { loading, session, adminProfile, isStaff, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <StatePanel
          kind="loading"
          title="Verifying Administrator Session"
          description="Checking Supabase authentication and PostgreSQL admin profile..."
        />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!adminProfile) {
    const returnPath = isStaff ? "/staff/dashboard" : "/";
    const returnLabel = isStaff ? "Go to Staff Portal" : "Return to Storefront";
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] p-6">
        <div className="max-w-md border border-[var(--border-line)] bg-[var(--bg-surface)] p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-[var(--color-error)]" strokeWidth={1.5} />
          <p className="editorial-label mt-4 text-[var(--text-muted)]">Access Restricted</p>
          <h1 className="mt-2 text-xl font-extrabold uppercase tracking-tight">
            Administrator Privileges Required
          </h1>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Your signed-in account does not hold active administrator authorization.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to={returnPath}>
              <Button size="sm">{returnLabel}</Button>
            </Link>
            <Button size="sm" variant="secondary" onClick={logout}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
