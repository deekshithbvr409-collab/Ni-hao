import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listBrands({ search = "", status = "" } = {}) {
  const client = getSupabaseClient();
  let query = client.from("brands").select("*").order("name", { ascending: true });
  if (status) query = query.eq("status", status);
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},country_of_origin.ilike.${term}`);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export async function createBrand(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("brands")
    .insert({
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: payload.description?.trim() || null,
      logo_url: payload.logo_url || null,
      logo_storage_path: payload.logo_storage_path || null,
      country_of_origin: payload.country_of_origin?.trim() || null,
      website_url: payload.website_url?.trim() || null,
      status: payload.status || "active",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("brand.created", "brand", data.id, { name: data.name });
  return data;
}

export async function updateBrand(id, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("brands")
    .update({
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: payload.description?.trim() || null,
      logo_url: payload.logo_url || null,
      logo_storage_path: payload.logo_storage_path || null,
      country_of_origin: payload.country_of_origin?.trim() || null,
      website_url: payload.website_url?.trim() || null,
      status: payload.status || "active",
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("brand.updated", "brand", id, { name: data.name });
  return data;
}

export async function deleteBrand(id) {
  const client = getSupabaseClient();
  const { count } = await client
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("brand_id", id);

  if ((count || 0) > 0) {
    throw new Error("Cannot delete a brand referenced by products. Mark it inactive or archived instead.");
  }
  const { error } = await client.from("brands").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("brand.deleted", "brand", id);
}
