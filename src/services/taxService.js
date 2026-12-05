import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listTaxRates() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("tax_rates")
    .select("*, tax_category_rules(category_id, categories(id, name))")
    .order("total_rate_percent", { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function createTaxRate(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("tax_rates")
    .insert({
      name: payload.name.trim(),
      tax_type: payload.tax_type || "gst",
      total_rate_percent: Number(payload.total_rate_percent || 0),
      cgst_percent: Number(payload.cgst_percent || 0),
      sgst_percent: Number(payload.sgst_percent || 0),
      igst_percent: Number(payload.igst_percent || 0),
      hsn_code: payload.hsn_code?.trim() || null,
      effective_from: payload.effective_from || null,
      effective_to: payload.effective_to || null,
      is_active: Boolean(payload.is_active),
    })
    .select()
    .single();
  if (error) throw new Error(error.message);

  if (payload.category_ids?.length) {
    await client.from("tax_category_rules").insert(
      payload.category_ids.map((cid) => ({ tax_rate_id: data.id, category_id: cid })),
    );
  }
  await logActivity("tax_rate.created", "tax_rate", data.id, { name: data.name });
  return data;
}

export async function updateTaxRate(id, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("tax_rates")
    .update({
      name: payload.name.trim(),
      tax_type: payload.tax_type || "gst",
      total_rate_percent: Number(payload.total_rate_percent || 0),
      cgst_percent: Number(payload.cgst_percent || 0),
      sgst_percent: Number(payload.sgst_percent || 0),
      igst_percent: Number(payload.igst_percent || 0),
      hsn_code: payload.hsn_code?.trim() || null,
      effective_from: payload.effective_from || null,
      effective_to: payload.effective_to || null,
      is_active: Boolean(payload.is_active),
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);

  await client.from("tax_category_rules").delete().eq("tax_rate_id", id);
  if (payload.category_ids?.length) {
    await client.from("tax_category_rules").insert(
      payload.category_ids.map((cid) => ({ tax_rate_id: id, category_id: cid })),
    );
  }

  await logActivity("tax_rate.updated", "tax_rate", id, { name: data.name });
  return data;
}

export async function deleteTaxRate(id) {
  const client = getSupabaseClient();
  const { error } = await client.from("tax_rates").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("tax_rate.deleted", "tax_rate", id);
}
