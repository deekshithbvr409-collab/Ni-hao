import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { logActivity } from "@/services/activityService";

export async function listPayments({
  search = "",
  status = "",
  method = "",
  fromDate = "",
  toDate = "",
  reconciliationStatus = "",
  page = 1,
  pageSize = 20,
} = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("payment_records")
    .select(
      "*, orders(id, order_number, customer_name_snapshot, customer_email_snapshot, total_amount_inr, order_status, payment_status, reconciliation_status)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("payment_status", status);
  }
  if (method) {
    query = query.eq("payment_method", method);
  }
  if (fromDate) {
    query = query.gte("created_at", `${fromDate}T00:00:00.000Z`);
  }
  if (toDate) {
    query = query.lte("created_at", `${toDate}T23:59:59.999Z`);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let { data, error, count } = await query.range(from, to);

  if (error && isSchemaCacheError(error)) {
    const fallback = await client
      .from("payment_records")
      .select(
        "*, orders(id, order_number, customer_name_snapshot, customer_email_snapshot, total_amount_inr, order_status, payment_status)",
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .range(from, to);
    data = fallback.data;
    error = fallback.error;
    count = fallback.count;
  }

  if (error) throw new Error(error.message);

  let rows = data || [];
  if (reconciliationStatus) {
    rows = rows.filter(
      (r) => (r.orders?.reconciliation_status || "unreconciled") === reconciliationStatus,
    );
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        (r.gateway_payment_id || "").toLowerCase().includes(q) ||
        (r.gateway_order_id || "").toLowerCase().includes(q) ||
        (r.orders?.order_number || "").toLowerCase().includes(q) ||
        (r.orders?.customer_name_snapshot || "").toLowerCase().includes(q) ||
        (r.orders?.customer_email_snapshot || "").toLowerCase().includes(q),
    );
  }

  return { items: rows, total: count || 0 };
}

export async function getPaymentMetrics() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("payment_records")
    .select("payment_status, payment_method, amount_inr");
  if (error) throw new Error(error.message);

  let collectedInr = 0;
  let pendingInr = 0;
  let failedCount = 0;
  let codPendingCount = 0;

  for (const r of data || []) {
    const amt = Number(r.amount_inr || 0);
    if (r.payment_status === "captured" || r.payment_status === "cod_collected") {
      collectedInr += amt;
    }
    if (
      r.payment_status === "pending" ||
      r.payment_status === "authorized" ||
      r.payment_status === "cod_pending"
    ) {
      pendingInr += amt;
    }
    if (r.payment_status === "cod_pending") {
      codPendingCount += 1;
    }
    if (r.payment_status === "failed") {
      failedCount += 1;
    }
  }

  let refundedInr = 0;
  let refundTableMissing = false;
  const { data: refunds, error: refundErr } = await client
    .from("refund_records")
    .select("refund_amount_inr, refund_status");
  if (refundErr) {
    if (isSchemaCacheError(refundErr)) {
      refundTableMissing = true;
    } else {
      throw new Error(refundErr.message);
    }
  } else {
    refundedInr = (refunds || [])
      .filter((r) => r.refund_status === "processed")
      .reduce((s, r) => s + Number(r.refund_amount_inr || 0), 0);
  }

  return {
    collectedInr,
    pendingInr,
    failedCount,
    codPendingCount,
    refundedInr,
    totalCount: (data || []).length,
    refundTableMissing,
  };
}

export async function updatePaymentRecordStatus({
  paymentId,
  orderId,
  paymentStatus,
  gatewayPaymentId,
  note,
}) {
  const client = getSupabaseClient();
  const patch = {
    payment_status: paymentStatus,
    recorded_at: new Date().toISOString(),
  };
  if (gatewayPaymentId !== undefined) {
    patch.gateway_payment_id = gatewayPaymentId || null;
  }
  if (note !== undefined) {
    patch.gateway_payload = { admin_note: note || null, updated_at: new Date().toISOString() };
  }

  const { data, error } = await client
    .from("payment_records")
    .update(patch)
    .eq("id", paymentId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  if (orderId) {
    const { error: orderErr } = await client
      .from("orders")
      .update({ payment_status: paymentStatus })
      .eq("id", orderId);
    if (orderErr) throw new Error(orderErr.message);
  }

  await logActivity("update_payment_status", "payment_record", paymentId, {
    orderId,
    paymentStatus,
  });

  return data;
}

export async function listRefunds() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("refund_records")
    .select(
      "*, orders(id, order_number, customer_name_snapshot, customer_email_snapshot, total_amount_inr)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    if (isSchemaCacheError(error)) {
      return { items: [], migrationRequired: true };
    }
    throw new Error(error.message);
  }
  return { items: data || [], migrationRequired: false };
}

