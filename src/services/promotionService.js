import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { logActivity } from "@/services/activityService";

export async function listPromotions({ search = "", status = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("promotions")
    .select(
      `
      *,
      banners(id, title),
      promotion_products(product_id, products(id, name)),
      promotion_categories(category_id, categories(id, name))
    `,
    )
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);
  if (search.trim()) {
    query = query.ilike("name", `%${search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export async function createPromotion(payload, actorId) {
  const client = getSupabaseClient();
  const baseRow = {
    name: payload.name.trim(),
    description: payload.description?.trim() || null,
    banner_id: payload.banner_id || null,
    discount_type: payload.discount_type,
    discount_value: Number(payload.discount_value),
    scope: payload.scope,
    starts_at: new Date(payload.starts_at).toISOString(),
    ends_at: new Date(payload.ends_at).toISOString(),
    status: payload.status || "active",
    created_by: actorId || null,
  };
  const rowWithMin = {
    ...baseRow,
    min_purchase_inr:
      payload.min_purchase_inr !== "" && payload.min_purchase_inr != null
        ? Number(payload.min_purchase_inr)
        : null,
  };

  let { data, error } = await client.from("promotions").insert(rowWithMin).select().single();
  if (error && isSchemaCacheError(error)) {
    ({ data, error } = await client.from("promotions").insert(baseRow).select().single());
  }
  if (error) throw new Error(error.message);

  if (payload.scope === "product" && payload.product_ids?.length) {
    await client.from("promotion_products").insert(
      payload.product_ids.map((pid) => ({ promotion_id: data.id, product_id: pid })),
    );
  }
  if (payload.scope === "category" && payload.category_ids?.length) {
    await client.from("promotion_categories").insert(
      payload.category_ids.map((cid) => ({ promotion_id: data.id, category_id: cid })),
    );
  }

  await logActivity("promotion.created", "promotion", data.id, { name: data.name });
  return data;
}

export async function updatePromotion(id, payload) {
  const client = getSupabaseClient();
  const basePatch = {
    name: payload.name.trim(),
    description: payload.description?.trim() || null,
    banner_id: payload.banner_id || null,
    discount_type: payload.discount_type,
    discount_value: Number(payload.discount_value),
    scope: payload.scope,
    starts_at: new Date(payload.starts_at).toISOString(),
    ends_at: new Date(payload.ends_at).toISOString(),
    status: payload.status || "active",
  };
  const patchWithMin = {
    ...basePatch,
    min_purchase_inr:
      payload.min_purchase_inr !== "" && payload.min_purchase_inr != null
        ? Number(payload.min_purchase_inr)
        : null,
  };

  let { data, error } = await client
    .from("promotions")
    .update(patchWithMin)
    .eq("id", id)
    .select()
    .single();
  if (error && isSchemaCacheError(error)) {
    ({ data, error } = await client
      .from("promotions")
      .update(basePatch)
      .eq("id", id)
      .select()
      .single());
  }
  if (error) throw new Error(error.message);

  await client.from("promotion_products").delete().eq("promotion_id", id);
  await client.from("promotion_categories").delete().eq("promotion_id", id);

  if (payload.scope === "product" && payload.product_ids?.length) {
    await client.from("promotion_products").insert(
      payload.product_ids.map((pid) => ({ promotion_id: id, product_id: pid })),
    );
  }
  if (payload.scope === "category" && payload.category_ids?.length) {
    await client.from("promotion_categories").insert(
      payload.category_ids.map((cid) => ({ promotion_id: id, category_id: cid })),
    );
  }

  await logActivity("promotion.updated", "promotion", id, { name: data.name });
  return data;
}

export async function deletePromotion(id) {
  const client = getSupabaseClient();
  const { error } = await client.from("promotions").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("promotion.deleted", "promotion", id);
}
