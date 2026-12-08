import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { buildAppUrl } from "@/lib/utilities/appUrl";
import { logActivity } from "@/services/activityService";

const ADMIN_ROUTES = [
  "/dashboard",
  "/products",
  "/categories",
  "/collections",
  "/brands",
  "/suppliers",
  "/inventory",
  "/orders",
  "/payments",
  "/deliveries",
  "/invoices",
  "/customers",
  "/promotions",
  "/banners",
  "/staff-management",
  "/tasks",
  "/reports",
  "/shipping",
  "/tax",
  "/notifications",
  "/activity-logs",
  "/settings",
];

const CUSTOMER_REDIRECT_ROUTES = [
  "/account",
  "/checkout",
  "/cart",
  "/support",
  "/shop",
  "/product/",
  "/country/",
  "/collection/",
  "/category/",
];

/**
 * Resolves the post-login destination strictly from the verified backend role.
 * Never defaults an unrecognized or inactive role into Admin or Staff panels.
 */
export function getRedirectPathForRole(role, requestedPath = "") {
  const cleanPath = String(requestedPath || "").trim();
  if (role === "admin") {
    return ADMIN_ROUTES.some((prefix) => cleanPath.startsWith(prefix))
      ? cleanPath
      : "/dashboard";
  }
  if (role === "staff") {
    if (
      cleanPath.startsWith("/staff/") &&
      cleanPath !== "/staff/login" &&
      cleanPath !== "/staff/reset-password"
    ) {
      return cleanPath;
    }
    return "/staff/dashboard";
  }
  if (role === "customer") {
    if (CUSTOMER_REDIRECT_ROUTES.some((prefix) => cleanPath.startsWith(prefix))) {
      return cleanPath;
    }
    return "/";
  }
  return null;
}

function formatAuthError(err, fallback) {
  const msg = String(err?.message || "").trim();
  if (!msg) return fallback;
  const lower = msg.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Invalid email or password. Please verify your credentials and try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Your email address is not verified yet. Check your inbox or click Resend Verification.";
  }
  if (lower.includes("user is banned") || lower.includes("banned")) {
    return "This account is currently deactivated or suspended. Contact an administrator.";
  }
  if (lower.includes("failed to fetch") || lower.includes("networkerror")) {
    return "Unable to reach the authentication server. Check your internet connection and try again.";
  }
  return msg;
}

export async function safeSupabaseSignOut(client) {
  try {
    await client.auth.signOut({ scope: "global" });
  } catch {
    // Ignore remote revoke error when session is already expired or offline
  }
  try {
    await client.auth.signOut({ scope: "local" });
  } catch {
    // Fallback: remove local Supabase auth storage keys if SDK cleanup fails
    if (typeof window !== "undefined" && window.localStorage) {
      for (const key of Object.keys(window.localStorage)) {
        if (key.startsWith("sb-") && key.endsWith("-auth-token")) {
          window.localStorage.removeItem(key);
        }
      }
    }
  }
}

export async function fetchActiveAdminProfile(userId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("admin_profiles")
    .select("*")
    .eq("id", userId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to verify administrator profile.");
  }
  return data;
}

async function finalizeAdminLogin(client, userId, email, action) {
  try {
    await client
      .from("admin_profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", userId);
  } catch {
    // Non-blocking audit timestamp update
  }
  await logActivity(action, "admin_profile", userId, { email }).catch(() => {});
}

