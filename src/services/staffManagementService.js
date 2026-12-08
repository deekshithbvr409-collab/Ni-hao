import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { resolveEffectivePermissions } from "@/lib/rbac/staffPermissions";
import { buildAppUrl } from "@/lib/utilities/appUrl";
import { slugify } from "@/lib/utilities/format";
import { logActivity } from "@/services/activityService";

export async function listStaffMetadata() {
  const client = getSupabaseClient();
  const [rolesRes, permsRes] = await Promise.all([
    client
      .from("staff_roles")
      .select("*, staff_role_permissions(permission_code)")
      .order("is_system_role", { ascending: false })
      .order("name", { ascending: true }),
    client.from("staff_permissions").select("*").order("module").order("code"),
  ]);

  if (rolesRes.error || permsRes.error) {
    const err = rolesRes.error || permsRes.error;
    if (isSchemaCacheError(err)) {
      return { roles: [], permissions: [], migrationRequired: true };
    }
    throw new Error(err.message);
  }

  return {
    roles: (rolesRes.data || []).map((r) => ({
      ...r,
      permission_codes: (r.staff_role_permissions || []).map((p) => p.permission_code),
    })),
    permissions: permsRes.data || [],
    migrationRequired: false,
  };
}

export async function saveStaffRole({ id = null, name, description = "", is_active = true, permission_codes = [] }, actorId = null) {
  const client = getSupabaseClient();
  const cleanName = String(name || "").trim();
  if (!cleanName) throw new Error("Role name is required.");

  let roleId = id;
  if (roleId) {
    const { data, error } = await client
      .from("staff_roles")
      .update({
        name: cleanName,
        description: description?.trim() || null,
        is_active: Boolean(is_active),
      })
      .eq("id", roleId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    roleId = data.id;
  } else {
    const slug = slugify(cleanName).replace(/-/g, "_");
    const { data, error } = await client
      .from("staff_roles")
      .insert({
        slug,
        name: cleanName,
        description: description?.trim() || null,
        is_system_role: false,
        is_active: Boolean(is_active),
        created_by: actorId,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    roleId = data.id;
  }

  await client.from("staff_role_permissions").delete().eq("role_id", roleId);
  if (permission_codes.length > 0) {
    const rows = Array.from(new Set(permission_codes)).map((code) => ({
      role_id: roleId,
      permission_code: code,
    }));
    const { error: permErr } = await client.from("staff_role_permissions").insert(rows);
    if (permErr) throw new Error(permErr.message);
  }

  await logActivity("staff_role.saved", "staff_role", roleId, {
    name: cleanName,
    permissionCount: permission_codes.length,
  });

  return roleId;
}

export async function listStaffMembers({ search = "", roleId = "", status = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("staff_profiles")
    .select(
      `
      *,
      staff_roles(id, slug, name, is_active, staff_role_permissions(permission_code)),
      staff_permission_overrides(permission_code, effect, reason)
    `,
    )
    .order("created_at", { ascending: false });

  if (roleId) query = query.eq("role_id", roleId);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) {
    if (isSchemaCacheError(error)) {
      return { items: [], migrationRequired: true };
    }
    throw new Error(error.message);
  }

  let rows = (data || []).map((s) => {
    const rolePerms = (s.staff_roles?.staff_role_permissions || []).map((p) => p.permission_code);
    const effective = resolveEffectivePermissions(rolePerms, s.staff_permission_overrides || []);
    return {
      ...s,
      role_name: s.staff_roles?.name || "Unassigned",
      role_slug: s.staff_roles?.slug || "",
      effective_permissions: effective,
    };
  });

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        (r.full_name || "").toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        (r.staff_code || "").toLowerCase().includes(q) ||
        (r.phone || "").toLowerCase().includes(q) ||
        (r.department || "").toLowerCase().includes(q),
    );
  }

  return { items: rows, migrationRequired: false };
}

export async function getStaffMemberDetail(staffId) {
  const client = getSupabaseClient();
  const [profRes, tasksRes, logsRes, auditRes] = await Promise.all([
    client
      .from("staff_profiles")
      .select(
        `
        *,
        staff_roles(id, slug, name, staff_role_permissions(permission_code)),
        staff_permission_overrides(permission_code, effect, reason, updated_at)
      `,
      )
      .eq("id", staffId)
      .single(),
    client
      .from("staff_tasks")
      .select("*")
      .eq("assigned_to", staffId)
      .order("created_at", { ascending: false })
      .limit(50),
    client
      .from("staff_activity_logs")
      .select("*")
      .eq("staff_id", staffId)
      .order("created_at", { ascending: false })
      .limit(50),
    client
      .from("staff_permission_audit_logs")
      .select("*")
      .eq("staff_id", staffId)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  if (profRes.error) throw new Error(profRes.error.message);

  const profile = profRes.data;
  const tasks = tasksRes.data || [];
  const logs = logsRes.data || [];
  const now = new Date();

  const completedTasks = tasks.filter((t) => t.status === "completed");
  const pendingTasks = tasks.filter((t) => ["pending", "accepted", "in_progress", "under_review"].includes(t.status));
  const overdueTasks = pendingTasks.filter((t) => t.due_at && new Date(t.due_at) < now);

  const completionHours = completedTasks
    .filter((t) => t.completed_at && t.created_at)
    .map((t) => (new Date(t.completed_at) - new Date(t.created_at)) / 36e5);
  const avgCompletionHours =
    completionHours.length > 0
      ? Number((completionHours.reduce((a, b) => a + b, 0) / completionHours.length).toFixed(1))
      : null;

  const rolePerms = (profile.staff_roles?.staff_role_permissions || []).map((p) => p.permission_code);
  const effectivePermissions = resolveEffectivePermissions(
    rolePerms,
    profile.staff_permission_overrides || [],
  );

  return {
    profile,
    effectivePermissions,
    tasks,
    activityLogs: logs,
    permissionAudits: auditRes.data || [],
    performance: {
      tasksAssigned: tasks.length,
      tasksCompleted: completedTasks.length,
      tasksPending: pendingTasks.length,
      tasksOverdue: overdueTasks.length,
      avgCompletionHours,
      ordersProcessed: logs.filter((l) => l.module === "orders").length,
      inventoryUpdates: logs.filter((l) => l.module === "inventory").length,
      supportHandled: logs.filter((l) => l.module === "support" || l.module === "customers").length,
      deliveryUpdates: logs.filter((l) => l.module === "delivery").length,
    },
  };
}

function isEdgeFunctionUnavailable(err, data) {
  if (data?.error) return false;
  if (!err) return false;
  const status = err?.context?.status;
  const msg = String(err?.message || "").toLowerCase();
  return (
    status === 404 ||
    err?.name === "FunctionsFetchError" ||
    err?.name === "FunctionsRelayError" ||
    msg.includes("not_found") ||
    msg.includes("requested function was not found") ||
    msg.includes("failed to send")
  );
}

async function extractEdgeErrorMessage(err, fallbackMsg) {
  try {
    if (err?.context && typeof err.context.json === "function") {
      const payload = await err.context.json();
      if (payload?.error) return payload.error;
    }
  } catch {
    // Ignore non-JSON error context
  }
  return err?.message || fallbackMsg;
}

export async function checkStaffEmailAvailable(email) {
  const client = getSupabaseClient();
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) {
    return { available: false, conflict_type: "invalid", message: "Email address is required." };
  }

  const { data: rpcData, error: rpcErr } = await client.rpc("admin_check_staff_email_available", {
    p_email: cleanEmail,
  });

  if (!rpcErr && rpcData) {
    return rpcData;
  }

  // Fallback check if Migration 010 has not been applied yet
  const [{ data: existingAdmin }, { data: existingStaff }] = await Promise.all([
    client.from("admin_profiles").select("id").ilike("email", cleanEmail).maybeSingle(),
    client.from("staff_profiles").select("id").ilike("email", cleanEmail).maybeSingle(),
  ]);

  if (existingAdmin) {
    return {
      available: false,
      conflict_type: "admin",
      message: "This email belongs to an Administrator account and cannot be used for Staff.",
    };
  }
  if (existingStaff) {
    return {
      available: false,
      conflict_type: "staff",
      message: "A staff account with this email already exists.",
    };
  }

  return { available: true, conflict_type: null, message: null };
}

export async function provisionStaffAccount(
  {
    mode = "create", // "create" | "edge" | "link_uuid"
    auth_user_id = "",
    email,
    password,
    full_name,
    phone = "",
    department = "",
    role_id,
    status = "active",
    responsibilities = "",
    joined_at = "",
    overrides = [],
  },
  actorId = null,
) {
  const client = getSupabaseClient();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanName = String(full_name || "").trim();
  const cleanPhone = phone?.trim() || null;
  const cleanDepartment = department?.trim() || null;
  const cleanResp = responsibilities?.trim() || null;
  const cleanJoined = joined_at || new Date().toISOString().slice(0, 10);

  // Prevent duplicate emails across admin/staff/auth before provisioning
  if (mode !== "link_uuid") {
    const emailCheck = await checkStaffEmailAvailable(cleanEmail);
    if (!emailCheck.available) {
      throw new Error(emailCheck.message || "A staff account with this email already exists.");
    }
  }

  let createdProfile = null;

  if (mode === "link_uuid") {
    let { data, error } = await client.rpc("admin_provision_staff_profile", {
      p_user_id: auth_user_id.trim(),
      p_full_name: cleanName,
      p_email: cleanEmail,
      p_phone: cleanPhone,
      p_role_id: role_id,
      p_status: status,
      p_responsibilities: cleanResp,
      p_joined_at: cleanJoined,
      p_department: cleanDepartment,
    });
    if (error && /p_department|function public\.admin_provision_staff_profile/i.test(error.message || "")) {
      const legacyRes = await client.rpc("admin_provision_staff_profile", {
        p_user_id: auth_user_id.trim(),
        p_full_name: cleanName,
        p_email: cleanEmail,
        p_phone: cleanPhone,
        p_role_id: role_id,
        p_status: status,
        p_responsibilities: cleanResp,
        p_joined_at: cleanJoined,
      });
      data = legacyRes.data;
      error = legacyRes.error;
    }
    if (error) throw new Error(error.message);
    createdProfile = data;
  } else {
    const { data, error } = await client.functions.invoke("manage-staff-account", {
      body: {
        action: "create_staff",
        email: cleanEmail,
        password,
        full_name: cleanName,
        phone: cleanPhone,
        department: cleanDepartment,
        role_id,
        status,
        responsibilities: cleanResp,
        joined_at: cleanJoined,
      },
    });

    if (!error && !data?.error && data?.profile) {
      createdProfile = data.profile;
    } else if (data?.error) {
      throw new Error(data.error);
    } else if (error && !isEdgeFunctionUnavailable(error, data)) {
      throw new Error(await extractEdgeErrorMessage(error, "Failed to create staff account."));
    } else {
      // Fallback cleanly to admin-gated Migration 010 RPC (never calls client auth.signUp)
      const { data: rpcProfile, error: rpcErr } = await client.rpc("admin_create_staff_account", {
        p_full_name: cleanName,
        p_email: cleanEmail,
        p_password: password,
        p_role_id: role_id,
        p_phone: cleanPhone,
        p_department: cleanDepartment,
        p_status: status,
        p_responsibilities: cleanResp,
        p_joined_at: cleanJoined,
      });

      if (rpcErr) {
        if (isSchemaCacheError(rpcErr) || /does not exist|could not find the function/i.test(rpcErr.message || "")) {
          throw new Error(
            "Staff creation backend is not installed yet. Run supabase/migrations/010_staff_auth_and_creation_repair.sql in Supabase SQL Editor (or deploy manage-staff-account Edge Function).",
          );
        }
        throw new Error(rpcErr.message);
      }
      createdProfile = rpcProfile;
    }
  }

  if (createdProfile?.id && overrides.length > 0) {
    await saveStaffPermissionOverrides(createdProfile.id, overrides, actorId, "Initial overrides on creation");
  }

  return createdProfile;
}

export async function updateStaffMemberAdmin(staffId, patch, actorId = null) {
  const client = getSupabaseClient();
  const { data: before } = await client.from("staff_profiles").select("*").eq("id", staffId).single();

  const updateRow = {
    full_name: patch.full_name?.trim(),
    phone: patch.phone !== undefined ? patch.phone?.trim() || null : undefined,
    department: patch.department !== undefined ? patch.department?.trim() || null : undefined,
    avatar_url: patch.avatar_url !== undefined ? patch.avatar_url || null : undefined,
    avatar_storage_path:
      patch.avatar_storage_path !== undefined ? patch.avatar_storage_path || null : undefined,
    role_id: patch.role_id,
    status: patch.status,
    responsibilities:
      patch.responsibilities !== undefined ? patch.responsibilities?.trim() || null : undefined,
    joined_at: patch.joined_at || before?.joined_at,
  };

  Object.keys(updateRow).forEach((k) => {
    if (updateRow[k] === undefined) delete updateRow[k];
  });

  let { data, error } = await client
    .from("staff_profiles")
    .update(updateRow)
    .eq("id", staffId)
    .select("*")
    .single();

  if (error && /department/i.test(error.message || "") && Object.prototype.hasOwnProperty.call(updateRow, "department")) {
    const retryRow = { ...updateRow };
    delete retryRow.department;
    const retryRes = await client
      .from("staff_profiles")
      .update(retryRow)
      .eq("id", staffId)
      .select("*")
      .single();
    data = retryRes.data;
    error = retryRes.error;
  }

  if (error) throw new Error(error.message);

  // Sync Auth ban state best-effort via Edge Function or Migration 010 RPC
  if (patch.status && before?.status !== patch.status) {
    const edgeStatus = await client.functions
      .invoke("manage-staff-account", {
        body: { action: "set_status", staff_id: staffId, status: patch.status },
      })
      .catch(() => ({ error: { message: "edge_unavailable" } }));
    if (edgeStatus?.error) {
      await client
        .rpc("admin_sync_staff_status", { p_staff_id: staffId, p_status: patch.status })
        .catch(() => {});
    }
  }

  await client.from("staff_permission_audit_logs").insert({
    staff_id: staffId,
    action: "staff.profile_updated",
    previous_state: {
      role_id: before?.role_id,
      status: before?.status,
      department: before?.department || null,
    },
    new_state: {
      role_id: data.role_id,
      status: data.status,
      department: data.department || null,
    },
    reason: patch.audit_reason || "Updated by administrator",
    changed_by: actorId,
  });

  if (before?.role_id !== data.role_id || before?.status !== data.status) {
    await client.from("staff_notifications").insert({
      recipient_staff_id: staffId,
      category: "permission",
      title: "Account Role / Status Updated",
      message: `Your account status is "${data.status}". Check your Profile for active permissions.`,
      link_path: "/staff/profile",
      entity_type: "staff_profile",
      entity_id: staffId,
    });
  }

  await logActivity("staff.updated", "staff_profile", staffId, {
    role_id: data.role_id,
    status: data.status,
    department: data.department || null,
  });

  return data;
}

export async function saveStaffPermissionOverrides(staffId, overrides = [], actorId = null, reason = "Override updated by admin") {
  const client = getSupabaseClient();
  const { data: before } = await client
    .from("staff_permission_overrides")
    .select("permission_code, effect")
    .eq("staff_id", staffId);

  await client.from("staff_permission_overrides").delete().eq("staff_id", staffId);

  const valid = (overrides || []).filter((o) => o?.permission_code && ["grant", "revoke"].includes(o?.effect));
  if (valid.length > 0) {
    const rows = valid.map((o) => ({
      staff_id: staffId,
      permission_code: o.permission_code,
      effect: o.effect,
      reason: o.reason || reason,
      updated_by: actorId,
    }));
    const { error } = await client.from("staff_permission_overrides").insert(rows);
    if (error) throw new Error(error.message);
  }

  await client.from("staff_permission_audit_logs").insert({
    staff_id: staffId,
    action: "staff.overrides_updated",
    previous_state: { overrides: before || [] },
    new_state: { overrides: valid },
    reason,
    changed_by: actorId,
  });

  await client.from("staff_notifications").insert({
    recipient_staff_id: staffId,
    category: "permission",
    title: "Individual Permissions Updated",
    message: "An administrator updated your individual permission overrides.",
    link_path: "/staff/profile",
    entity_type: "staff_profile",
    entity_id: staffId,
  });

  await logActivity("staff.overrides_updated", "staff_profile", staffId, {
    overrideCount: valid.length,
  });
}

export async function initiateStaffPasswordReset({ staffId, email, newPassword = "" }) {
  const client = getSupabaseClient();
  const trimmedPw = String(newPassword || "").trim();
  if (trimmedPw) {
    if (trimmedPw.length < 8) {
      throw new Error("Temporary password must be at least 8 characters long.");
    }
    const { data, error } = await client.functions.invoke("manage-staff-account", {
      body: { action: "reset_password", staff_id: staffId, new_password: trimmedPw },
    });
    if (!error && !data?.error) {
      return { method: "direct" };
    }
    if (data?.error) {
      throw new Error(data.error);
    }
    if (error && !isEdgeFunctionUnavailable(error, data)) {
      throw new Error(await extractEdgeErrorMessage(error, "Failed to update staff password."));
    }

    const { error: rpcErr } = await client.rpc("admin_reset_staff_password_direct", {
      p_staff_id: staffId,
      p_new_password: trimmedPw,
    });
    if (rpcErr) {
      throw new Error(
        isSchemaCacheError(rpcErr)
          ? "Direct password reset requires Migration 010 (or the manage-staff-account Edge Function)."
          : rpcErr.message,
      );
    }
    return { method: "direct" };
  }

  const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: buildAppUrl("/auth/callback?next=/staff/reset-password&mode=recovery"),
  });
  if (error) throw new Error(error.message);
  return { method: "email" };
}

