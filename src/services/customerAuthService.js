import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";

export function getEmailRedirectUrl(path = "/auth/callback") {
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}

export function formatCustomerAuthError(err, fallback = "Authentication failed.") {
  const raw = err?.message || fallback;
  const msg = String(raw).toLowerCase();

  if (
    msg.includes("rate limit") ||
    msg.includes("over_email_send_rate_limit") ||
    msg.includes("too many requests") ||
    msg.includes("for security purposes, you can only request this after")
  ) {
    return "Email rate limit reached on Supabase Auth (default built-in SMTP only allows 2 emails/hour). Configure Custom SMTP in Supabase Dashboard -> Authentication -> Emails, or wait before retrying.";
  }

  if (
    msg.includes("error sending confirmation") ||
    msg.includes("error sending magic link") ||
    msg.includes("error sending recovery") ||
    msg.includes("error sending email") ||
    msg.includes("smtp")
  ) {
    return "Supabase could not send the authentication email. Check Supabase Dashboard -> Authentication -> Emails (SMTP Settings) and URL Configuration -> Redirect URLs.";
  }

  if (msg.includes("email not confirmed")) {
    return "Your email address is not verified yet. Check your inbox/spam folder or click 'Resend Verification Email'.";
  }

  return raw;
}

export async function checkRegistrationEmailAvailable(email) {
  const client = getSupabaseClient();
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) {
    return { available: false, message: "Email address is required." };
  }

  const { data, error } = await client.rpc("check_registration_email_available", {
    p_email: cleanEmail,
  });

  if (!error && data) {
    return data;
  }

  // Fallback check if Migration 011 isn't executed remotely yet
  const [{ data: adm }, { data: stf }, { data: cust }] = await Promise.all([
    client.from("admin_profiles").select("id").ilike("email", cleanEmail).maybeSingle(),
    client.from("staff_profiles").select("id").ilike("email", cleanEmail).maybeSingle(),
    client.from("customer_profiles").select("id").ilike("email", cleanEmail).maybeSingle(),
  ]);
  if (adm || stf || cust) {
    return {
      available: false,
      message: "An account with this email already exists. Please sign in instead.",
    };
  }
  return { available: true, message: null };
}

export async function signUpCustomerWithEmail({
  email,
  password,
  fullName,
  phone = "",
  termsAccepted = true,
}) {
  const client = getSupabaseClient();
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();

  const dupCheck = await checkRegistrationEmailAvailable(cleanEmail).catch(() => ({
    available: true,
  }));
  if (dupCheck && dupCheck.available === false) {
    throw new Error(dupCheck.message || "An account with this email already exists.");
  }

  const { data, error } = await client.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      emailRedirectTo: getEmailRedirectUrl("/auth/callback?next=/account"),
      data: {
        full_name: cleanName,
        phone: phone.trim() || null,
      },
    },
  });

  if (error) throw new Error(formatCustomerAuthError(error, "Unable to create account."));

  // Supabase returns identities: [] when an email is already registered cleanly
  if (Array.isArray(data?.user?.identities) && data.user.identities.length === 0) {
    throw new Error("An account with this email address already exists. Please sign in instead.");
  }

  if (data?.session?.user) {
    await syncCustomerProfile({
      fullName: cleanName,
      phone,
      termsAccepted: Boolean(termsAccepted),
    }).catch(() => {});
  }

  return {
    user: data?.user || null,
    session: data?.session || null,
    needsEmailVerification: Boolean(data?.user && !data?.session),
  };
}

export async function signInCustomerWithPassword({ email, password }) {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw new Error(formatCustomerAuthError(error, "Invalid email or password."));
  if (data?.user) {
    await syncCustomerProfile().catch(() => {});
  }
  return data;
}

export async function sendEmailLoginOtp({ email, createCustomerIfMissing = true, nextPath = "/account" }) {
  const client = getSupabaseClient();
  const { error } = await client.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: {
      shouldCreateUser: Boolean(createCustomerIfMissing),
      emailRedirectTo: getEmailRedirectUrl(`/auth/callback?next=${encodeURIComponent(nextPath)}`),
    },
  });
  if (error) throw new Error(formatCustomerAuthError(error, "Failed to send verification code / link."));
}

export async function verifyEmailLoginOtp({ email, token }) {
  const client = getSupabaseClient();
  const cleanCode = String(token || "").trim();
  if (!cleanCode) throw new Error("Enter the verification code from your email.");

  const { data, error } = await client.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: cleanCode,
    type: "email",
  });
  if (error) throw new Error(formatCustomerAuthError(error, "Invalid or expired verification code."));

  if (data?.user) {
    await syncCustomerProfile().catch(() => {});
  }
  return data;
}

export async function resendCustomerSignupVerification(email) {
  const client = getSupabaseClient();
  const { error } = await client.auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
    options: {
      emailRedirectTo: getEmailRedirectUrl("/auth/callback?next=/account"),
    },
  });
  if (error) throw new Error(formatCustomerAuthError(error, "Unable to resend verification email."));
}

