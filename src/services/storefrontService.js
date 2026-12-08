import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";

async function attachStorefrontCollections(client, products) {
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

/**
 * Storefront Public Service — queries active catalog items, countries,
 * collections, shipping zones, and invokes FEFO order placement RPC.
 */

export async function fetchStorefrontSettings() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("website_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) return null;
  return data;
}

export async function fetchActiveCategories() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("categories")
    .select("*")
    .eq("status", "active")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchActiveCountries() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("countries")
    .select("*")
    .eq("status", "active")
    .order("display_order", { ascending: true });
  if (error) {
    // Graceful fallback if migration 002 hasn't been executed yet
    return [];
  }
  return data || [];
}

export async function fetchActiveCollections() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("collections")
    .select("*")
    .eq("status", "active")
    .order("display_order", { ascending: true });
  if (error || !data?.length) return data || [];

  const { data: links, error: linkErr } = await client
    .from("collection_products")
    .select("collection_id, product_id")
    .in(
      "collection_id",
      data.map((c) => c.id),
    );

  if (linkErr) {
    return data.map((c) => ({ ...c, collection_products: [] }));
  }

  const byCol = new Map();
  for (const row of links || []) {
    const arr = byCol.get(row.collection_id) || [];
    arr.push({ product_id: row.product_id });
    byCol.set(row.collection_id, arr);
  }
  return data.map((c) => ({ ...c, collection_products: byCol.get(c.id) || [] }));
}

export async function fetchActiveBrands() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("brands")
    .select("*")
    .eq("status", "active")
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchActiveBanners() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });
  if (error) return [];
  return data || [];
}

export async function fetchStorefrontProducts({
  search = "",
  country = "",
  categoryId = "",
  subcategoryId = "",
  brandId = "",
  collectionSlug = "",
  minPrice = "",
  maxPrice = "",
  weight = "",
  flavour = "",
  spiceLevel = "",
  dietType = "",
  allergenFree = "",
  inStockOnly = false,
  sort = "popular",
} = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("products")
    .select(
      `
      *,
      brands(id, name, slug),
      category:categories!products_category_id_fkey(id, name, slug),
      subcategory:categories!products_subcategory_id_fkey(id, name, slug),
      product_variants(
        id, sku, variant_name, pack_size, net_weight, flavour, mrp_inr, selling_price_inr, is_default, status,
        inventory_levels(current_stock, reserved_stock, available_stock, low_stock_threshold)
      ),
      product_images(id, public_url, alt_text, is_primary, display_order)
    `,
    )
    .eq("status", "active");

  if (categoryId) query = query.eq("category_id", categoryId);
  if (subcategoryId) query = query.eq("subcategory_id", subcategoryId);
  if (brandId) query = query.eq("brand_id", brandId);
  if (dietType) query = query.eq("diet_type", dietType);
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},sku.ilike.${term},flavour.ilike.${term},country_of_origin.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const enriched = await attachStorefrontCollections(client, data || []);

  let items = enriched.map((p) => {
    const variants = (p.product_variants || []).filter((v) => v.status === "active");
    const availableStock = variants.reduce(
      (sum, v) => sum + Number(v.inventory_levels?.available_stock ?? v.inventory_levels?.current_stock ?? 0),
      0,
    );
    const images = [...(p.product_images || [])].sort((a, b) => a.display_order - b.display_order);
    return { ...p, product_variants: variants, product_images: images, available_stock: availableStock };
  });

  if (country) {
    const target = country.toLowerCase();
    items = items.filter(
      (p) =>
        String(p.country_code || "").toLowerCase() === target ||
        String(p.country_of_origin || "").toLowerCase().includes(target),
    );
  }

  if (collectionSlug) {
    items = items.filter((p) =>
      (p.collection_products || []).some((cp) => cp.collections?.slug === collectionSlug),
    );
  }
  if (minPrice !== "" && Number.isFinite(Number(minPrice))) {
    items = items.filter((p) => Number(p.selling_price_inr) >= Number(minPrice));
  }
  if (maxPrice !== "" && Number.isFinite(Number(maxPrice))) {
    items = items.filter((p) => Number(p.selling_price_inr) <= Number(maxPrice));
  }
  if (weight) {
    const w = weight.toLowerCase();
    items = items.filter(
      (p) =>
        String(p.net_weight || "").toLowerCase().includes(w) ||
        p.product_variants.some((v) => String(v.net_weight || "").toLowerCase().includes(w)),
    );
  }
  if (flavour) {
    const f = flavour.toLowerCase();
    items = items.filter((p) => String(p.flavour || "").toLowerCase().includes(f));
  }
  if (spiceLevel) {
    const s = spiceLevel.toLowerCase();
    items = items.filter((p) => String(p.spice_level || "").toLowerCase() === s);
  }
  if (allergenFree) {
    const al = allergenFree.toLowerCase();
    items = items.filter(
      (p) => p.allergen_info && !String(p.allergen_info).toLowerCase().includes(al),
    );
  }
  if (inStockOnly) {
    items = items.filter((p) => p.available_stock > 0);
  }

  // Sorting
  if (sort === "price_asc") {
    items.sort((a, b) => Number(a.selling_price_inr) - Number(b.selling_price_inr));
  } else if (sort === "price_desc") {
    items.sort((a, b) => Number(b.selling_price_inr) - Number(a.selling_price_inr));
  } else if (sort === "newest") {
    items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  } else if (sort === "bestsellers") {
    items.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller) || a.name.localeCompare(b.name));
  } else if (sort === "alpha") {
    items.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    // popular default: featured/trending/bestseller first
    items.sort(
      (a, b) =>
        Number(b.is_featured) + Number(b.is_trending) + Number(b.is_bestseller) -
          (Number(a.is_featured) + Number(a.is_trending) + Number(a.is_bestseller)) ||
        a.name.localeCompare(b.name),
    );
  }

  return items;
}

