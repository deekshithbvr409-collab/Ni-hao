import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { hasAnyPermission, hasPermission } from "@/lib/rbac/staffPermissions";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import {
  resolveAuthenticatedRoleContext,
  safeSupabaseSignOut,
  signOutAdmin,
} from "@/services/authService";
import { syncCustomerProfile } from "@/services/customerAuthService";
import { signOutStaff } from "@/services/staffAuthService";

const AuthContext = createContext(null);

function clearLocalShoppingCaches() {
  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.removeItem("ni_hao_cart_v1");
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null); // "admin" | "staff" | "customer" | null
  const [adminProfile, setAdminProfile] = useState(null);
  const [staffContext, setStaffContext] = useState(null);
  const [customerProfile, setCustomerProfile] = useState(null);
  const [passwordRecoveryMode, setPasswordRecoveryMode] = useState(false);
  const [staffMigrationRequired, setStaffMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const verifySeqRef = useRef(0);
  const sessionRef = useRef(null);
  const roleRef = useRef(null);
  const adminProfileRef = useRef(null);
  const staffContextRef = useRef(null);

  const clearAllAuthState = useCallback((optionalError = null, { clearCartCache = true } = {}) => {
    verifySeqRef.current += 1;
    sessionRef.current = null;
    roleRef.current = null;
    adminProfileRef.current = null;
    staffContextRef.current = null;
    setSession(null);
    setRole(null);
    setAdminProfile(null);
    setStaffContext(null);
    setCustomerProfile(null);
    setPasswordRecoveryMode(false);
    setAuthError(optionalError);
    setLoading(false);
    if (clearCartCache) {
      clearLocalShoppingCaches();
    }
  }, []);

  const verifySessionRoles = useCallback(async (activeSession, options = {}) => {
    const seq = ++verifySeqRef.current;

    if (!activeSession?.user) {
      sessionRef.current = null;
      roleRef.current = null;
      adminProfileRef.current = null;
      staffContextRef.current = null;
      setSession(null);
      setRole(null);
      setAdminProfile(null);
      setStaffContext(null);
      setCustomerProfile(null);
      setLoading(false);
      return null;
    }

    const isExpired =
      typeof activeSession.expires_at === "number" &&
      activeSession.expires_at * 1000 <= Date.now() + 5000;

    let resolvedSession = activeSession;
    if (isExpired && supabase && !options.skipExpiryRefresh) {
      try {
        const { data: refreshed, error: refreshErr } = await supabase.auth.refreshSession();
        if (seq !== verifySeqRef.current) return null;
        if (refreshErr || !refreshed?.session?.user) {
          await safeSupabaseSignOut(supabase);
          clearAllAuthState("Your session has expired. Please sign in again.");
          return null;
        }
        resolvedSession = refreshed.session;
      } catch {
        if (seq !== verifySeqRef.current) return null;
        await safeSupabaseSignOut(supabase);
        clearAllAuthState("Your session has expired. Please sign in again.");
        return null;
      }
    }

    sessionRef.current = resolvedSession;
    setSession(resolvedSession);

    try {
      const ctx = await resolveAuthenticatedRoleContext(resolvedSession.user.id);
      if (seq !== verifySeqRef.current) return null;

      if (!ctx?.authorized || !ctx?.role) {
        if (supabase) await safeSupabaseSignOut(supabase);
        clearAllAuthState(
          ctx?.reason || "Your account is inactive or lacks a valid role assignment.",
        );
        return null;
      }

      roleRef.current = ctx.role;
      setRole(ctx.role);
      setStaffMigrationRequired(false);
      setAuthError(null);

      if (ctx.role === "admin") {
        adminProfileRef.current = ctx.profile;
        staffContextRef.current = null;
        setAdminProfile(ctx.profile);
        setStaffContext(null);
        setCustomerProfile(null);
        clearLocalShoppingCaches();
        return ctx.profile;
      }

      if (ctx.role === "staff") {
        adminProfileRef.current = null;
        staffContextRef.current = ctx.staffContext;
        setAdminProfile(null);
        setStaffContext(ctx.staffContext);
        setCustomerProfile(null);
        clearLocalShoppingCaches();
        return ctx.staffContext;
      }

      // Customer role
      adminProfileRef.current = null;
      staffContextRef.current = null;
      setAdminProfile(null);
      setStaffContext(null);
      setCustomerProfile(ctx.profile || null);
      return ctx.profile;
    } catch (err) {
      if (seq !== verifySeqRef.current) return null;
      const isSameUser = sessionRef.current?.user?.id === resolvedSession.user.id;
      const msg = String(err?.message || "");
      const isJwtFailure = /jwt|token|expired|unauthorized/i.test(msg);

      if (options.isTokenRefresh && isSameUser && !isJwtFailure && roleRef.current) {
        return adminProfileRef.current || staffContextRef.current;
      }

      if (isJwtFailure && supabase) {
        await safeSupabaseSignOut(supabase);
        clearAllAuthState("Your session has expired. Please sign in again.");
        return null;
      }

      roleRef.current = null;
      adminProfileRef.current = null;
      staffContextRef.current = null;
      setRole(null);
      setAdminProfile(null);
      setStaffContext(null);
      setCustomerProfile(null);
      setAuthError(msg || "Unable to verify session privileges.");
      return null;
    } finally {
      if (seq === verifySeqRef.current) {
        setLoading(false);
      }
    }
  }, [clearAllAuthState]);

  const refreshAdmin = useCallback(
    async (explicitSession = null) => {
      if (explicitSession) {
        return verifySessionRoles(explicitSession, { skipExpiryRefresh: true });
      }
      if (!supabase) return null;
      const { data } = await supabase.auth.getSession();
      return verifySessionRoles(data?.session || null);
    },
    [verifySessionRoles],
  );

  const refreshCustomerProfile = useCallback(async (opts = {}) => {
    if (roleRef.current === "admin" || roleRef.current === "staff") {
      return null;
    }
    const cp = await syncCustomerProfile(opts).catch(() => null);
    setCustomerProfile(cp || null);
    return cp;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    let initialHandled = false;

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      initialHandled = true;
      if (event === "PASSWORD_RECOVERY") {
        setPasswordRecoveryMode(true);
      } else if (event === "SIGNED_OUT") {
        clearAllAuthState(null);
        return;
      }
      verifySessionRoles(nextSession, {
        isTokenRefresh: event === "TOKEN_REFRESHED",
        skipExpiryRefresh: event === "SIGNED_IN" || event === "TOKEN_REFRESHED",
      });
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted || initialHandled) return;
      verifySessionRoles(data?.session || null);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [verifySessionRoles, clearAllAuthState]);

  const logout = useCallback(async () => {
    try {
      if (roleRef.current === "staff") {
        await signOutStaff();
      } else {
        await signOutAdmin();
      }
    } finally {
      clearAllAuthState(null, { clearCartCache: true });
    }
  }, [clearAllAuthState]);

  const logoutStaff = useCallback(async () => {
    try {
      await signOutStaff();
    } finally {
      clearAllAuthState(null, { clearCartCache: true });
    }
  }, [clearAllAuthState]);

  const staffProfile = staffContext?.profile || null;
  const staffRole = staffContext?.role || null;
  const staffPermissions = useMemo(
    () => (Array.isArray(staffContext?.permissions) ? staffContext.permissions : []),
    [staffContext],
  );

  const isAdmin = role === "admin" && Boolean(adminProfile?.is_active);
  const isStaff =
    role === "staff" &&
    Boolean(staffProfile && staffProfile.status === "active" && staffRole?.is_active !== false);
  const isCustomer =
    role === "customer" && Boolean(customerProfile && customerProfile.status === "active");
  const canShop = isCustomer;
  const shoppingRestricted = Boolean(session && (isAdmin || isStaff));

  const canStaff = useCallback(
    (permCode) => {
      if (!isStaff) return false;
      return hasPermission(staffPermissions, permCode);
    },
    [isStaff, staffPermissions],
  );

  const canStaffAny = useCallback(
    (permCodes = []) => {
      if (!isStaff) return false;
      return hasAnyPermission(staffPermissions, permCodes);
    },
    [isStaff, staffPermissions],
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        role,
        isAdmin,
        isStaff,
        isCustomer,
        canShop,
        shoppingRestricted,
        adminProfile,
        staffContext,
        staffProfile,
        staffRole,
        staffPermissions,
        customerProfile,
        passwordRecoveryMode,
        setPasswordRecoveryMode,
        refreshCustomerProfile,
        staffMigrationRequired,
        canStaff,
        canStaffAny,
        loading,
        authError,
        setAuthError,
        refreshAdmin,
        logout,
        logoutStaff,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
