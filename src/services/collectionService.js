import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { logActivity } from "@/services/activityService";

export async function listCollections({ search = "", status = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("collections")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (status) query = query.eq("status", status);
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},slug.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) {
    if (isSchemaCacheError(error)) {
      throw new Error(
        "Collections table is not yet in your Supabase schema cache. Run supabase/migrations/002_global_snacks_marketplace.sql and 003_fix_collections_fk_and_cache.sql in Supabase SQL Editor.",
      );
    }
    throw new Error(error.message);
  }

  const cols = data || [];
  if (!cols.length) return cols;

  const { data: links, error: linkErr } = await client
    .from("collection_products")
    .select("collection_id, product_id")
    .in(
      "collection_id",
      cols.map((c) => c.id),
    );

  if (linkErr) {
    if (isSchemaCacheError(linkErr)) {
      return cols.map((c) => ({ ...c, collection_products: [] }));
    }
    throw new Error(linkErr.message);
  }

  const byCollection = new Map();
  for (const row of links || []) {
    const arr = byCollection.get(row.collection_id) || [];
    arr.push({ product_id: row.product_id });
    byCollection.set(row.collection_id, arr);
  }
  return cols.map((c) => ({
    ...c,
    collection_products: byCollection.get(c.id) || [],
  }));
}

export async function createCollection(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("collections")
    .insert({
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: payload.description?.trim() || null,
      collection_type: payload.collection_type || "curated",
      image_url: payload.image_url || null,
      image_storage_path: payload.image_storage_path || null,
      display_order: Number(payload.display_order || 0),
      is_featured: Boolean(payload.is_featured),
      status: payload.status || "active",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);

  if (payload.product_ids?.length) {
    await setCollectionProducts(data.id, payload.product_ids);
  }
  await logActivity("collection.created", "collection", data.id, { name: data.name });
  return data;
}

export async function updateCollection(id, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("collections")
    .update({
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: payload.description?.trim() || null,
      collection_type: payload.collection_type || "curated",
      image_url: payload.image_url || null,
      image_storage_path: payload.image_storage_path || null,
      display_order: Number(payload.display_order || 0),
      is_featured: Boolean(payload.is_featured),
      status: payload.status || "active",
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);

  if (Array.isArray(payload.product_ids)) {
    await setCollectionProducts(id, payload.product_ids);
  }
  await logActivity("collection.updated", "collection", id, { name: data.name });
  return data;
}

export async function setCollectionProducts(collectionId, productIds = []) {
  const client = getSupabaseClient();
  const { error: delErr } = await client
    .from("collection_products")
    .delete()
    .eq("collection_id", collectionId);
  if (delErr) throw new Error(delErr.message);

  if (productIds.length > 0) {
    const rows = productIds.map((pid, idx) => ({
      collection_id: collectionId,
      product_id: pid,
      display_order: idx + 1,
    }));
    const { error: insErr } = await client.from("collection_products").insert(rows);
    if (insErr) throw new Error(insErr.message);
  }
}

export async function deleteCollection(id) {
  const client = getSupabaseClient();
  const { error } = await client.from("collections").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("collection.deleted", "collection", id);
}
