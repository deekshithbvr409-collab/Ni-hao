// Supabase Edge Function: manage-staff-account
// Deploy with: supabase functions deploy manage-staff-account
// Uses SUPABASE_SERVICE_ROLE_KEY strictly server-side after verifying that the
// caller JWT belongs to an active row in public.admin_profiles.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return jsonResponse(500, { error: "Missing Supabase server environment variables." });
    }

    const authHeader = req.headers.get("Authorization") ?? "";
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userErr } = await callerClient.auth.getUser();
    if (userErr || !userData?.user) {
      return jsonResponse(401, { error: "Unauthorized caller." });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Strictly verify active admin row in public.admin_profiles (never rely on user_metadata)
    const { data: adminRow, error: adminErr } = await adminClient
      .from("admin_profiles")
      .select("id, email, is_active")
      .eq("id", userData.user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (adminErr || !adminRow) {
      return jsonResponse(403, { error: "Forbidden: active administrator profile required." });
    }

    const body = await req.json();
    const { action } = body;

    if (action === "create_staff") {
      const {
        email,
        password,
        full_name,
        phone,
        department,
        role_id,
        status = "active",
        responsibilities,
        joined_at,
      } = body;
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanName = String(full_name || "").trim();

      if (!cleanEmail || !password || !cleanName || !role_id) {
        return jsonResponse(400, { error: "email, password, full_name, and role_id are required." });
      }
      if (String(password).length < 8) {
        return jsonResponse(400, { error: "Password must be at least 8 characters long." });
      }

      const [{ data: existingAdmin }, { data: existingStaff }] = await Promise.all([
        adminClient.from("admin_profiles").select("id").ilike("email", cleanEmail).maybeSingle(),
        adminClient.from("staff_profiles").select("id").ilike("email", cleanEmail).maybeSingle(),
      ]);
      if (existingAdmin) {
        return jsonResponse(409, {
          error: "This email belongs to an Administrator account and cannot be used for Staff.",
        });
      }
      if (existingStaff) {
        return jsonResponse(409, { error: "A staff account with this email already exists." });
      }

      const { data: createdAuth, error: createAuthErr } = await adminClient.auth.admin.createUser({
        email: cleanEmail,
        password: String(password),
        email_confirm: true,
        ban_duration: status === "active" ? "none" : "876000h",
        user_metadata: { full_name: cleanName },
      });

      if (createAuthErr || !createdAuth?.user) {
        return jsonResponse(400, { error: createAuthErr?.message || "Failed to create Auth user." });
      }

      const { data: codeVal } = await adminClient.rpc("nextval_staff_code").catch(() => ({ data: null }));
      const staffCode = codeVal || `NH-STF-${Math.floor(1000 + Math.random() * 9000)}`;

      const { data: profile, error: profErr } = await adminClient
        .from("staff_profiles")
        .insert({
          id: createdAuth.user.id,
          staff_code: staffCode,
          full_name: cleanName,
          email: cleanEmail,
          phone: phone ? String(phone).trim() : null,
          department: department ? String(department).trim() : null,
          role_id,
          status,
          responsibilities: responsibilities ? String(responsibilities).trim() : null,
          joined_at: joined_at || new Date().toISOString().slice(0, 10),
          created_by: adminRow.id,
        })
        .select("*")
        .single();

      if (profErr) {
        await adminClient.auth.admin.deleteUser(createdAuth.user.id).catch(() => {});
        return jsonResponse(400, { error: profErr.message });
      }

      await Promise.all([
        adminClient.from("staff_permission_audit_logs").insert({
          staff_id: profile.id,
          action: "staff.created",
          new_state: profile,
          reason: "Provisioned via manage-staff-account Edge Function",
          changed_by: adminRow.id,
        }),
        adminClient.from("staff_notifications").insert({
          recipient_staff_id: profile.id,
          category: "permission",
          title: "Welcome to Ni Hao Staff Operations",
          message: `Your staff account (${profile.staff_code}) has been activated. Sign in with your email and password.`,
          link_path: "/staff/dashboard",
          entity_type: "staff_profile",
          entity_id: profile.id,
        }),
      ]).catch(() => {});

      return jsonResponse(201, { profile });
    }

    if (action === "set_status") {
      const { staff_id, status } = body;
      if (!staff_id || !["active", "suspended", "inactive"].includes(status)) {
        return jsonResponse(400, { error: "Invalid staff_id or status." });
      }

      const { data: updated, error: updErr } = await adminClient
        .from("staff_profiles")
        .update({ status })
        .eq("id", staff_id)
        .select("*")
        .single();
      if (updErr) return jsonResponse(400, { error: updErr.message });

      // Ban/unban Auth login cleanly if suspended or inactive
      await adminClient.auth.admin.updateUserById(staff_id, {
        ban_duration: status === "active" ? "none" : "876000h",
      });

      return jsonResponse(200, { profile: updated });
    }

    if (action === "reset_password") {
      const { staff_id, new_password } = body;
      if (!staff_id || !new_password || String(new_password).length < 8) {
        return jsonResponse(400, { error: "staff_id and new_password (min 8 chars) required." });
      }
      const { error: pwErr } = await adminClient.auth.admin.updateUserById(staff_id, {
        password: String(new_password),
      });
      if (pwErr) return jsonResponse(400, { error: pwErr.message });

      await adminClient.from("staff_notifications").insert({
        recipient_staff_id: staff_id,
        category: "permission",
        title: "Account Password Reset",
        message: "Your password was reset by an administrator. Please update it in your Staff Profile if needed.",
        link_path: "/staff/profile",
      });

      return jsonResponse(200, { success: true });
    }

    return jsonResponse(400, { error: "Unsupported action." });
  } catch (err) {
    return jsonResponse(500, { error: err instanceof Error ? err.message : "Internal server error" });
  }
});
