import {
  SEED_BRANDS,
  SEED_COLLECTIONS,
  SEED_COUNTRIES,
  SEED_MAIN_CATEGORIES,
  SEED_PRODUCTS,
  SEED_SUBCATEGORIES,
} from "@/data/globalSnacksSeed";
import { getSupabaseClient } from "@/lib/supabase/client";
import { STORAGE_BUCKETS, uploadImageToBucket } from "@/lib/supabase/storage";
import {
  isSchemaCacheError,
  pickBaseProductPayload,
} from "@/lib/supabase/schemaHelpers";
import { slugify } from "@/lib/utilities/format";
import {
  findExcludedFreshTerm,
  getNextAvailableSku,
  resolveCountrySkuCode,
} from "@/lib/utilities/skuGenerator";
import { logActivity } from "@/services/activityService";

/**
 * Idempotently syncs the full Global Snacks taxonomy, countries, collections,
 * brands, and draft product catalogue into Supabase using the active admin's
 * authenticated session (respecting RLS; never exposes service_role).
 */
export async function syncGlobalSnacksCatalogue(actorId) {
  const client = getSupabaseClient();
  const report = {
    countriesUpserted: 0,
    categoriesCreated: 0,
    categoriesExisting: 0,
    subcategoriesCreated: 0,
    subcategoriesExisting: 0,
    collectionsCreated: 0,
    brandsCreated: 0,
    productsAdded: 0,
    productsSkipped: 0,
    productsPendingVerification: 0,
    migration002Pending: false,
    errors: [],
  };

  // 1. Countries (skip gracefully if Migration 002 not applied yet)
  const { error: countryErr } = await client.from("countries").upsert(
    SEED_COUNTRIES.map((c) => ({ ...c, status: "active" })),
    { onConflict: "code", ignoreDuplicates: true },
  );
  if (countryErr) {
    if (isSchemaCacheError(countryErr)) {
      report.migration002Pending = true;
    } else {
      throw new Error(`Countries sync failed: ${countryErr.message}`);
    }
  } else {
    report.countriesUpserted = SEED_COUNTRIES.length;
  }

  // 2. Existing categories
  const { data: existingCats, error: catReadErr } = await client
    .from("categories")
    .select("id, slug, name, parent_id");
  if (catReadErr) throw new Error(catReadErr.message);

  const catBySlug = new Map((existingCats || []).map((c) => [c.slug, c]));

  // Insert missing main categories
  const missingMain = SEED_MAIN_CATEGORIES.filter((c) => !catBySlug.has(c.slug));
  if (missingMain.length > 0) {
    const { data: insertedMain, error: insMainErr } = await client
      .from("categories")
      .insert(missingMain)
      .select("id, slug, name, parent_id");
    if (insMainErr) throw new Error(insMainErr.message);
    for (const c of insertedMain || []) catBySlug.set(c.slug, c);
    report.categoriesCreated = (insertedMain || []).length;
  }
  report.categoriesExisting = SEED_MAIN_CATEGORIES.length - report.categoriesCreated;

  // Insert missing subcategories
  const missingSubs = SEED_SUBCATEGORIES.filter((s) => !catBySlug.has(s.slug)).map((s) => ({
    name: s.name,
    slug: s.slug,
    parent_id: catBySlug.get(s.parent_slug)?.id || null,
    description: s.description,
    display_order: s.display_order,
    status: "active",
  }));
  if (missingSubs.length > 0) {
    const { data: insertedSubs, error: insSubErr } = await client
      .from("categories")
      .insert(missingSubs)
      .select("id, slug, name, parent_id");
    if (insSubErr) throw new Error(insSubErr.message);
    for (const c of insertedSubs || []) catBySlug.set(c.slug, c);
    report.subcategoriesCreated = (insertedSubs || []).length;
  }
  report.subcategoriesExisting = SEED_SUBCATEGORIES.length - report.subcategoriesCreated;

  // 3. Collections (skip gracefully if Migration 002/003 not applied yet)
  const colBySlug = new Map();
  const { data: existingCols, error: colReadErr } = await client
    .from("collections")
    .select("id, slug");
  if (colReadErr) {
    if (isSchemaCacheError(colReadErr)) {
      report.migration002Pending = true;
    } else {
      throw new Error(colReadErr.message);
    }
  } else {
    for (const c of existingCols || []) colBySlug.set(c.slug, c);
    const missingCols = SEED_COLLECTIONS.filter((c) => !colBySlug.has(c.slug)).map((c) => ({
      ...c,
      status: "active",
    }));
    if (missingCols.length > 0) {
      const { data: insertedCols, error: insColErr } = await client
        .from("collections")
        .insert(missingCols)
        .select("id, slug");
      if (insColErr) throw new Error(insColErr.message);
      for (const c of insertedCols || []) colBySlug.set(c.slug, c);
      report.collectionsCreated = (insertedCols || []).length;
    }
  }

  // 4. Brands
  const { data: existingBrands, error: brReadErr } = await client
    .from("brands")
    .select("id, slug");
  if (brReadErr) throw new Error(brReadErr.message);
  const brandBySlug = new Map((existingBrands || []).map((b) => [b.slug, b]));
  const missingBrands = SEED_BRANDS.filter((b) => !brandBySlug.has(b.slug)).map((b) => ({
    ...b,
    status: "active",
  }));
  if (missingBrands.length > 0) {
    const { data: insertedBrands, error: insBrErr } = await client
      .from("brands")
      .insert(missingBrands)
      .select("id, slug");
    if (insBrErr) throw new Error(insBrErr.message);
    for (const b of insertedBrands || []) brandBySlug.set(b.slug, b);
    report.brandsCreated = (insertedBrands || []).length;
  }

  // 5. Products (skip existing SKUs or slugs)
  const { data: existingProds, error: prodReadErr } = await client
    .from("products")
    .select("id, sku, slug");
  if (prodReadErr) throw new Error(prodReadErr.message);

  const existingSkuSet = new Set((existingProds || []).map((p) => p.sku));
  const existingSlugSet = new Set((existingProds || []).map((p) => p.slug));

  const toInsert = [];
  const collectionMapBySku = new Map();

  for (const p of SEED_PRODUCTS) {
    if (existingSkuSet.has(p.sku) || existingSlugSet.has(p.slug)) {
      report.productsSkipped += 1;
      continue;
    }
    const category = catBySlug.get(p.category_slug);
    if (!category) {
      report.errors.push(`Missing category ${p.category_slug} for ${p.name}`);
      continue;
    }
    const subcategory = catBySlug.get(p.subcategory_slug);
    const brand = brandBySlug.get(p.brand_slug);

    collectionMapBySku.set(p.sku, p.collection_slugs);
    toInsert.push({
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      brand_id: brand?.id || null,
      category_id: category.id,
      subcategory_id: subcategory?.id || null,
      short_description: p.short_description,
      description: p.description,
      country_of_origin: p.country_of_origin,
      country_code: p.country_code,
      pack_size: p.pack_size,
      packaging_type: p.packaging_type,
      spice_level: p.spice_level,
      preparation_instructions: p.preparation_instructions,
      storage_instructions: p.storage_instructions,
      diet_type: p.diet_type,
      import_info: p.import_info,
      mrp_inr: p.mrp_inr,
      selling_price_inr: p.selling_price_inr,
      status: p.status,
      compliance_verified: false,
      is_shelf_stable_packaged: true,
      is_featured: p.is_featured,
      is_bestseller: p.is_bestseller,
      is_new_arrival: p.is_new_arrival,
      is_trending: p.is_trending,
      is_rare_find: p.is_rare_find,
      is_mystery_box: p.is_mystery_box,
      created_by: actorId || null,
      updated_by: actorId || null,
    });
  }

  if (toInsert.length > 0) {
    let { data: insertedProds, error: insProdErr } = await client
      .from("products")
      .insert(toInsert)
      .select("id, sku, pack_size, packaging_type, mrp_inr, selling_price_inr");
    if (insProdErr && isSchemaCacheError(insProdErr)) {
      report.migration002Pending = true;
      ({ data: insertedProds, error: insProdErr } = await client
        .from("products")
        .insert(toInsert.map(pickBaseProductPayload))
        .select("id, sku, pack_size, mrp_inr, selling_price_inr"));
    }
    if (insProdErr) throw new Error(insProdErr.message);

    report.productsAdded = (insertedProds || []).length;
    report.productsPendingVerification = report.productsAdded;

    // Create default variants + zero-stock inventory levels
    const variantRows = (insertedProds || []).map((prod) => ({
      product_id: prod.id,
      sku: prod.sku,
      variant_name: prod.pack_size || "Standard Pack",
      pack_size: prod.pack_size,
      packaging_format: prod.packaging_type,
      mrp_inr: prod.mrp_inr,
      selling_price_inr: prod.selling_price_inr,
      is_default: true,
      status: "active",
    }));

    const { data: insertedVariants, error: varErr } = await client
      .from("product_variants")
      .insert(variantRows)
      .select("id");
    if (varErr) throw new Error(varErr.message);

    if (insertedVariants?.length) {
      const invRows = insertedVariants.map((v) => ({
        variant_id: v.id,
        current_stock: 0,
        low_stock_threshold: 10,
      }));
      const { error: invErr } = await client.from("inventory_levels").insert(invRows);
      if (invErr) throw new Error(invErr.message);
    }

    // Link collections if Migration 002/003 is applied
    if (!report.migration002Pending) {
      const colLinks = [];
      for (const prod of insertedProds || []) {
        const slugs = collectionMapBySku.get(prod.sku) || [];
        for (const cSlug of slugs) {
          const col = colBySlug.get(cSlug);
          if (col) colLinks.push({ collection_id: col.id, product_id: prod.id });
        }
      }
      if (colLinks.length > 0) {
        const { error: linkErr } = await client.from("collection_products").insert(colLinks);
        if (linkErr && !isSchemaCacheError(linkErr)) throw new Error(linkErr.message);
      }
    }
  }

  await logActivity("catalogue.synced", "catalogue", "global-snacks", report);
  return report;
}