export async function createRefundRecord(
  {
    orderId,
    paymentRecordId = null,
    refundAmountInr,
    reason,
    gatewayRefundId = null,
    refundStatus = "requested",
  },
  actorId = null,
) {
  const client = getSupabaseClient();
  const { data: order, error: orderFetchErr } = await client
    .from("orders")
    .select("id, total_amount_inr")
    .eq("id", orderId)
    .single();
  if (orderFetchErr) throw new Error(orderFetchErr.message);

  const amount = Number(refundAmountInr);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Refund amount must be greater than ₹0.");
  }
  if (amount > Number(order.total_amount_inr || 0)) {
    throw new Error("Refund amount cannot exceed the order total.");
  }

  const { data, error } = await client
    .from("refund_records")
    .insert({
      order_id: orderId,
      payment_record_id: paymentRecordId || null,
      refund_amount_inr: amount,
      reason: String(reason || "").trim(),
      gateway_refund_id: gatewayRefundId || null,
      refund_status: refundStatus,
      processed_by: refundStatus === "processed" ? actorId : null,
      processed_at: refundStatus === "processed" ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  if (refundStatus === "processed") {
    const nextPaymentStatus =
      amount >= Number(order.total_amount_inr || 0) ? "refunded" : "partially_refunded";
    await client.from("orders").update({ payment_status: nextPaymentStatus }).eq("id", orderId);
    if (paymentRecordId) {
      await client
        .from("payment_records")
        .update({ payment_status: nextPaymentStatus })
        .eq("id", paymentRecordId);
    }
  }

  await logActivity("create_refund_record", "refund_record", data.id, {
    orderId,
    amount,
    refundStatus,
  });

  return data;
}

export async function updateRefundStatus(
  {
    refundId,
    orderId,
    paymentRecordId,
    refundAmountInr,
    orderTotalInr,
    refundStatus,
    gatewayRefundId,
  },
  actorId = null,
) {
  const client = getSupabaseClient();
  const patch = {
    refund_status: refundStatus,
    gateway_refund_id: gatewayRefundId || null,
  };
  if (refundStatus === "processed") {
    patch.processed_by = actorId;
    patch.processed_at = new Date().toISOString();
  }

  const { data, error } = await client
    .from("refund_records")
    .update(patch)
    .eq("id", refundId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  if (refundStatus === "processed" && orderId) {
    const nextPaymentStatus =
      Number(refundAmountInr || 0) >= Number(orderTotalInr || 0)
        ? "refunded"
        : "partially_refunded";
    await client.from("orders").update({ payment_status: nextPaymentStatus }).eq("id", orderId);
    if (paymentRecordId) {
      await client
        .from("payment_records")
        .update({ payment_status: nextPaymentStatus })
        .eq("id", paymentRecordId);
    }
  }

  await logActivity("update_refund_status", "refund_record", refundId, { refundStatus });
  return data;
}

export async function listPaymentAttemptsForOrder(orderId) {
  if (!orderId) return [];
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("payment_attempts")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });
  if (error) {
    if (isSchemaCacheError(error)) return [];
    throw new Error(error.message);
  }
  return data || [];
}

export async function triggerRazorpayRefund({ orderId, paymentRecordId, amountInr, reason }) {
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke("process-razorpay-refund", {
    body: {
      order_id: orderId,
      payment_record_id: paymentRecordId,
      refund_amount_inr: Number(amountInr),
      reason: reason?.trim() || "Admin-initiated Razorpay refund",
    },
  });
  if (error) {
    let message = error.message || "Razorpay refund request failed.";
    try {
      const parsed = await error.context?.json?.();
      if (parsed?.error) message = parsed.error;
    } catch {
      // ignore non-JSON body
    }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
