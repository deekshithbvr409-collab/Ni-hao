import { getSupabaseClient } from "@/lib/supabase/client";
import {
  isSchemaCacheError,
  pickBaseProductPayload,
} from "@/lib/supabase/schemaHelpers";
import { logActivity } from "@/services/activityService";

async function attachCollectionLinks(client, products) {
  if (!products.length) return products;
  const ids = products.map((p) => p.id);
  const { data: links, error } = await client
    .from("collection_products")
    .select("product_id, collection_id, collections(id, name, slug)")
    .in("product_id", ids);

  if (error) {
    if (isSchemaCacheError(error)) {
      return products.map((p) => ({ ...p, collection_products: [] }));
    }
    throw new Error(error.message);
  }

  const byProduct = new Map();
  for (const row of links || []) {
    const arr = byProduct.get(row.product_id) || [];
    arr.push(row);
    byProduct.set(row.product_id, arr);
  }
  return products.map((p) => ({
    ...p,
    collection_products: byProduct.get(p.id) || [],
  }));
}

export async function listProducts({
  search = "",
  status = "",
  categoryId = "",
  country = "",
  brandId = "",
  sortBy = "created_at",
  sortDir = "desc",
  page = 1,
  pageSize = 15,
} = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("products")
    .select(
      `
      *,
      brands(id, name),
      category:categories!products_category_id_fkey(id, name),
      subcategory:categories!products_subcategory_id_fkey(id, name),
      product_variants(id, sku, variant_name, selling_price_inr, inventory_levels(current_stock, available_stock, low_stock_threshold)),
      product_images(id, public_url, is_primary, display_order)
    `,
      { count: "exact" },
    )
    .order(sortBy, { ascending: sortDir === "asc" });

  if (status) query = query.eq("status", status);
  if (categoryId) query = query.eq("category_id", categoryId);
  if (brandId) query = query.eq("brand_id", brandId);
  if (country) query = query.eq("country_of_origin", country);
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},sku.ilike.${term},slug.ilike.${term},country_of_origin.ilike.${term}`);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(error.message);

  const itemsWithCollections = await attachCollectionLinks(client, data || []);
  return { items: itemsWithCollections, total: count || 0 };
}

export async function listAllProductsForExport() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .select(
      `
      *,
      brands(name, slug),
      category:categories!products_category_id_fkey(name, slug),
      subcategory:categories!products_subcategory_id_fkey(name, slug)
    `,
    )
    .order("sku", { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function getProductById(id) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .select(
      `
      *,
      brands(id, name),
      category:categories!products_category_id_fkey(id, name),
      subcategory:categories!products_subcategory_id_fkey(id, name),
      suppliers(id, name),
      tax_rates(id, name, total_rate_percent),
      product_variants(*, inventory_levels(*), inventory_batches(*)),
      product_images(*)
    `,
    )
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  if (data?.product_images) {
    data.product_images.sort((a, b) => a.display_order - b.display_order);
  }
  const [withCollections] = await attachCollectionLinks(client, [data]);
  return withCollections;
}

export async function createProduct(payload, actorId) {
  const client = getSupabaseClient();
  const row = {
    name: payload.name.trim(),
    slug: payload.slug.trim(),
    sku: payload.sku.trim(),
    brand_id: payload.brand_id || null,
    category_id: payload.category_id,
    subcategory_id: payload.subcategory_id || null,
    supplier_id: payload.supplier_id || null,
    tax_rate_id: payload.tax_rate_id || null,
    short_description: payload.short_description?.trim() || null,
    description: payload.description?.trim() || null,
    ingredients: payload.ingredients?.trim() || null,
    allergen_info: payload.allergen_info?.trim() || null,
    nutrition_info: payload.nutrition_info || null,
    country_of_origin: payload.country_of_origin?.trim() || null,
    net_weight: payload.net_weight?.trim() || null,
    pack_size: payload.pack_size?.trim() || null,
    flavour: payload.flavour?.trim() || null,
    spice_level: payload.spice_level?.trim() || null,
    preparation_instructions: payload.preparation_instructions?.trim() || null,
    storage_instructions: payload.storage_instructions?.trim() || null,
    diet_type: payload.diet_type || "not_applicable",
    manufacturing_info: payload.manufacturing_info?.trim() || null,
    expiry_info: payload.expiry_info?.trim() || null,
    country_code: payload.country_code?.trim()?.toUpperCase() || null,
    barcode: payload.barcode?.trim() || null,
    packaging_type: payload.packaging_type?.trim() || null,
    best_before_info: payload.best_before_info?.trim() || null,
    shelf_life_info: payload.shelf_life_info?.trim() || null,
    import_info: payload.import_info?.trim() || null,
    compliance_verified: Boolean(payload.compliance_verified),
    is_shelf_stable_packaged: true,
    mrp_inr: Number(payload.mrp_inr || 0),
    selling_price_inr: Number(payload.selling_price_inr || 0),
    status: payload.status || "draft",
    is_featured: Boolean(payload.is_featured),
    is_bestseller: Boolean(payload.is_bestseller),
    is_new_arrival: Boolean(payload.is_new_arrival),
    is_trending: Boolean(payload.is_trending),
    is_rare_find: Boolean(payload.is_rare_find),
    is_mystery_box: Boolean(payload.is_mystery_box),
    created_by: actorId || null,
    updated_by: actorId || null,
  };

  let { data, error } = await client.from("products").insert(row).select().single();
  if (error && isSchemaCacheError(error)) {
    ({ data, error } = await client
      .from("products")
      .insert(pickBaseProductPayload(row))
      .select()
      .single());
  }

  if (error) throw new Error(error.message);

  if (Array.isArray(payload.collection_ids) && payload.collection_ids.length > 0) {
    await setProductCollections(data.id, payload.collection_ids);
  }

  // Create default purchasable variant & zero-stock inventory row automatically
  const { data: variant, error: varError } = await client
    .from("product_variants")
    .insert({
      product_id: data.id,
      sku: data.sku,
      variant_name: payload.pack_size || payload.net_weight || "Standard Pack",
      pack_size: payload.pack_size?.trim() || null,
      net_weight: payload.net_weight?.trim() || null,
      flavour: payload.flavour?.trim() || null,
      mrp_inr: Number(payload.mrp_inr || 0),
      selling_price_inr: Number(payload.selling_price_inr || 0),
      is_default: true,
      status: "active",
    })
    .select()
    .single();

  if (varError) throw new Error(varError.message);

  await client.from("inventory_levels").insert({
    variant_id: variant.id,
    current_stock: 0,
    low_stock_threshold: 10,
  });

  await logActivity("product.created", "product", data.id, { name: data.name, sku: data.sku });
  return data;
}

export async function updateProduct(id, payload, actorId) {
  const client = getSupabaseClient();
  const row = {
    name: payload.name.trim(),
    slug: payload.slug.trim(),
    sku: payload.sku.trim(),
    brand_id: payload.brand_id || null,
    category_id: payload.category_id,
    subcategory_id: payload.subcategory_id || null,
    supplier_id: payload.supplier_id || null,
    tax_rate_id: payload.tax_rate_id || null,
    short_description: payload.short_description?.trim() || null,
    description: payload.description?.trim() || null,
    ingredients: payload.ingredients?.trim() || null,
    allergen_info: payload.allergen_info?.trim() || null,
    nutrition_info: payload.nutrition_info || null,
    country_of_origin: payload.country_of_origin?.trim() || null,
    net_weight: payload.net_weight?.trim() || null,
    pack_size: payload.pack_size?.trim() || null,
    flavour: payload.flavour?.trim() || null,
    spice_level: payload.spice_level?.trim() || null,
    preparation_instructions: payload.preparation_instructions?.trim() || null,
    storage_instructions: payload.storage_instructions?.trim() || null,
    diet_type: payload.diet_type || "not_applicable",
    manufacturing_info: payload.manufacturing_info?.trim() || null,
    expiry_info: payload.expiry_info?.trim() || null,
    country_code: payload.country_code?.trim()?.toUpperCase() || null,
    barcode: payload.barcode?.trim() || null,
    packaging_type: payload.packaging_type?.trim() || null,
    best_before_info: payload.best_before_info?.trim() || null,
    shelf_life_info: payload.shelf_life_info?.trim() || null,
    import_info: payload.import_info?.trim() || null,
    compliance_verified: Boolean(payload.compliance_verified),
    is_shelf_stable_packaged: true,
    mrp_inr: Number(payload.mrp_inr || 0),
    selling_price_inr: Number(payload.selling_price_inr || 0),
    status: payload.status || "draft",
    is_featured: Boolean(payload.is_featured),
    is_bestseller: Boolean(payload.is_bestseller),
    is_new_arrival: Boolean(payload.is_new_arrival),
    is_trending: Boolean(payload.is_trending),
    is_rare_find: Boolean(payload.is_rare_find),
    is_mystery_box: Boolean(payload.is_mystery_box),
    updated_by: actorId || null,
  };

  let { data, error } = await client.from("products").update(row).eq("id", id).select().single();
  if (error && isSchemaCacheError(error)) {
    ({ data, error } = await client
      .from("products")
      .update(pickBaseProductPayload(row))
      .eq("id", id)
      .select()
      .single());
  }
  if (error) throw new Error(error.message);
  if (Array.isArray(payload.collection_ids)) {
    await setProductCollections(id, payload.collection_ids, { ignoreMissingTable: payload.collection_ids.length === 0 });
  }
  await logActivity("product.updated", "product", id, { name: data.name, status: data.status });
  return data;
}

export async function setProductCollections(productId, collectionIds = [], { ignoreMissingTable = false } = {}) {
  const client = getSupabaseClient();
  const { error: delErr } = await client
    .from("collection_products")
    .delete()
    .eq("product_id", productId);
  if (delErr) {
    if (ignoreMissingTable && isSchemaCacheError(delErr)) return;
    throw new Error(delErr.message);
  }

  if (collectionIds.length > 0) {
    const { error: insErr } = await client.from("collection_products").insert(
      collectionIds.map((cid) => ({ collection_id: cid, product_id: productId })),
    );
    if (insErr) throw new Error(insErr.message);
  }
}

export async function updateProductStatus(id, status, actorId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .update({ status, updated_by: actorId || null })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity(`product.${status}`, "product", id, { name: data.name });
  return data;
}

export async function bulkUpdateProducts(ids = [], patch = {}, actorId) {
  if (!ids.length) return;
  const client = getSupabaseClient();
  const { error } = await client
    .from("products")
    .update({ ...patch, updated_by: actorId || null })
    .in("id", ids);
  if (error) throw new Error(error.message);
  await logActivity("product.bulk_updated", "product", "bulk", { count: ids.length, patch });
}

export async function deleteProduct(id) {
  const client = getSupabaseClient();
  const { count } = await client
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("product_id", id);

  if ((count || 0) > 0) {
    throw new Error(
      "Cannot delete a product referenced by historical orders. Archive or deactivate it instead.",
    );
  }
  const { error } = await client.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("product.deleted", "product", id);
}

export async function createVariant(productId, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("product_variants")
    .insert({
      product_id: productId,
      sku: payload.sku.trim(),
      variant_name: payload.variant_name.trim(),
      pack_size: payload.pack_size?.trim() || null,
      net_weight: payload.net_weight?.trim() || null,
      flavour: payload.flavour?.trim() || null,
      multipack_quantity: payload.multipack_quantity ? Number(payload.multipack_quantity) : null,
      packaging_format: payload.packaging_format?.trim() || null,
      mrp_inr: Number(payload.mrp_inr || 0),
      selling_price_inr: Number(payload.selling_price_inr || 0),
      is_default: Boolean(payload.is_default),
      status: payload.status || "active",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);

  await client.from("inventory_levels").insert({
    variant_id: data.id,
    current_stock: 0,
    low_stock_threshold: 10,
  });

  await logActivity("variant.created", "product_variant", data.id, { sku: data.sku });
  return data;
}

export async function updateVariant(variantId, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("product_variants")
    .update({
      sku: payload.sku.trim(),
      variant_name: payload.variant_name.trim(),
      pack_size: payload.pack_size?.trim() || null,
      net_weight: payload.net_weight?.trim() || null,
      flavour: payload.flavour?.trim() || null,
      multipack_quantity: payload.multipack_quantity ? Number(payload.multipack_quantity) : null,
      packaging_format: payload.packaging_format?.trim() || null,
      mrp_inr: Number(payload.mrp_inr || 0),
      selling_price_inr: Number(payload.selling_price_inr || 0),
      is_default: Boolean(payload.is_default),
      status: payload.status || "active",
    })
    .eq("id", variantId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("variant.updated", "product_variant", variantId, { sku: data.sku });
  return data;
}

export async function addProductImageRecord(payload) {
  const client = getSupabaseClient();
  if (payload.is_primary) {
    await client
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_id", payload.product_id);
  }
  const { data, error } = await client
    .from("product_images")
    .insert(payload)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteProductImageRecord(imageId) {
  const client = getSupabaseClient();
  const { error } = await client.from("product_images").delete().eq("id", imageId);
  if (error) throw new Error(error.message);
}

export async function setPrimaryProductImage(productId, imageId) {
  const client = getSupabaseClient();
  await client.from("product_images").update({ is_primary: false }).eq("product_id", productId);
  const { error } = await client
    .from("product_images")
    .update({ is_primary: true })
    .eq("id", imageId);
  if (error) throw new Error(error.message);
}

export async function updateImageOrder(imageId, displayOrder) {
  const client = getSupabaseClient();
  const { error } = await client
    .from("product_images")
    .update({ display_order: displayOrder })
    .eq("id", imageId);
  if (error) throw new Error(error.message);
}