/**
 * Parses a CSV string into objects (supports quoted fields) and imports products safely.
 */
export function parseCsvText(csvText) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      if (ch === "\r") i += 1;
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== "")) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  return rows.slice(1).map((vals) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] ?? "";
    });
    return obj;
  });
}

export async function importProductsFromCsv(csvText, actorId) {
  const records = parseCsvText(csvText);
  if (records.length === 0) {
    throw new Error("CSV file has no data rows.");
  }

  const client = getSupabaseClient();
  const [catsRes, brandsRes, prodsRes] = await Promise.all([
    client.from("categories").select("id, slug, name, parent_id"),
    client.from("brands").select("id, slug, name"),
    client.from("products").select("sku, slug"),
  ]);
  if (catsRes.error) throw new Error(catsRes.error.message);

  const cats = catsRes.data || [];
  const brands = brandsRes.data || [];
  const existingSkus = (prodsRes.data || []).map((p) => p.sku);
  const existingSlugSet = new Set((prodsRes.data || []).map((p) => p.slug));

  const catByKey = new Map();
  cats.forEach((c) => {
    catByKey.set(c.slug.toLowerCase(), c);
    catByKey.set(c.name.toLowerCase(), c);
  });
  const brandByKey = new Map();
  brands.forEach((b) => {
    brandByKey.set(b.slug.toLowerCase(), b);
    brandByKey.set(b.name.toLowerCase(), b);
  });

  const summary = { imported: 0, skipped: 0, rejected: [] };

  for (const r of records) {
    const name = r.name || r.product_name;
    if (!name) continue;

    const excludedTerm = findExcludedFreshTerm(`${name} ${r.short_description || ""} ${r.description || ""}`);
    if (excludedTerm) {
      summary.rejected.push(`${name}: excluded fresh/perishable term "${excludedTerm}"`);
      continue;
    }

    const cat = catByKey.get(String(r.category || r.category_slug || "").toLowerCase());
    if (!cat) {
      summary.rejected.push(`${name}: unknown category "${r.category || r.category_slug}"`);
      continue;
    }
    const sub = catByKey.get(String(r.subcategory || r.subcategory_slug || "").toLowerCase());
    const brand = brandByKey.get(String(r.brand || r.brand_slug || "").toLowerCase());
    const countryOrigin = r.country_of_origin || r.country || "";
    const countryCode = r.country_code || resolveCountrySkuCode(countryOrigin);

    const slug = r.slug ? slugify(r.slug) : slugify(name);
    const sku =
      (r.sku && r.sku.toUpperCase()) ||
      getNextAvailableSku(cat.slug, sub?.slug, countryCode, existingSkus);

    if (existingSkus.includes(sku) || existingSlugSet.has(slug)) {
      summary.skipped += 1;
      continue;
    }

    existingSkus.push(sku);
    existingSlugSet.add(slug);

    const mrp = Number(r.mrp_inr || 0);
    const selling = Number(r.selling_price_inr || 0);
    const hasCompliance = Boolean(
      r.ingredients && r.allergen_info && r.storage_instructions && r.diet_type && r.diet_type !== "not_applicable" && mrp > 0 && selling > 0,
    );

    const { data: prod, error } = await client
      .from("products")
      .insert({
        name,
        slug,
        sku,
        brand_id: brand?.id || null,
        category_id: cat.id,
        subcategory_id: sub?.id || null,
        country_of_origin: countryOrigin || null,
        country_code: countryCode !== "GLB" ? countryCode : null,
        net_weight: r.net_weight || null,
        pack_size: r.pack_size || null,
        packaging_type: r.packaging_type || null,
        flavour: r.flavour || null,
        spice_level: r.spice_level || null,
        ingredients: r.ingredients || null,
        allergen_info: r.allergen_info || null,
        storage_instructions: r.storage_instructions || null,
        expiry_info: r.expiry_info || null,
        best_before_info: r.best_before_info || null,
        diet_type: r.diet_type || "not_applicable",
        short_description: r.short_description || null,
        description: r.description || null,
        mrp_inr: mrp,
        selling_price_inr: selling,
        compliance_verified: hasCompliance && r.status === "active",
        status: hasCompliance && r.status === "active" ? "active" : "draft",
        is_shelf_stable_packaged: true,
        created_by: actorId || null,
        updated_by: actorId || null,
      })
      .select()
      .single();

    if (error) {
      summary.rejected.push(`${name}: ${error.message}`);
      continue;
    }

    const { data: variant } = await client
      .from("product_variants")
      .insert({
        product_id: prod.id,
        sku: prod.sku,
        variant_name: prod.pack_size || prod.net_weight || "Standard Pack",
        pack_size: prod.pack_size,
        net_weight: prod.net_weight,
        packaging_format: prod.packaging_type,
        mrp_inr: prod.mrp_inr,
        selling_price_inr: prod.selling_price_inr,
        is_default: true,
        status: "active",
      })
      .select()
      .single();

    if (variant) {
      await client.from("inventory_levels").insert({
        variant_id: variant.id,
        current_stock: 0,
        low_stock_threshold: 10,
      });
    }
    summary.imported += 1;
  }

  await logActivity("catalogue.csv_imported", "catalogue", "csv", summary);
  return summary;
}