export async function fetchStorefrontProductBySlug(slug) {
  const client = getSupabaseClient();
  const buildProductQuery = (withExtendedBatches = true) =>
    client
      .from("products")
      .select(
        `
      *,
      brands(id, name, slug, country_of_origin),
      category:categories!products_category_id_fkey(id, name, slug),
      subcategory:categories!products_subcategory_id_fkey(id, name, slug),
      tax_rates(id, name, total_rate_percent),
      product_variants(
        *,
        inventory_levels(current_stock, reserved_stock, available_stock, low_stock_threshold),
        inventory_batches(${
          withExtendedBatches
            ? "id, batch_number, manufactured_date, expiry_date, best_before_date, remaining_quantity, storage_conditions, status"
            : "id, batch_number, manufactured_date, expiry_date, remaining_quantity, status"
        })
      ),
      product_images(*)
    `,
      )
      .eq("slug", slug)
      .eq("status", "active")
      .maybeSingle();

  let { data, error } = await buildProductQuery(true);
  if (error && isSchemaCacheError(error)) {
    ({ data, error } = await buildProductQuery(false));
  }

  if (error) throw new Error(error.message);
  if (!data) return null;

  const [enriched] = await attachStorefrontCollections(client, [data]);

  if (enriched.product_images) {
    enriched.product_images.sort((a, b) => a.display_order - b.display_order);
  }
  if (enriched.product_variants) {
    enriched.product_variants = enriched.product_variants
      .filter((v) => v.status === "active")
      .map((v) => {
        const activeBatches = (v.inventory_batches || [])
          .filter((b) => b.status === "active" && b.remaining_quantity > 0)
          .sort((a, b) => {
            if (!a.expiry_date) return 1;
            if (!b.expiry_date) return -1;
            return new Date(a.expiry_date) - new Date(b.expiry_date);
          });
        return { ...v, fefo_next_batch: activeBatches[0] || null, active_batches: activeBatches };
      });
  }
  return enriched;
}

export async function fetchActiveShippingZones() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("shipping_zones")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });
  if (error) return [];
  return data || [];
}

export async function placeStorefrontOrder(payload) {
  const client = getSupabaseClient();
  let { data, error } = await client.rpc("place_storefront_order", {
    p_customer_name: payload.customer_name,
    p_customer_email: payload.customer_email,
    p_customer_phone: payload.customer_phone,
    p_delivery_address: payload.delivery_address,
    p_payment_method: payload.payment_method,
    p_items: payload.items,
    p_shipping_zone_id: payload.shipping_zone_id || null,
    p_notes: payload.notes || null,
    p_promo_code: payload.promo_code || null,
    p_idempotency_key: payload.idempotency_key || null,
    p_customer_gstin: payload.customer_gstin || null,
  });

  if (error && /function public\.place_storefront_order/i.test(error.message || "")) {
    const tenArg = await client.rpc("place_storefront_order", {
      p_customer_name: payload.customer_name,
      p_customer_email: payload.customer_email,
      p_customer_phone: payload.customer_phone,
      p_delivery_address: payload.delivery_address,
      p_payment_method: payload.payment_method,
      p_items: payload.items,
      p_shipping_zone_id: payload.shipping_zone_id || null,
      p_notes: payload.notes || null,
      p_promo_code: payload.promo_code || null,
      p_idempotency_key: payload.idempotency_key || null,
    });
    data = tenArg.data;
    error = tenArg.error;

    if (error && /function public\.place_storefront_order/i.test(error.message || "")) {
      const legacy = await client.rpc("place_storefront_order", {
        p_customer_name: payload.customer_name,
        p_customer_email: payload.customer_email,
        p_customer_phone: payload.customer_phone,
        p_delivery_address: payload.delivery_address,
        p_payment_method: payload.payment_method,
        p_items: payload.items,
        p_shipping_zone_id: payload.shipping_zone_id || null,
        p_notes: payload.notes || null,
      });
      data = legacy.data;
      error = legacy.error;
    }
  }

  if (error) throw new Error(error.message);
  return data;
}

async function extractFunctionError(error, fallbackMessage) {
  if (!error) return null;
  try {
    const res = error.context;
    if (res && typeof res.json === "function") {
      const parsed = await res.json();
      if (parsed?.error) return parsed.error;
      if (parsed?.message) return parsed.message;
    }
  } catch {
    // ignore JSON parse failure on non-JSON error responses
  }
  return error.message || fallbackMessage;
}

export async function createRazorpayOrder(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke("create-razorpay-order", {
    body: payload,
  });
  if (error) {
    throw new Error(await extractFunctionError(error, "Unable to initiate Razorpay checkout."));
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function verifyRazorpayPayment(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke("verify-razorpay-payment", {
    body: payload,
  });
  if (error) {
    throw new Error(await extractFunctionError(error, "Payment verification failed."));
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function fetchCustomerOrders() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}