export async function sendCustomerPasswordReset(email) {
  const client = getSupabaseClient();
  const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: getEmailRedirectUrl("/auth/callback?next=/account&mode=recovery"),
  });
  if (error) throw new Error(formatCustomerAuthError(error, "Failed to send password reset email."));
}

export async function updateCustomerPassword(newPassword) {
  const client = getSupabaseClient();
  if (!newPassword || newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message || "Failed to update password.");
}

export async function syncCustomerProfile({
  fullName = null,
  phone = null,
  termsAccepted = false,
} = {}) {
  const client = getSupabaseClient();
  let { data, error } = await client.rpc("sync_my_customer_profile", {
    p_full_name: fullName?.trim() || null,
    p_phone: phone?.trim() || null,
    p_terms_accepted: Boolean(termsAccepted),
  });

  if (error && /p_terms_accepted|function public\.sync_my_customer_profile/i.test(error.message || "")) {
    const legacy = await client.rpc("sync_my_customer_profile", {
      p_full_name: fullName?.trim() || null,
      p_phone: phone?.trim() || null,
    });
    data = legacy.data;
    error = legacy.error;
  }

  if (!error) return data;

  // Fallback when Migration 009/011 hasn't been executed yet (still blocks Admins/Staff!)
  if (isSchemaCacheError(error)) {
    const { data: authData } = await client.auth.getUser();
    const u = authData?.user;
    if (!u?.email) return null;

    const [{ data: adm }, { data: stf }] = await Promise.all([
      client.from("admin_profiles").select("id").eq("id", u.id).maybeSingle(),
      client.from("staff_profiles").select("id").eq("id", u.id).maybeSingle(),
    ]);
    if (adm || stf) {
      return null;
    }

    const { data: existing } = await client
      .from("customer_profiles")
      .select("*")
      .eq("auth_user_id", u.id)
      .maybeSingle();

    if (existing) {
      if (fullName || phone) {
        const { data: updated } = await client
          .from("customer_profiles")
          .update({
            full_name: fullName?.trim() || existing.full_name,
            phone: phone?.trim() || existing.phone,
          })
          .eq("id", existing.id)
          .select("*")
          .single();
        return updated || existing;
      }
      return existing;
    }

    const { data: created } = await client
      .from("customer_profiles")
      .insert({
        auth_user_id: u.id,
        full_name: fullName?.trim() || u.user_metadata?.full_name || u.email.split("@")[0],
        email: u.email.toLowerCase(),
        phone: phone?.trim() || u.user_metadata?.phone || null,
        status: "active",
      })
      .select("*")
      .maybeSingle();
    return created || null;
  }

  throw new Error(error.message);
}

export async function fetchCustomerAddresses(customerId) {
  if (!customerId) return [];
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("customer_addresses")
    .select("*")
    .eq("customer_id", customerId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) return [];
  return data || [];
}

export async function saveCustomerAddress(customerId, payload) {
  const client = getSupabaseClient();
  if (payload.is_default) {
    await client
      .from("customer_addresses")
      .update({ is_default: false })
      .eq("customer_id", customerId);
  }
  const line1 =
    payload.address_line_1?.trim() ||
    [payload.house_building, payload.street].filter(Boolean).join(", ");
  const line2 = payload.address_line_2?.trim() || payload.area?.trim() || null;

  const insertRow = {
    customer_id: customerId,
    label: payload.address_type || payload.label?.trim() || "Home",
    address_type: payload.address_type || "Home",
    recipient_name: payload.recipient_name.trim(),
    phone: payload.phone.trim(),
    house_building: payload.house_building?.trim() || null,
    street: payload.street?.trim() || null,
    area: payload.area?.trim() || null,
    address_line_1: line1,
    address_line_2: line2,
    city: payload.city.trim(),
    state: payload.state.trim(),
    pincode: payload.pincode.trim(),
    country: "India",
    is_default: Boolean(payload.is_default),
  };

  let { data, error } = await client
    .from("customer_addresses")
    .insert(insertRow)
    .select("*")
    .single();

  if (error && isSchemaCacheError(error)) {
    const { house_building: _h, street: _s, area: _a, address_type: _t, ...legacyRow } = insertRow;
    ({ data, error } = await client
      .from("customer_addresses")
      .insert(legacyRow)
      .select("*")
      .single());
  }

  if (error) throw new Error(error.message);
  return data;
}

export async function setDefaultCustomerAddress(customerId, addressId) {
  const client = getSupabaseClient();
  await client.from("customer_addresses").update({ is_default: false }).eq("customer_id", customerId);
  const { error } = await client
    .from("customer_addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("customer_id", customerId);
  if (error) throw new Error(error.message);
}

export async function deleteCustomerAddress(addressId) {
  const client = getSupabaseClient();
  const { error } = await client.from("customer_addresses").delete().eq("id", addressId);
  if (error) throw new Error(error.message);
}