/**
 * Updates existing seeded products (by SKU) and their default variants to
 * `status = 'active'` and assigns their product-specific INR MRP and selling prices.
 */
export async function activateAndPriceSeededProducts(actorId) {
  const client = getSupabaseClient();
  let updated = 0;

  // Update in clean batches so authenticated RLS calls succeed quickly
  const batchSize = 15;
  for (let i = 0; i < SEED_PRODUCTS.length; i += batchSize) {
    const slice = SEED_PRODUCTS.slice(i, i + batchSize);
    await Promise.all(
      slice.map(async (p) => {
        const { error: prodErr } = await client
          .from("products")
          .update({
            mrp_inr: p.mrp_inr,
            selling_price_inr: p.selling_price_inr,
            status: "active",
            updated_by: actorId || null,
          })
          .eq("sku", p.sku);

        if (prodErr) throw new Error(prodErr.message);

        const { error: varErr } = await client
          .from("product_variants")
          .update({
            mrp_inr: p.mrp_inr,
            selling_price_inr: p.selling_price_inr,
            status: "active",
          })
          .eq("sku", p.sku);

        if (varErr) throw new Error(varErr.message);
        updated += 1;
      }),
    );
  }

  // Ensure Under ₹99 collection links are attached for products priced <= ₹99
  const { data: under99Col } = await client
    .from("collections")
    .select("id")
    .eq("slug", "under-99")
    .maybeSingle();

  if (under99Col?.id) {
    const under99Skus = SEED_PRODUCTS.filter((p) => p.selling_price_inr <= 99).map((p) => p.sku);
    const { data: prods } = await client
      .from("products")
      .select("id")
      .in("sku", under99Skus);
    if (prods?.length) {
      await client
        .from("collection_products")
        .upsert(
          prods.map((p) => ({ collection_id: under99Col.id, product_id: p.id })),
          { onConflict: "collection_id,product_id", ignoreDuplicates: true },
        );
    }
  }

  await logActivity("catalogue.activated_priced", "catalogue", "global-snacks", { updated });
  return { updated };
}

