/**
 * Helpers for detecting PostgREST schema-cache / missing-relation errors
 * so product listings degrade gracefully while surfacing clear migration guidance.
 */

export function isSchemaCacheError(error) {
  if (!error) return false;
  const code = String(error.code || "").toUpperCase();
  const msg = String(error.message || error).toLowerCase();
  return (
    code === "PGRST200" ||
    code === "PGRST204" ||
    code === "PGRST205" ||
    code === "42P01" ||
    code === "42703" ||
    msg.includes("schema cache") ||
    msg.includes("could not find a relationship") ||
    msg.includes("does not exist")
  );
}

export const PHASE1_PRODUCT_BASE_KEYS = [
  "name",
  "slug",
  "sku",
  "brand_id",
  "category_id",
  "subcategory_id",
  "supplier_id",
  "tax_rate_id",
  "short_description",
  "description",
  "ingredients",
  "allergen_info",
  "nutrition_info",
  "country_of_origin",
  "net_weight",
  "pack_size",
  "flavour",
  "spice_level",
  "preparation_instructions",
  "storage_instructions",
  "diet_type",
  "manufacturing_info",
  "expiry_info",
  "mrp_inr",
  "selling_price_inr",
  "status",
  "is_featured",
  "created_by",
  "updated_by",
];

export function pickBaseProductPayload(fullPayload) {
  const out = {};
  for (const key of PHASE1_PRODUCT_BASE_KEYS) {
    if (key in fullPayload) {
      out[key] = fullPayload[key];
    }
  }
  return out;
}
