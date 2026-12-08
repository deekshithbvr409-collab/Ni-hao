import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";
import { jsonResponse, verifyHmacSha256Hex } from "../_shared/razorpay.ts";

serve(async (req) => {
  if (req.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET")?.trim() || "";

  const valid = await verifyHmacSha256Hex(webhookSecret, rawBody, signature);
  if (!valid) {
    return jsonResponse(401, { error: "Invalid Razorpay webhook signature." });
  }

  const payload = JSON.parse(rawBody || "{}");
  const eventType = String(payload?.event || "unknown");
  const paymentEntity = payload?.payload?.payment?.entity || {};
  const refundEntity = payload?.payload?.refund?.entity || {};

  const gatewayPaymentId = paymentEntity?.id || refundEntity?.payment_id || null;
  const gatewayOrderId = paymentEntity?.order_id || null;
  const eventId =
    req.headers.get("x-razorpay-event-id") ||
    `${eventType}:${gatewayPaymentId || gatewayOrderId || payload?.created_at || Date.now()}`;

  const adminClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Idempotent insert in payment_webhook_events
  const { error: logErr } = await adminClient.from("payment_webhook_events").insert({
    event_id: eventId,
    event_type: eventType,
    gateway_order_id: gatewayOrderId,
    gateway_payment_id: gatewayPaymentId,
    payload,
    processed: false,
  });

  if (logErr) {
    if (logErr.code === "23505") {
      return jsonResponse(200, { ok: true, duplicate: true });
    }
    return jsonResponse(500, { error: logErr.message });
  }

  try {
    if (gatewayOrderId || gatewayPaymentId) {
      let query = adminClient.from("payment_records").select("*, orders(*)");
      if (gatewayOrderId) {
        query = query.eq("gateway_order_id", gatewayOrderId);
      } else {
        query = query.eq("gateway_payment_id", gatewayPaymentId);
      }
      const { data: payRec } = await query.limit(1).maybeSingle();
      const order = payRec?.orders;

      if (payRec && order) {
        if (eventType === "payment.captured" || eventType === "order.paid") {
          await adminClient
            .from("payment_records")
            .update({
              payment_status: "captured",
              gateway_payment_id: gatewayPaymentId || payRec.gateway_payment_id,
              gateway_payload: paymentEntity,
              recorded_at: new Date().toISOString(),
            })
            .eq("id", payRec.id);

          const nextOrderStatus = order.order_status === "pending" ? "confirmed" : order.order_status;
          await adminClient
            .from("orders")
            .update({
              payment_status: "captured",
              order_status: nextOrderStatus,
              reconciliation_status: "reconciled",
            })
            .eq("id", order.id);

          if (order.order_status === "pending") {
            await adminClient.from("order_status_history").insert({
              order_id: order.id,
              previous_status: "pending",
              new_status: "confirmed",
              note: `Webhook reconciled payment ${gatewayPaymentId}`,
            });
          }

          try {
            await adminClient.rpc("generate_order_invoice", { p_order_id: order.id });
          } catch {
            // Non-blocking invoice generation fallback
          }
        } else if (eventType === "payment.authorized" && payRec.payment_status !== "captured") {
          await adminClient
            .from("payment_records")
            .update({
              payment_status: "authorized",
              gateway_payment_id: gatewayPaymentId || payRec.gateway_payment_id,
              gateway_payload: paymentEntity,
            })
            .eq("id", payRec.id);

          await adminClient
            .from("orders")
            .update({ payment_status: "authorized", reconciliation_status: "authorized_pending_capture" })
            .eq("id", order.id);
        } else if (eventType === "payment.failed" && payRec.payment_status !== "captured") {
          await adminClient
            .from("payment_records")
            .update({
              payment_status: "failed",
              gateway_payment_id: gatewayPaymentId || payRec.gateway_payment_id,
              gateway_payload: paymentEntity,
            })
            .eq("id", payRec.id);

          await adminClient
            .from("orders")
            .update({ payment_status: "failed", reconciliation_status: "failed" })
            .eq("id", order.id);
        } else if (eventType === "refund.processed") {
          const refundedTotalPaise = Number(refundEntity?.amount || 0);
          const orderPaise = Math.round(Number(order.total_amount_inr || 0) * 100);
          const nextPayStatus = refundedTotalPaise >= orderPaise ? "refunded" : "partially_refunded";

          await adminClient
            .from("payment_records")
            .update({ payment_status: nextPayStatus })
            .eq("id", payRec.id);
          await adminClient
            .from("orders")
            .update({ payment_status: nextPayStatus, reconciliation_status: "refunded" })
            .eq("id", order.id);
          if (refundEntity?.id) {
            await adminClient
              .from("refund_records")
              .update({ refund_status: "processed", processed_at: new Date().toISOString() })
              .eq("gateway_refund_id", refundEntity.id);
          }
        }
      }
    }

    await adminClient
      .from("payment_webhook_events")
      .update({ processed: true, processed_at: new Date().toISOString() })
      .eq("event_id", eventId);

    return jsonResponse(200, { ok: true, event_id: eventId });
  } catch (err) {
    await adminClient
      .from("payment_webhook_events")
      .update({
        processing_error: err instanceof Error ? err.message : "Webhook processing error",
      })
      .eq("event_id", eventId);
    return jsonResponse(500, { error: "Webhook processing error" });
  }
});
