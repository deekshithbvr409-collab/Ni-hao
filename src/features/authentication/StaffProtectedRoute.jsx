import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { useAuth } from "@/features/authentication/AuthContext";

/**
 * Route guard for the Staff Panel (/staff/*).
 * Enforces an authenticated Supabase session AND an active row in public.staff_profiles
 * with an active staff role. Unauthenticated users or non-staff accounts
 * are redirected to unified /login.
 */
export function StaffProtectedRoute({ requiredPermission = null, requiredAny = null }) {
  const { loading, session, staffProfile, staffRole, canStaff, canStaffAny, logoutStaff } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <StatePanel
          kind="loading"
          title="Verifying Staff Session"
          description="Checking Supabase authentication and PostgreSQL staff permissions..."
        />
      </div>
    );
  }

  if (
    !session ||
    !staffProfile ||
    staffProfile.status !== "active" ||
    staffRole?.is_active === false
  ) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const denied =
    (requiredPermission && !canStaff(requiredPermission)) ||
    (requiredAny && !canStaffAny(requiredAny));

  if (denied) {
    return (
      <div className="p-6">
        <StatePanel
          kind="error"
          title="Access Restricted"
          description="You do not have the required permission to access this module. Contact an administrator if this should be enabled."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/staff/profile">
                <Button size="sm" variant="secondary">
                  View My Profile & Permissions
                </Button>
              </Link>
              <Button size="sm" variant="ghost" onClick={logoutStaff}>
                Sign Out
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  return <Outlet />;
}
