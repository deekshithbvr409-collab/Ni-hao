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
      return jsonResponse(401, { error: "Authentication required." });
    }

    const { callerClient, adminClient } = createSupabaseClients(authHeader);
    const {
      data: { user },
      error: authErr,
    } = await callerClient.auth.getUser();

    if (authErr || !user) {
      return jsonResponse(401, { error: "Invalid or expired customer session." });
    }

    // Multi-level restriction: Admin and Staff accounts cannot create customer checkout orders
    const [{ data: adminRow }, { data: staffRow }] = await Promise.all([
      adminClient.from("admin_profiles").select("id").eq("id", user.id).maybeSingle(),
      adminClient.from("staff_profiles").select("id").eq("id", user.id).maybeSingle(),
    ]);
    if (adminRow || staffRow) {
      return jsonResponse(403, {
        error: "Forbidden: Administrator and Staff accounts cannot place customer orders.",
      });
    }

    const body = await req.json();
    const {
      existing_order_id = null,
      customer_name,
      customer_email,
      customer_phone,
      delivery_address,
      payment_method,
      items,
      shipping_zone_id = null,
      notes = null,
      promo_code = null,
      idempotency_key = null,
      customer_gstin = null,
    } = body || {};

    let orderRecord = null;

    if (existing_order_id) {
      const { data: existingOrder, error: exErr } = await adminClient
        .from("orders")
        .select("*, customer_profiles!inner(auth_user_id)")
        .eq("id", existing_order_id)
        .single();

      if (exErr || !existingOrder) {
        return jsonResponse(404, { error: "Order not found for retry." });
      }
      if (existingOrder.customer_profiles?.auth_user_id !== user.id) {
        return jsonResponse(403, { error: "Forbidden: You do not own this order." });
      }
      if (existingOrder.payment_status === "captured") {
        return jsonResponse(409, { error: "This order has already been paid." });
      }
      orderRecord = existingOrder;
    } else {
      const { data: placedOrder, error: placeErr } = await callerClient.rpc("place_storefront_order", {
        p_customer_name: customer_name,
        p_customer_email: customer_email || user.email,
        p_customer_phone: customer_phone,
        p_delivery_address: delivery_address,
        p_payment_method: payment_method,
        p_items: items,
        p_shipping_zone_id: shipping_zone_id,
        p_notes: notes,
        p_promo_code: promo_code,
        p_idempotency_key: idempotency_key,
        p_customer_gstin: customer_gstin,
      });

      if (placeErr || !placedOrder) {
        return jsonResponse(400, {
          error: placeErr?.message || "Unable to create internal order.",
        });
      }
      orderRecord = placedOrder;
    }

    if (orderRecord.payment_method === "cod") {
      return jsonResponse(200, { order: orderRecord, cod: true });
    }

    const amountPaise = Math.round(Number(orderRecord.total_amount_inr || 0) * 100);
    if (amountPaise <= 0) {
      return jsonResponse(400, { error: "Payable order amount must be greater than ₹0 for Razorpay." });
    }

    // Reuse existing open Razorpay order if one was already created for this unpaid order
    const { data: existingPayRec } = await adminClient
      .from("payment_records")
      .select("id, gateway_order_id, payment_status")
      .eq("order_id", orderRecord.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    let razorpayOrderId = existingPayRec?.gateway_order_id || null;
    if (!razorpayOrderId || existingPayRec?.payment_status === "failed") {
      const rzpOrder = await razorpayRequest("/orders", "POST", {
        amount: amountPaise,
        currency: "INR",
        receipt: orderRecord.order_number,
        notes: {
          internal_order_id: orderRecord.id,
          order_number: orderRecord.order_number,
          customer_id: orderRecord.customer_id,
        },
      });
      razorpayOrderId = rzpOrder.id;

      await adminClient.from("payment_attempts").insert({
        order_id: orderRecord.id,
        customer_id: orderRecord.customer_id,
        gateway_name: "razorpay",
        gateway_order_id: razorpayOrderId,
        amount_inr: orderRecord.total_amount_inr,
        currency: "INR",
        status: "created",
        metadata: { receipt: orderRecord.order_number },
      });

      if (existingPayRec?.id) {
        await adminClient
          .from("payment_records")
          .update({
            gateway_order_id: razorpayOrderId,
            payment_status: "pending",
          })
          .eq("id", existingPayRec.id);
      }
    }

    return jsonResponse(200, {
      order: orderRecord,
      razorpay_order_id: razorpayOrderId,
      amount_paise: amountPaise,
      currency: "INR",
      key_id: Deno.env.get("RAZORPAY_KEY_ID")?.trim() || "",
    });
  } catch (err) {
    return jsonResponse(500, {
      error: err instanceof Error ? err.message : "Failed to initialize Razorpay order.",
    });
  }
});
