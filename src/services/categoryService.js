import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listCategories({ search = "", status = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (status) query = query.eq("status", status);
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},slug.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export async function createCategory(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("categories")
    .insert({
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      parent_id: payload.parent_id || null,
      description: payload.description?.trim() || null,
      image_url: payload.image_url || null,
      image_storage_path: payload.image_storage_path || null,
      display_order: Number(payload.display_order || 0),
      status: payload.status || "active",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  await logActivity("category.created", "category", data.id, { name: data.name });
  return data;
}

export async function updateCategory(id, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("categories")
    .update({
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      parent_id: payload.parent_id || null,
      description: payload.description?.trim() || null,
      image_url: payload.image_url || null,
      image_storage_path: payload.image_storage_path || null,
      display_order: Number(payload.display_order || 0),
      status: payload.status || "active",
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  await logActivity("category.updated", "category", id, { name: data.name });
  return data;
}

export async function deleteCategory(id) {
  const client = getSupabaseClient();

  const [childrenRes, productsRes] = await Promise.all([
    client.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id),
    client
      .from("products")
      .select("id", { count: "exact", head: true })
      .or(`category_id.eq.${id},subcategory_id.eq.${id}`),
  ]);

  if ((childrenRes.count || 0) > 0) {
    throw new Error("Cannot delete a category that still has subcategories. Reassign or remove them first.");
  }
  if ((productsRes.count || 0) > 0) {
    throw new Error("Cannot delete a category linked to existing products. Archive it instead.");
  }

  const { error } = await client.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("category.deleted", "category", id);
}
