/**
 * SKU Generation & Food-Safety Compliance Helpers
 * Format: SNK-CATEGORY-COUNTRY-NUMBER (e.g. SNK-RAM-KOR-001)
 */

export const CATEGORY_SKU_CODES = {
  "chips-crisps": "CHP",
  "chocolates-cocoa-treats": "CHO",
  "candies-sweets": "CAN",
  "biscuits-cookies-wafers": "BIS",
  "nuts-seeds": "NUT",
  "popcorn-puffed-snacks": "POP",
  "savoury-spicy-snacks": "SAV",
  "traditional-regional-snacks": "TRD",
  "dried-fruits-fruit-snacks": "DRF",
  "healthy-protein-snacks": "HLT",
  "instant-noodles-packaged-ramen": "RAM",
  "international-packaged-snacks": "INT",
  "packaged-bakery-dry-snacks": "BAK",
  "breakfast-cereal-snacks": "CER",
  "packaged-snack-ingredients-toppings": "ING",
};

export const SUBCATEGORY_SKU_OVERRIDES = {
  "dry-udon-noodles": "NOD",
  "dry-soba-noodles": "NOD",
  "rice-noodles": "NOD",
  "glass-noodles": "NOD",
  "vermicelli": "NOD",
};

export const COUNTRY_SKU_CODES = {
  india: "IND",
  "south korea": "KOR",
  korea: "KOR",
  japan: "JPN",
  usa: "USA",
  "united states": "USA",
  "united kingdom": "GBR",
  uk: "GBR",
  germany: "GER",
  thailand: "THA",
  mexico: "MEX",
  turkey: "TUR",
  belgium: "BEL",
  china: "CHN",
  france: "FRA",
  italy: "ITA",
  indonesia: "IDN",
  malaysia: "MYS",
};

export function resolveCategorySkuCode(categorySlug = "", subcategorySlug = "") {
  const subCode = SUBCATEGORY_SKU_OVERRIDES[String(subcategorySlug).toLowerCase()];
  if (subCode) return subCode;
  return CATEGORY_SKU_CODES[String(categorySlug).toLowerCase()] || "SNK";
}

export function resolveCountrySkuCode(countryNameOrCode = "") {
  const raw = String(countryNameOrCode || "").trim();
  if (/^[A-Z]{3}$/.test(raw)) return raw;
  return COUNTRY_SKU_CODES[raw.toLowerCase()] || "GLB";
}

/**
 * Builds a canonical SKU: SNK-CATEGORY-COUNTRY-NUMBER
 */
export function generateSnackSku(categoryCode, countryCode, sequenceNumber = 1) {
  const cat = String(categoryCode || "INT").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  const cty = resolveCountrySkuCode(countryCode);
  const num = String(Math.max(1, Number(sequenceNumber) || 1)).padStart(3, "0");
  return `SNK-${cat}-${cty}-${num}`;
}

/**
 * Computes the next available SNK-CAT-CTY-NNN SKU against existing SKUs.
 */
export function getNextAvailableSku(categorySlug, subcategorySlug, countryOrCode, existingSkus = []) {
  const catCode = resolveCategorySkuCode(categorySlug, subcategorySlug);
  const ctyCode = resolveCountrySkuCode(countryOrCode);
  const prefix = `SNK-${catCode}-${ctyCode}-`;
  let maxSeq = 0;
  for (const sku of existingSkus) {
    const str = String(sku || "").toUpperCase();
    if (str.startsWith(prefix)) {
      const tail = Number.parseInt(str.slice(prefix.length), 10);
      if (Number.isFinite(tail) && tail > maxSeq) maxSeq = tail;
    }
  }
  return generateSnackSku(catCode, ctyCode, maxSeq + 1);
}

/**
 * Strict exclusion check (Part 12): rejects fresh, cooked, refrigerated, frozen,
 * or perishable ready-to-eat meals while allowing dry/packaged instant noodles.
 */
const EXCLUDED_FRESH_TERMS = [
  "freshly cooked",
  "cooked meal",
  "restaurant dish",
  "prepared ramen bowl",
  "freshly prepared noodle",
  "ready-to-eat rice meal",
  "fresh cake",
  "fresh pastry",
  "fresh bakery",
  "fresh fruit",
  "fresh vegetable",
  "fresh meat",
  "fresh seafood",
  "refrigerated",
  "frozen ready meal",
  "frozen meal",
  "homemade short-shelf-life",
];

export function findExcludedFreshTerm(text = "") {
  const lower = String(text || "").toLowerCase();
  return EXCLUDED_FRESH_TERMS.find((term) => lower.includes(term)) || null;
}

/**
 * Validates whether a product has verified food-safety & compliance data
 * required before publishing (`status = 'active'`).
 */
export function getPublishReadinessIssues(product = {}) {
  const issues = [];
  if (!String(product.country_of_origin || "").trim()) {
    issues.push("Verified country of origin is required before publishing.");
  }
  if (!String(product.net_weight || "").trim()) {
    issues.push("Net weight / pack weight is required before publishing.");
  }
  if (!String(product.ingredients || "").trim()) {
    issues.push("Verified ingredients list is required before publishing.");
  }
  if (!String(product.allergen_info || "").trim()) {
    issues.push("Verified allergen information is required before publishing.");
  }
  if (!String(product.storage_instructions || "").trim()) {
    issues.push("Storage instructions are required before publishing.");
  }
  if (!String(product.expiry_info || "").trim() && !String(product.best_before_info || "").trim()) {
    issues.push("Shelf-life / best-before / expiry information is required before publishing.");
  }
  if (!product.diet_type || product.diet_type === "not_applicable") {
    issues.push("Verified dietary classification (veg/non_veg/egg/vegan) is required before publishing.");
  }
  if (Number(product.selling_price_inr || 0) <= 0 || Number(product.mrp_inr || 0) <= 0) {
    issues.push("Valid MRP and selling price (> ₹0) are required before publishing.");
  }
  if (!product.compliance_verified) {
    issues.push("Compliance verification checkbox must be confirmed by admin.");
  }
  return issues;
}
