import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listShippingZones() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("shipping_zones")
    .select("*")
    .order("display_order", { ascending: true })
    .order("zone_name", { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function createShippingZone(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("shipping_zones")
    .insert({
      zone_name: payload.zone_name.trim(),
      description: payload.description?.trim() || null,
      states: payload.states || [],
      pincode_prefixes: payload.pincode_prefixes || [],
      shipping_charge_inr: Number(payload.shipping_charge_inr || 0),
      free_shipping_threshold_inr:
        payload.free_shipping_threshold_inr !== "" && payload.free_shipping_threshold_inr != null
          ? Number(payload.free_shipping_threshold_inr)
          : null,
      estimated_delivery_text: payload.estimated_delivery_text?.trim() || null,
      is_active: Boolean(payload.is_active),
      display_order: Number(payload.display_order || 0),
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("shipping_zone.created", "shipping_zone", data.id, { zone_name: data.zone_name });
  return data;
}

export async function updateShippingZone(id, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("shipping_zones")
    .update({
      zone_name: payload.zone_name.trim(),
      description: payload.description?.trim() || null,
      states: payload.states || [],
      pincode_prefixes: payload.pincode_prefixes || [],
      shipping_charge_inr: Number(payload.shipping_charge_inr || 0),
      free_shipping_threshold_inr:
        payload.free_shipping_threshold_inr !== "" && payload.free_shipping_threshold_inr != null
          ? Number(payload.free_shipping_threshold_inr)
          : null,
      estimated_delivery_text: payload.estimated_delivery_text?.trim() || null,
      is_active: Boolean(payload.is_active),
      display_order: Number(payload.display_order || 0),
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("shipping_zone.updated", "shipping_zone", id, { zone_name: data.zone_name });
  return data;
}

export async function deleteShippingZone(id) {
  const client = getSupabaseClient();
  const { error } = await client.from("shipping_zones").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("shipping_zone.deleted", "shipping_zone", id);
}
