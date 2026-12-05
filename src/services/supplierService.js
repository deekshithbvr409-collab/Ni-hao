import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listSuppliers({ search = "", status = "" } = {}) {
  const client = getSupabaseClient();
  let query = client.from("suppliers").select("*").order("name", { ascending: true });
  if (status) query = query.eq("status", status);
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},contact_person.ilike.${term},email.ilike.${term}`);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export async function createSupplier(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("suppliers")
    .insert({
      name: payload.name.trim(),
      contact_person: payload.contact_person?.trim() || null,
      email: payload.email?.trim() || null,
      phone: payload.phone?.trim() || null,
      address: payload.address?.trim() || null,
      gstin: payload.gstin?.trim().toUpperCase() || null,
      country: payload.country?.trim() || null,
      notes: payload.notes?.trim() || null,
      status: payload.status || "active",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("supplier.created", "supplier", data.id, { name: data.name });
  return data;
}

export async function updateSupplier(id, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("suppliers")
    .update({
      name: payload.name.trim(),
      contact_person: payload.contact_person?.trim() || null,
      email: payload.email?.trim() || null,
      phone: payload.phone?.trim() || null,
      address: payload.address?.trim() || null,
      gstin: payload.gstin?.trim().toUpperCase() || null,
      country: payload.country?.trim() || null,
      notes: payload.notes?.trim() || null,
      status: payload.status || "active",
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("supplier.updated", "supplier", id, { name: data.name });
  return data;
}

export async function archiveSupplier(id) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("suppliers")
    .update({ status: "archived" })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("supplier.archived", "supplier", id, { name: data.name });
  return data;
}
