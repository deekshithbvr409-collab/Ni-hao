import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";

export const ALLOWED_ORDER_TRANSITIONS = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "packed", "cancelled"],
  processing: ["packed", "shipped", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["out_for_delivery", "delivered", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export function getAllowedNextOrderStatuses(currentStatus) {
  return ALLOWED_ORDER_TRANSITIONS[currentStatus] || [];
}

export async function listOrders({
  search = "",
  status = "",
  paymentStatus = "",
  page = 1,
  pageSize = 20,
} = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("orders")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (status) query = query.eq("order_status", status);
  if (paymentStatus) query = query.eq("payment_status", paymentStatus);
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(
      `order_number.ilike.${term},customer_name_snapshot.ilike.${term},customer_email_snapshot.ilike.${term}`,
    );
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return { items: data || [], total: count || 0 };
}

export async function getOrderDetail(orderId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("orders")
    .select(
      `
      *,
      order_items(*),
      order_status_history(*),
      payment_records(*)
    `,
    )
    .eq("id", orderId)
    .single();
  if (error) throw new Error(error.message);
  if (data?.order_status_history) {
    data.order_status_history.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  // Safely attach Phase 2 Shipment, Invoice & Refunds if Migration 007 has run
  const [shipRes, invRes, refRes] = await Promise.all([
    client.from("shipments").select("*").eq("order_id", orderId).maybeSingle(),
    client.from("invoices").select("*").eq("order_id", orderId).maybeSingle(),
    client.from("refund_records").select("*").eq("order_id", orderId).order("created_at", { ascending: false }),
  ]);

  return {
    ...data,
    shipment: shipRes.error && isSchemaCacheError(shipRes.error) ? null : shipRes.data || null,
    invoice: invRes.error && isSchemaCacheError(invRes.error) ? null : invRes.data || null,
    refunds: refRes.error && isSchemaCacheError(refRes.error) ? [] : refRes.data || [],
  };
}

export async function updateOrderStatus({
  orderId,
  currentStatus = null,
  newStatus,
  note = "",
  cancellationReason = "",
}) {
  if (currentStatus) {
    const allowed = getAllowedNextOrderStatuses(currentStatus);
    if (!allowed.includes(newStatus)) {
      throw new Error(
        `Invalid order status transition from "${currentStatus}" to "${newStatus}". Allowed next statuses: ${
          allowed.length ? allowed.join(", ") : "none (terminal state)"
        }.`,
      );
    }
  }
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("update_order_status_admin", {
    p_order_id: orderId,
    p_new_status: newStatus,
    p_note: note?.trim() || null,
    p_cancellation_reason: cancellationReason?.trim() || null,
  });
  if (error) throw new Error(error.message);
  return data;
}
