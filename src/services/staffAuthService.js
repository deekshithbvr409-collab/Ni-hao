import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { buildAppUrl } from "@/lib/utilities/appUrl";
import { safeSupabaseSignOut } from "@/services/authService";

function formatStaffAuthError(err, fallback) {
  const msg = String(err?.message || "").trim();
  if (!msg) return fallback;
  const lower = msg.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Invalid staff email or password. Please verify your credentials.";
  }
  if (lower.includes("user is banned") || lower.includes("banned")) {
    return "Your staff account is currently suspended or inactive. Contact an administrator.";
  }
  if (lower.includes("failed to fetch") || lower.includes("networkerror")) {
    return "Unable to reach the authentication server. Check your internet connection and try again.";
  }
  return msg;
}

export async function fetchStaffAuthContext() {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("get_my_staff_context");

  if (error) {
    if (isSchemaCacheError(error)) {
      return { context: null, migrationRequired: true };
    }
    throw new Error(error.message || "Failed to load staff context.");
  }

  return { context: data || null, migrationRequired: false };
}

export async function recordStaffLoginAudit() {
  const client = getSupabaseClient();
  await client.rpc("record_staff_login").catch(() => {});
}

export async function logStaffEvent({
  action,
  module,
  targetType = null,
  targetId = null,
  previousValue = null,
  newValue = null,
  context = {},
}) {
  const client = getSupabaseClient();
  const { error } = await client.rpc("log_staff_activity", {
    p_action: action,
    p_module: module,
    p_target_type: targetType,
    p_target_id: targetId ? String(targetId) : null,
    p_previous_value: previousValue,
    p_new_value: newValue,
    p_context: context,
  });
  if (error && !isSchemaCacheError(error)) {
    throw new Error(error.message);
  }
}

async function validateLoadedStaffContext(client, context, migrationRequired) {
  if (migrationRequired) {
    await safeSupabaseSignOut(client);
    throw new Error(
      "Staff tables are not yet provisioned. Ask an administrator to run Migration 008.",
    );
  }

  const profile = context?.profile;
  if (!profile) {
    await safeSupabaseSignOut(client);
    throw new Error(
      "Access denied. This account is not registered as a Ni Hao staff member.",
    );
  }

  if (profile.status !== "active") {
    await safeSupabaseSignOut(client);
    throw new Error(
      `Your staff account is currently ${profile.status}. Please contact an administrator.`,
    );
  }

  if (context?.role && context.role.is_active === false) {
    await safeSupabaseSignOut(client);
    throw new Error("Your assigned staff role is inactive. Please contact an administrator.");
  }
}

export async function signInStaff({ email, password }) {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(formatStaffAuthError(error, "Invalid email or password."));
  }

  const user = data?.user;
  const session = data?.session;
  if (!user || !session) {
    throw new Error("Authentication succeeded without an active session.");
  }

  const { context, migrationRequired } = await fetchStaffAuthContext();
  await validateLoadedStaffContext(client, context, migrationRequired);

  await recordStaffLoginAudit();
  const refreshed = await fetchStaffAuthContext();

  return {
    session,
    user,
    staffContext: refreshed.context || context,
  };
}

export async function signOutStaff() {
  const client = getSupabaseClient();
  try {
    // Timeout log insert cleanly so expired/offline sign-out never hangs
    await Promise.race([
      logStaffEvent({
        action: "staff.logout",
        module: "authentication",
        targetType: "staff_profile",
      }),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);
  } catch {
    // Non-blocking audit event
  }
  await safeSupabaseSignOut(client);
}

export async function sendStaffPasswordReset(email) {
  const client = getSupabaseClient();
  const redirectTo = buildAppUrl("/auth/callback?next=/staff/reset-password&mode=recovery");
  const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo,
  });
  if (error) {
    throw new Error(formatStaffAuthError(error, "Failed to send staff password reset email."));
  }
}

export async function updateStaffPassword(newPassword) {
  const client = getSupabaseClient();
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) {
    throw new Error(formatStaffAuthError(error, "Failed to update password."));
  }
  await logStaffEvent({
    action: "staff.password_updated",
    module: "authentication",
    targetType: "staff_profile",
  }).catch(() => {});
}
