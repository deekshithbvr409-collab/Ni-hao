import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import {
  corsHeaders,
  createSupabaseClients,
  jsonResponse,
  razorpayRequest,
  verifyHmacSha256Hex,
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
      return jsonResponse(401, { error: "Authentication required." });
    }

    const { callerClient, adminClient } = createSupabaseClients(authHeader);
    const {
      data: { user },
      error: authErr,
    } = await callerClient.auth.getUser();

    if (authErr || !user) {
      return jsonResponse(401, { error: "Invalid customer session." });
    }

    const body = await req.json();
    const internal_order_id = body?.internal_order_id || body?.order_id;
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body || {};

    if (!internal_order_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return jsonResponse(400, { error: "Missing Razorpay payment verification parameters." });
    }

    // Load order & verify ownership
    const { data: order, error: orderErr } = await adminClient
      .from("orders")
      .select("*, customer_profiles!inner(id, auth_user_id)")
      .eq("id", internal_order_id)
      .single();

    if (orderErr || !order) {
      return jsonResponse(404, { error: "Order not found." });
    }
    if (order.customer_profiles?.auth_user_id !== user.id) {
      return jsonResponse(403, { error: "Forbidden: You do not own this order." });
    }

    // 1. Verify HMAC-SHA256 signature on backend
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET")?.trim() || "";
    const sigValid = await verifyHmacSha256Hex(
      keySecret,
      `${razorpay_order_id}|${razorpay_payment_id}`,
      razorpay_signature,
    );
    if (!sigValid) {
      return jsonResponse(400, { error: "Invalid Razorpay payment signature." });
    }

    // 2. Fetch live payment object directly from Razorpay API & cross-check
    const rzpPayment = await razorpayRequest(`/payments/${encodeURIComponent(razorpay_payment_id)}`, "GET");
    const expectedPaise = Math.round(Number(order.total_amount_inr || 0) * 100);

    if (rzpPayment.order_id !== razorpay_order_id) {
      return jsonResponse(400, { error: "Razorpay Order ID mismatch." });
    }
    if (Number(rzpPayment.amount) !== expectedPaise) {
      return jsonResponse(400, { error: "Payment amount mismatch detected." });
    }
    if (String(rzpPayment.currency || "").toUpperCase() !== "INR") {
      return jsonResponse(400, { error: "Unexpected payment currency." });
    }

    const rzpStatus = String(rzpPayment.status || "").toLowerCase();
    const mappedStatus =
      rzpStatus === "captured"
        ? "captured"
        : rzpStatus === "authorized"
          ? "authorized"
          : rzpStatus === "failed"
            ? "failed"
            : "pending";

    await adminClient
      .from("payment_attempts")
      .update({
        gateway_payment_id: razorpay_payment_id,
        status: mappedStatus,
        metadata: { method: rzpPayment.method, bank: rzpPayment.bank, vpa: rzpPayment.vpa },
      })
      .eq("gateway_order_id", razorpay_order_id);

    await adminClient
      .from("payment_records")
      .update({
        gateway_order_id: razorpay_order_id,
        gateway_payment_id: razorpay_payment_id,
        payment_status: mappedStatus,
        gateway_payload: rzpPayment,
        recorded_at: new Date().toISOString(),
      })
      .eq("order_id", order.id);

    if (mappedStatus === "captured") {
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
          note: `Razorpay payment ${razorpay_payment_id} verified & captured`,
          changed_by: user.id,
        });
      }

      // Auto-generate immutable invoice
      try {
        await adminClient.rpc("generate_order_invoice", { p_order_id: order.id });
      } catch {
        // Non-blocking: Admin can also regenerate invoice manually if needed
      }

      await adminClient.from("admin_notifications").insert({
        title: "Payment Captured",
        message: `Order ${order.order_number} verified via Razorpay (${razorpay_payment_id}) for ₹${order.total_amount_inr}.`,
        notification_type: "order_update",
        entity_type: "order",
        entity_id: order.id,
      });
    } else {
      await adminClient
        .from("orders")
        .update({
          payment_status: mappedStatus,
          reconciliation_status: mappedStatus === "authorized" ? "authorized_pending_capture" : "failed",
        })
        .eq("id", order.id);
    }

    const { data: updatedOrder } = await adminClient
      .from("orders")
      .select("*")
      .eq("id", order.id)
      .single();

    return jsonResponse(200, {
      verified: true,
      payment_status: mappedStatus,
      order: updatedOrder || order,
    });
  } catch (err) {
    return jsonResponse(500, {
      error: err instanceof Error ? err.message : "Payment verification failed.",
    });
  }
});