export async function listStaffActivityLogsAdmin({
  staffId = "",
  module = "",
  action = "",
  startDate = "",
  endDate = "",
  limit = 100,
} = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("staff_activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (staffId) query = query.eq("staff_id", staffId);
  if (module) query = query.eq("module", module);
  if (action.trim()) query = query.ilike("action", `%${action.trim()}%`);
  if (startDate) query = query.gte("created_at", new Date(startDate).toISOString());
  if (endDate) {
    const d = new Date(endDate);
    d.setHours(23, 59, 59, 999);
    query = query.lte("created_at", d.toISOString());
  }

  const { data, error } = await query;
  if (error) {
    if (isSchemaCacheError(error)) return [];
    throw new Error(error.message);
  }
  return data || [];
}

export async function getTeamPerformanceSummary({ days = 30 } = {}) {
  const client = getSupabaseClient();
  const sinceIso = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const [staffRes, tasksRes, logsRes] = await Promise.all([
    client.from("staff_profiles").select("id, staff_code, full_name, status, staff_roles(name)"),
    client.from("staff_tasks").select("id, assigned_to, status, due_at, created_at, completed_at"),
    client.from("staff_activity_logs").select("id, staff_id, module, created_at").gte("created_at", sinceIso),
  ]);

  if (staffRes.error && isSchemaCacheError(staffRes.error)) {
    return { rows: [], moduleTotals: [], migrationRequired: true };
  }
  const err = [staffRes.error, tasksRes.error, logsRes.error].find(Boolean);
  if (err) throw new Error(err.message);

  const staffList = staffRes.data || [];
  const tasks = tasksRes.data || [];
  const logs = logsRes.data || [];
  const now = new Date();

  const rows = staffList.map((st) => {
    const myTasks = tasks.filter((t) => t.assigned_to === st.id);
    const completed = myTasks.filter((t) => t.status === "completed");
    const pending = myTasks.filter((t) => ["pending", "accepted", "in_progress", "under_review"].includes(t.status));
    const overdue = pending.filter((t) => t.due_at && new Date(t.due_at) < now);
    const myLogs = logs.filter((l) => l.staff_id === st.id);

    const hours = completed
      .filter((t) => t.completed_at && t.created_at)
      .map((t) => (new Date(t.completed_at) - new Date(t.created_at)) / 36e5);

    return {
      id: st.id,
      staff_code: st.staff_code,
      full_name: st.full_name,
      role_name: st.staff_roles?.name || "—",
      status: st.status,
      tasks_assigned: myTasks.length,
      tasks_completed: completed.length,
      tasks_pending: pending.length,
      tasks_overdue: overdue.length,
      avg_completion_hours: hours.length ? Number((hours.reduce((a, b) => a + b, 0) / hours.length).toFixed(1)) : null,
      orders_processed: myLogs.filter((l) => l.module === "orders").length,
      inventory_updates: myLogs.filter((l) => l.module === "inventory").length,
      support_handled: myLogs.filter((l) => l.module === "support" || l.module === "customers").length,
      delivery_updates: myLogs.filter((l) => l.module === "delivery").length,
      total_events: myLogs.length,
    };
  });

  const modMap = new Map();
  for (const l of logs) {
    modMap.set(l.module, (modMap.get(l.module) || 0) + 1);
  }
  const moduleTotals = Array.from(modMap.entries())
    .map(([module, count]) => ({ label: module, value: count }))
    .sort((a, b) => b.value - a.value);

  return { rows, moduleTotals, migrationRequired: false };
}
