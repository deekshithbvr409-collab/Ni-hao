import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { logActivity } from "@/services/activityService";

export const SHIPMENT_STATUSES = [
  "pending_assignment",
  "packed",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "failed_attempt",
  "returned",
];

export const CONFIGURABLE_COURIERS = [
  "Delhivery",
  "Blue Dart",
  "DTDC",
  "India Post",
  "Ecom Express",
  "Local / Self-Delivery",
  "Custom Provider",
];

export async function listShipments({ search = "", status = "", page = 1, pageSize = 20 } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("shipments")
    .select(
      "*, orders(id, order_number, customer_name_snapshot, customer_email_snapshot, delivery_address_snapshot, order_status, total_amount_inr), shipment_events(id, status, location, note, created_at)",
      { count: "exact" },
    )
    .order("updated_at", { ascending: false });

  if (status) {
    query = query.eq("shipment_status", status);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await query.range(from, to);
  if (error) {
    if (isSchemaCacheError(error)) {
      return { items: [], total: 0, migrationRequired: true };
    }
    throw new Error(error.message);
  }

  let rows = data || [];
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        (r.courier_provider || "").toLowerCase().includes(q) ||
        (r.tracking_number || "").toLowerCase().includes(q) ||
        (r.orders?.order_number || "").toLowerCase().includes(q) ||
        (r.orders?.customer_name_snapshot || "").toLowerCase().includes(q),
    );
  }

  return { items: rows, total: count || 0, migrationRequired: false };
}

export async function upsertShipment(
  {
    orderId,
    courierProvider,
    trackingNumber = "",
    trackingUrl = "",
    shipmentStatus = "pending_assignment",
    shippingChargeInr = 0,
    estimatedDeliveryDate = "",
    notes = "",
    eventLocation = "",
    eventNote = "",
  },
  actorId = null,
) {
  const client = getSupabaseClient();
  const { data: order, error: orderErr } = await client
    .from("orders")
    .select("id, delivery_address_snapshot, shipping_charge_inr")
    .eq("id", orderId)
    .single();
  if (orderErr) throw new Error(orderErr.message);

  const now = new Date().toISOString();
  const payload = {
    order_id: orderId,
    courier_provider: String(courierProvider || "").trim(),
    tracking_number: String(trackingNumber || "").trim() || null,
    tracking_url: String(trackingUrl || "").trim() || null,
    shipment_status: shipmentStatus,
    shipping_charge_inr: Number(shippingChargeInr ?? order.shipping_charge_inr ?? 0),
    delivery_address_snapshot: order.delivery_address_snapshot,
    estimated_delivery_date: estimatedDeliveryDate || null,
    notes: notes || null,
  };
  if (shipmentStatus === "in_transit" || shipmentStatus === "out_for_delivery") {
    payload.dispatched_at = now;
  }
  if (shipmentStatus === "delivered") {
    payload.delivered_at = now;
  }

  const { data: shipment, error } = await client
    .from("shipments")
    .upsert(payload, { onConflict: "order_id" })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  await client.from("shipment_events").insert({
    shipment_id: shipment.id,
    status: shipmentStatus,
    location: eventLocation || null,
    note: eventNote || `Shipment status updated to ${shipmentStatus.replace(/_/g, " ")}`,
    recorded_by: actorId,
  });

  await logActivity("upsert_shipment", "shipment", shipment.id, {
    orderId,
    courierProvider: payload.courier_provider,
    shipmentStatus,
  });

  return shipment;
}