/**
 * Uploads each seeded `/product-images/<SKU>.png` file to Supabase Storage
 * (`product-images` bucket) and inserts missing `product_images` rows.
 */
export async function syncProductImagesToStorage() {
  const client = getSupabaseClient();
  const { data: prods, error: prodErr } = await client
    .from("products")
    .select("id, name, sku, product_images(id)")
    .order("sku", { ascending: true });
  if (prodErr) throw new Error(prodErr.message);

  let uploaded = 0;
  let skipped = 0;

  const seedSkuSet = new Set(SEED_PRODUCTS.map((p) => p.sku));
  const targets = (prods || []).filter((p) => {
    if ((p.product_images || []).length > 0 || !seedSkuSet.has(p.sku)) {
      skipped += 1;
      return false;
    }
    return true;
  });

  const batchSize = 5;
  for (let i = 0; i < targets.length; i += batchSize) {
    const slice = targets.slice(i, i + batchSize);
    await Promise.all(
      slice.map(async (prod) => {
        const res = await fetch(`/product-images/${prod.sku}.png`);
        if (!res.ok) return;
        const blob = await res.blob();
        const file = new File([blob], `${prod.sku}.png`, { type: "image/png" });
        const up = await uploadImageToBucket(
          STORAGE_BUCKETS.PRODUCTS,
          `products/${prod.id}`,
          file,
        );
        const { error: insErr } = await client.from("product_images").insert({
          product_id: prod.id,
          storage_path: up.storagePath,
          public_url: up.publicUrl,
          alt_text: prod.name,
          display_order: 1,
          is_primary: true,
          mime_type: up.mimeType,
          file_size_bytes: up.fileSizeBytes,
        });
        if (insErr) throw new Error(insErr.message);
        uploaded += 1;
      }),
    );
  }

  await logActivity("catalogue.images_synced", "product_images", "bulk", { uploaded, skipped });
  return { uploaded, skipped };
}
