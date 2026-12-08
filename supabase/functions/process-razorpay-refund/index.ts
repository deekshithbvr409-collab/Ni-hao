import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import {
  corsHeaders,
  createSupabaseClients,
  jsonResponse,
  razorpayRequest,
} from "../_shared/razorpay.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse(401, { error: "Administrator authentication required." });
    }

    const { callerClient, adminClient } = createSupabaseClients(authHeader);
    const {
      data: { user },
      error: authErr,
    } = await callerClient.auth.getUser();

    if (authErr || !user) {
      return jsonResponse(401, { error: "Invalid administrator session." });
    }

    const { data: adminRow } = await adminClient
      .from("admin_profiles")
      .select("id, is_active")
      .eq("id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!adminRow) {
      return jsonResponse(403, { error: "Forbidden: Active administrator privileges required for refunds." });
    }

    const body = await req.json();
    const { order_id, payment_record_id = null, reason } = body || {};
    const amountInr = Number(body?.refund_amount_inr ?? body?.amount_inr ?? 0);
    if (!order_id || !Number.isFinite(amountInr) || amountInr <= 0 || !String(reason || "").trim()) {
      return jsonResponse(400, { error: "order_id, positive refund_amount_inr, and reason are required." });
    }

    const { data: payRec, error: payErr } = await adminClient
      .from("payment_records")
      .select("*, orders(id, order_number, total_amount_inr, customer_id)")
      .eq(payment_record_id ? "id" : "order_id", payment_record_id || order_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (payErr || !payRec?.gateway_payment_id) {
      return jsonResponse(400, {
        error: "No verified Razorpay Payment ID exists for this order.",
      });
    }

    const orderTotal = Number(payRec.orders?.total_amount_inr || payRec.amount_inr || 0);
    if (amountInr > orderTotal) {
      return jsonResponse(400, { error: "Refund amount cannot exceed order total." });
    }

    const amountPaise = Math.round(amountInr * 100);
    const rzpRefund = await razorpayRequest(
      `/payments/${encodeURIComponent(payRec.gateway_payment_id)}/refund`,
      "POST",
      {
        amount: amountPaise,
        notes: { reason: String(reason).trim(), order_number: payRec.orders?.order_number || "" },
      },
    );

    const isProcessed = rzpRefund.status === "processed";
    const refundStatus = isProcessed ? "processed" : "approved";
    const nextPayStatus = amountInr >= orderTotal ? "refunded" : "partially_refunded";

    const { data: refundRow, error: refErr } = await adminClient
      .from("refund_records")
      .insert({
        order_id,
        payment_record_id: payRec.id,
        refund_amount_inr: amountInr,
        reason: String(reason).trim(),
        gateway_refund_id: rzpRefund.id,
        refund_status: refundStatus,
        processed_by: user.id,
        processed_at: isProcessed ? new Date().toISOString() : null,
      })
      .select("*")
      .single();

    if (refErr) {
      return jsonResponse(500, { error: refErr.message });
    }

    if (isProcessed) {
      await adminClient.from("payment_records").update({ payment_status: nextPayStatus }).eq("id", payRec.id);
      await adminClient
        .from("orders")
        .update({ payment_status: nextPayStatus, reconciliation_status: "refunded" })
        .eq("id", order_id);
    }

    await adminClient.from("activity_logs").insert({
      actor_id: user.id,
      action: "razorpay_refund_initiated",
      entity_type: "refund_record",
      entity_id: refundRow.id,
      metadata: { order_id, gateway_refund_id: rzpRefund.id, amount_inr: amountInr, status: rzpRefund.status },
    });

    return jsonResponse(200, {
      refund: refundRow,
      gateway_refund: rzpRefund,
      razorpay_refund_id: rzpRefund.id,
    });
  } catch (err) {
    return jsonResponse(500, {
      error: err instanceof Error ? err.message : "Razorpay refund failed.",
    });
  }
});
