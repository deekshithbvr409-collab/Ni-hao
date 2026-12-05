import { getSupabaseClient } from "@/lib/supabase/client";
import { hasAnyPermission, hasPermission } from "@/lib/rbac/staffPermissions";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { logStaffEvent } from "@/services/staffAuthService";

export async function getStaffDashboardData(staffId, effectivePermissions = []) {
  const client = getSupabaseClient();
  const now = new Date();

  const [tasksRes, notifRes, logsRes] = await Promise.all([
    client
      .from("staff_tasks")
      .select("*")
      .eq("assigned_to", staffId)
      .order("due_at", { ascending: true }),
    client
      .from("staff_notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(12),
    client
      .from("staff_activity_logs")
      .select("*")
      .eq("staff_id", staffId)
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  const tasks = tasksRes.data || [];
  const notifications = notifRes.data || [];
  const activities = logsRes.data || [];

  const result = {
    tasks: {
      total: tasks.length,
      pending: tasks.filter((t) => ["pending", "accepted", "in_progress", "under_review"].includes(t.status)).length,
      completed: tasks.filter((t) => t.status === "completed").length,
      overdue: tasks.filter(
        (t) =>
          ["pending", "accepted", "in_progress", "under_review"].includes(t.status) &&
          t.due_at &&
          new Date(t.due_at) < now,
      ).length,
      recent: tasks.slice(0, 6),
    },
    notifications,
    unreadNotifications: notifications.filter((n) => !n.is_read).length,
    activities,
    ordersSummary: null,
    inventorySummary: null,
    deliverySummary: null,
    supportSummary: null,
    financeSummary: null,
  };

  const optionalQueries = [];

  if (hasPermission(effectivePermissions, "orders.view")) {
    optionalQueries.push(
      client
        .from("orders")
        .select("id, order_number, customer_name_snapshot, order_status, created_at")
        .order("created_at", { ascending: false })
        .limit(40)
        .then(({ data }) => {
          const rows = data || [];
          result.ordersSummary = {
            pendingCount: rows.filter((o) => o.order_status === "pending").length,
            processingCount: rows.filter((o) => ["confirmed", "processing", "packed"].includes(o.order_status)).length,
            recent: rows.slice(0, 5),
          };
        }),
    );
  }

  if (hasAnyPermission(effectivePermissions, ["inventory.view", "inventory.alerts"])) {
    optionalQueries.push(
      Promise.all([
        client
          .from("inventory_levels")
          .select("id, current_stock, low_stock_threshold, product_variants(sku, variant_name, products(name))"),
        client
          .from("inventory_batches")
          .select("id, batch_number, expiry_date, best_before_date, remaining_quantity, product_variants(sku, products(name))")
          .eq("status", "active")
          .gt("remaining_quantity", 0),
      ]).then(([lvlRes, batchRes]) => {
        const levels = lvlRes.data || [];
        const batches = batchRes.data || [];
        const soon = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const lowStock = levels.filter((l) => l.current_stock > 0 && l.current_stock <= l.low_stock_threshold);
        const outStock = levels.filter((l) => l.current_stock <= 0);
        const expiring = batches.filter((b) => {
          const d = b.expiry_date || b.best_before_date;
          return d && new Date(d) <= soon;
        });
        result.inventorySummary = {
          totalVariants: levels.length,
          lowStockCount: lowStock.length,
          outStockCount: outStock.length,
          expiringCount: expiring.length,
          alerts: [...outStock, ...lowStock].slice(0, 5),
        };
      }),
    );
  }

  if (hasPermission(effectivePermissions, "delivery.view")) {
    optionalQueries.push(
      client
        .from("shipments")
        .select("id, order_id, courier_provider, tracking_number, shipment_status, orders(order_number, customer_name_snapshot)")
        .order("updated_at", { ascending: false })
        .limit(40)
        .then(({ data }) => {
          const rows = data || [];
          result.deliverySummary = {
            total: rows.length,
            pendingDispatch: rows.filter((s) => ["pending_dispatch", "pending_assignment", "packed"].includes(s.shipment_status)).length,
            outForDelivery: rows.filter((s) => s.shipment_status === "out_for_delivery").length,
            exceptions: rows.filter((s) => ["rto", "failed_attempt", "returned"].includes(s.shipment_status)).length,
            recent: rows.slice(0, 5),
          };
        }),
    );
  }

  if (hasPermission(effectivePermissions, "customers.support")) {
    optionalQueries.push(
      client
        .from("support_tickets")
        .select("id, ticket_number, subject, status, priority")
        .order("created_at", { ascending: false })
        .limit(40)
        .then(({ data }) => {
          const rows = data || [];
          result.supportSummary = {
            openCount: rows.filter((t) => t.status === "open" || t.status === "in_progress").length,
          };
        }),
    );
  }

  if (hasAnyPermission(effectivePermissions, ["finance.view_summary", "finance.view_invoices"])) {
    optionalQueries.push(
      Promise.all([
        client.from("orders").select("total_amount_inr, order_status").neq("order_status", "cancelled"),
        client.from("invoices").select("id", { count: "exact", head: true }),
      ]).then(([ordRes, invRes]) => {
        const orders = ordRes.data || [];
        result.financeSummary = {
          validRevenueInr: orders.reduce((s, o) => s + Number(o.total_amount_inr || 0), 0),
          validOrdersCount: orders.length,
          invoicesCount: invRes.count || 0,
        };
      }),
    );
  }

  await Promise.all(optionalQueries);
  return result;
}

export async function listTasks({ assignedTo = "", status = "", priority = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("staff_tasks")
    .select("*, staff_profiles:assigned_to(id, staff_code, full_name, email)")
    .order("created_at", { ascending: false });

  if (assignedTo) query = query.eq("assigned_to", assignedTo);
  if (status) query = query.eq("status", status);
  if (priority) query = query.eq("priority", priority);

  const { data, error } = await query;
  if (error) {
    if (isSchemaCacheError(error)) return { items: [], migrationRequired: true };
    throw new Error(error.message);
  }
  return { items: data || [], migrationRequired: false };
}

export async function createStaffTask(payload, actorId = null) {
  const client = getSupabaseClient();
  const code = `NH-TSK-${Math.floor(1000 + Math.random() * 9000)}`;
  const { data, error } = await client
    .from("staff_tasks")
    .insert({
      task_code: code,
      title: String(payload.title || "").trim(),
      description: payload.description?.trim() || null,
      assigned_to: payload.assigned_to,
      assigned_by: actorId,
      priority: payload.priority || "medium",
      status: "pending",
      due_at: payload.due_at ? new Date(payload.due_at).toISOString() : null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  await client.from("staff_notifications").insert({
    recipient_staff_id: payload.assigned_to,
    category: "task",
    title: `New Task Assigned (${code})`,
    message: data.title,
    link_path: "/staff/tasks",
    entity_type: "staff_task",
    entity_id: data.id,
  });

  return data;
}

export async function reassignOrUpdateTaskAdmin(taskId, patch) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("staff_tasks")
    .update({
      title: patch.title?.trim(),
      description: patch.description?.trim() || null,
      assigned_to: patch.assigned_to,
      priority: patch.priority,
      status: patch.status,
      due_at: patch.due_at ? new Date(patch.due_at).toISOString() : null,
    })
    .eq("id", taskId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateTaskStatus(taskId, newStatus) {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("staff_update_task_status", {
    p_task_id: taskId,
    p_new_status: newStatus,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function listTaskComments(taskId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("staff_task_comments")
    .select("*")
    .eq("task_id", taskId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function addTaskComment({ taskId, authorId, authorName, authorRole, body }) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("staff_task_comments")
    .insert({
      task_id: taskId,
      author_id: authorId,
      author_name: authorName,
      author_role: authorRole,
      body: String(body || "").trim(),
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  if (authorRole !== "Administrator") {
    await logStaffEvent({
      action: "task.comment_added",
      module: "tasks",
      targetType: "staff_task",
      targetId: taskId,
    }).catch(() => {});
  }
  return data;
}

export async function listSupportTickets({ status = "", search = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("support_tickets")
    .select(
      "*, customer_profiles(id, full_name, email, phone), orders(id, order_number, order_status), staff_profiles:assigned_to(id, full_name, staff_code)",
    )
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) {
    if (isSchemaCacheError(error)) return { items: [], migrationRequired: true };
    throw new Error(error.message);
  }

  let rows = data || [];
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        (r.ticket_number || "").toLowerCase().includes(q) ||
        (r.subject || "").toLowerCase().includes(q) ||
        (r.customer_profiles?.full_name || "").toLowerCase().includes(q) ||
        (r.orders?.order_number || "").toLowerCase().includes(q),
    );
  }
  return { items: rows, migrationRequired: false };
}

export async function createSupportTicket({ customerId, orderId = null, subject, category = "order_issue", priority = "medium", assignedTo = null }) {
  const client = getSupabaseClient();
  const ticketNumber = `NH-SUP-${Math.floor(1000 + Math.random() * 9000)}`;
  const { data, error } = await client
    .from("support_tickets")
    .insert({
      ticket_number: ticketNumber,
      customer_id: customerId,
      order_id: orderId || null,
      subject: String(subject || "").trim(),
      category,
      priority,
      status: "open",
      assigned_to: assignedTo || null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateSupportTicket(ticketId, patch, isStaffActor = false) {
  const client = getSupabaseClient();
  const updateData = {
    status: patch.status,
    priority: patch.priority,
    assigned_to: patch.assigned_to || null,
    internal_notes: patch.internal_notes ?? undefined,
    resolved_at: patch.status === "resolved" ? new Date().toISOString() : undefined,
  };
  Object.keys(updateData).forEach((k) => {
    if (updateData[k] === undefined) delete updateData[k];
  });

  const { data, error } = await client
    .from("support_tickets")
    .update(updateData)
    .eq("id", ticketId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  if (isStaffActor) {
    await logStaffEvent({
      action: "support.ticket_updated",
      module: "support",
      targetType: "support_ticket",
      targetId: ticketId,
      newValue: { status: data.status },
    }).catch(() => {});
  }
  return data;
}

export async function listTicketMessages(ticketId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("support_ticket_messages")
    .select("*")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function addTicketMessage({ ticketId, senderId, senderType, senderName, message, isInternal = false }) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("support_ticket_messages")
    .insert({
      ticket_id: ticketId,
      sender_id: senderId,
      sender_type: senderType,
      sender_name: senderName,
      message: String(message || "").trim(),
      is_internal: Boolean(isInternal),
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  if (senderType === "staff") {
    await logStaffEvent({
      action: isInternal ? "support.internal_note_added" : "support.reply_sent",
      module: "support",
      targetType: "support_ticket",
      targetId: ticketId,
    }).catch(() => {});
  }
  return data;
}

export async function listStaffNotifications({ filter = "all" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("staff_notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (filter === "unread") query = query.eq("is_read", false);
  const { data, error } = await query;
  if (error) {
    if (isSchemaCacheError(error)) return [];
    throw new Error(error.message);
  }
  return data || [];
}

export async function getUnreadStaffNotificationCount() {
  const client = getSupabaseClient();
  const { count, error } = await client
    .from("staff_notifications")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false);
  if (error) return 0;
  return count || 0;
}

export async function markStaffNotificationRead(id) {
  const client = getSupabaseClient();
  const { error } = await client
    .from("staff_notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function markAllStaffNotificationsRead() {
  const client = getSupabaseClient();
  const { error } = await client
    .from("staff_notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("is_read", false);
  if (error) throw new Error(error.message);
}

export async function updateMyStaffProfile(staffId, { full_name, phone, avatar_url, avatar_storage_path }) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("staff_profiles")
    .update({
      full_name: String(full_name || "").trim(),
      phone: phone?.trim() || null,
      avatar_url: avatar_url || null,
      avatar_storage_path: avatar_storage_path || null,
    })
    .eq("id", staffId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  await logStaffEvent({
    action: "staff.profile_self_updated",
    module: "profile",
    targetType: "staff_profile",
    targetId: staffId,
  }).catch(() => {});

  return data;
}

export async function listMyStaffActivityLogs(staffId, limit = 40) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("staff_activity_logs")
    .select("*")
    .eq("staff_id", staffId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) {
    if (isSchemaCacheError(error)) return [];
    throw new Error(error.message);
  }
  return data || [];
}