export async function resolveAuthenticatedRoleContext(userId) {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("get_my_authenticated_role_context");

  if (!error && data) {
    return {
      role: data.role || null,
      authorized: Boolean(data.authorized),
      status: data.status || null,
      profile: data.profile || null,
      staffContext: data.staff_context || null,
      reason: data.reason || null,
    };
  }

  if (error && !isSchemaCacheError(error)) {
    throw new Error(error.message || "Unable to verify authenticated role.");
  }

  // Fallback when Migration 011 RPC hasn't been executed on remote yet
  const { data: adminRow, error: adminErr } = await client
    .from("admin_profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (adminErr) throw new Error(adminErr.message);

  if (adminRow) {
    return {
      role: "admin",
      authorized: Boolean(adminRow.is_active),
      status: adminRow.is_active ? "active" : "inactive",
      profile: adminRow,
      staffContext: null,
      reason: adminRow.is_active ? null : "Administrator account is deactivated.",
    };
  }

  const { data: staffData } = await client.rpc("get_my_staff_context");
  if (staffData?.profile) {
    const active =
      staffData.profile.status === "active" && staffData.role?.is_active !== false;
    return {
      role: "staff",
      authorized: active,
      status: staffData.profile.status,
      profile: staffData.profile,
      staffContext: staffData,
      reason: active
        ? null
        : `Staff account is ${staffData.profile.status}. Contact an administrator.`,
    };
  }

  // Customer resolution fallback
  const { data: syncedCust } = await client.rpc("sync_my_customer_profile", {
    p_full_name: null,
    p_phone: null,
  });
  let custRow = syncedCust || null;
  if (!custRow) {
    const { data: fetchedCust } = await client
      .from("customer_profiles")
      .select("*")
      .eq("auth_user_id", userId)
      .maybeSingle();
    custRow = fetchedCust || null;
  }

  if (!custRow) {
    return {
      role: null,
      authorized: false,
      status: "missing",
      profile: null,
      staffContext: null,
      reason: "No valid customer, staff, or administrator profile exists for this account.",
    };
  }

  const custActive = custRow.status === "active";
  return {
    role: "customer",
    authorized: custActive,
    status: custRow.status,
    profile: custRow,
    staffContext: null,
    reason: custActive ? null : "Your customer account is currently inactive.",
  };
}

export async function signInUnified({ email, password }) {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(formatAuthError(error, "Invalid email or password."));
  }

  const user = data?.user;
  const session = data?.session;
  if (!user || !session) {
    throw new Error("Authentication succeeded without an active session.");
  }

  let roleCtx = null;
  try {
    roleCtx = await resolveAuthenticatedRoleContext(user.id);
  } catch (err) {
    await safeSupabaseSignOut(client);
    throw new Error(formatAuthError(err, "Unable to verify account role."));
  }

  if (!roleCtx?.authorized || !roleCtx?.role) {
    await safeSupabaseSignOut(client);
    throw new Error(
      roleCtx?.reason || "Access denied. This account has an inactive or invalid role assignment.",
    );
  }

  if (roleCtx.role === "admin") {
    await finalizeAdminLogin(client, user.id, roleCtx.profile?.email || user.email, "admin.login");
  } else if (roleCtx.role === "staff") {
    await client.rpc("record_staff_login").catch(() => {});
  }

  return {
    session,
    user,
    role: roleCtx.role,
    profile: roleCtx.profile,
    staffContext: roleCtx.staffContext,
  };
}

export async function signInAdmin({ email, password }) {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(formatAuthError(error, "Invalid email or password."));
  }

  const user = data?.user;
  const session = data?.session;
  if (!user || !session) {
    throw new Error("Authentication succeeded without an active session.");
  }

  let profile = null;
  try {
    profile = await fetchActiveAdminProfile(user.id);
  } catch (err) {
    await safeSupabaseSignOut(client);
    throw new Error(formatAuthError(err, "Unable to verify administrator privileges."));
  }

  if (!profile) {
    await safeSupabaseSignOut(client);
    throw new Error(
      "Access denied. This account does not have active administrator privileges.",
    );
  }

  await finalizeAdminLogin(client, user.id, profile.email, "admin.login");
  return { session, user, profile };
}

export async function signOutAdmin() {
  const client = getSupabaseClient();
  await safeSupabaseSignOut(client);
}

export async function sendAdminPasswordReset(email) {
  const client = getSupabaseClient();
  const redirectTo = buildAppUrl("/auth/callback?mode=recovery");
  const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo,
  });
  if (error) {
    throw new Error(formatAuthError(error, "Failed to send password reset email."));
  }
}

export async function updateAdminPassword(newPassword) {
  const client = getSupabaseClient();
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) {
    throw new Error(formatAuthError(error, "Failed to update password."));
  }
}
