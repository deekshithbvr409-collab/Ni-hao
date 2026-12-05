import { describe, expect, it } from "vitest";
import {
  SEED_BRANDS,
  SEED_COLLECTIONS,
  SEED_COUNTRIES,
  SEED_MAIN_CATEGORIES,
  SEED_PRODUCTS,
  SEED_SUBCATEGORIES,
} from "@/data/globalSnacksSeed";
import { buildStoragePath, validateImageFile } from "@/lib/supabase/storage";
import { formatInr, slugify } from "@/lib/utilities/format";
import {
  findExcludedFreshTerm,
  generateSnackSku,
  getNextAvailableSku,
  getPublishReadinessIssues,
} from "@/lib/utilities/skuGenerator";
import {
  getPrimaryProductImageUrl,
  getProductGalleryImages,
} from "@/lib/utilities/productImages";
import {
  isSchemaCacheError,
  pickBaseProductPayload,
} from "@/lib/supabase/schemaHelpers";
import { getBatchExpiryHealth } from "@/services/inventoryService";
import { parseCsvText } from "@/services/catalogueSeedService";
import {
  validateBatchInput,
  validateBrandInput,
  validateCategoryInput,
  validateEmail,
  validateInventoryAdjustment,
  validateProductInput,
  validatePromotionInput,
  validateShippingZoneInput,
  validateSupplierInput,
  validateTaxRateInput,
  validateVariantInput,
} from "@/lib/validation/validators";

describe("Ni Hao Phase 1 Admin & Database Contract Validation", () => {
  it("formats INR values accurately", () => {
    expect(formatInr(249)).toBe("₹249");
    expect(formatInr(1499.5)).toBe("₹1,499.50");
  });

  it("slugifies names cleanly", () => {
    expect(slugify("Spicy Kimchi Ramen (Pack of 5)")).toBe("spicy-kimchi-ramen-pack-of-5");
  });

  it("validates image files and prevents unsafe storage paths", () => {
    expect(
      validateImageFile({ type: "image/webp", size: 1024 * 200 }),
    ).toBeNull();
    expect(
      validateImageFile({ type: "image/svg+xml", size: 1024 }),
    ).toContain("Unsupported image type");
    expect(
      validateImageFile({ type: "image/png", size: 6 * 1024 * 1024 }),
    ).toContain("5 MB");

    const path = buildStoragePath("products/abc", "../../evil file.png");
    expect(path.startsWith("products/abc/")).toBe(true);
    expect(path.includes("..")).toBe(false);
  });

  it("validates product and variant pricing constraints (selling <= MRP)", () => {
    const prodErrs = validateProductInput({
      name: "Noodle Cup",
      slug: "noodle-cup",
      sku: "NH-001",
      category_id: "cat-1",
      mrp_inr: 100,
      selling_price_inr: 120,
    });
    expect(prodErrs.selling_price_inr).toBeDefined();

    const varErrs = validateVariantInput({
      variant_name: "Pack of 2",
      sku: "NH-001-P2",
      mrp_inr: 200,
      selling_price_inr: 180,
      multipack_quantity: 2,
    });
    expect(Object.keys(varErrs)).toHaveLength(0);
  });

  it("prevents category self-parenting", () => {
    const errs = validateCategoryInput(
      { name: "Ramen", slug: "ramen", parent_id: "cat-1" },
      "cat-1",
    );
    expect(errs.parent_id).toBeDefined();
  });

  it("validates supplier GSTIN and email", () => {
    expect(validateEmail("ops@nihao.in")).toBe(true);
    const bad = validateSupplierInput({
      name: "Asian Imports",
      email: "not-an-email",
      gstin: "INVALID",
    });
    expect(bad.email).toBeDefined();
    expect(bad.gstin).toBeDefined();

    const ok = validateSupplierInput({
      name: "Asian Imports",
      email: "supply@asianimports.in",
      gstin: "33AABCU9603R1ZM",
    });
    expect(Object.keys(ok)).toHaveLength(0);
  });

  it("enforces mandatory reason and non-zero delta for inventory adjustments", () => {
    const errs = validateInventoryAdjustment({
      variant_id: "var-1",
      quantity_change: 0,
      reason: "   ",
    });
    expect(errs.quantity_change).toBeDefined();
    expect(errs.reason).toBeDefined();
  });

  it("validates batch dates, promotions, tax rates, brands, and shipping zones", () => {
    expect(
      validateBatchInput({
        variant_id: "v1",
        batch_number: "LOT-01",
        initial_quantity: 50,
        manufactured_date: "2026-10-01",
        expiry_date: "2026-09-01",
      }).expiry_date,
    ).toBeDefined();

    expect(
      validatePromotionInput({
        name: "Festive Sale",
        discount_type: "percentage",
        discount_value: 120,
        starts_at: "2026-12-01T00:00",
        ends_at: "2026-12-05T00:00",
      }).discount_value,
    ).toBeDefined();

    expect(
      Object.keys(
        validateTaxRateInput({
          name: "GST 12%",
          total_rate_percent: 12,
          cgst_percent: 6,
          sgst_percent: 6,
          igst_percent: 12,
        }),
      ),
    ).toHaveLength(0);

    expect(
      validateBrandInput({ name: "Ni Hao", slug: "ni-hao", website_url: "ftp://bad" })
        .website_url,
    ).toBeDefined();

    expect(
      validateShippingZoneInput({ zone_name: "South", shipping_charge_inr: -10 })
        .shipping_charge_inr,
    ).toBeDefined();
  });

  it("generates canonical SNK-CAT-CTY-NNN SKUs and enforces uniqueness across the global snack seed", () => {
    expect(generateSnackSku("RAM", "KOR", 1)).toBe("SNK-RAM-KOR-001");
    expect(
      getNextAvailableSku("chips-crisps", "potato-chips", "India", [
        "SNK-CHP-IND-001",
        "SNK-CHP-IND-002",
      ]),
    ).toBe("SNK-CHP-IND-003");

    expect(SEED_MAIN_CATEGORIES).toHaveLength(15);
    expect(SEED_COUNTRIES).toHaveLength(15);
    expect(SEED_COLLECTIONS).toHaveLength(18);
    expect(SEED_BRANDS.length).toBeGreaterThanOrEqual(25);
    expect(SEED_PRODUCTS).toHaveLength(113);

    expect(new Set(SEED_PRODUCTS.map((p) => p.sku)).size).toBe(113);
    expect(new Set(SEED_PRODUCTS.map((p) => p.slug)).size).toBe(113);
    expect(new Set(SEED_SUBCATEGORIES.map((s) => s.slug)).size).toBe(SEED_SUBCATEGORIES.length);
    // All seeded products have valid INR pricing and unverified food-safety flags
    expect(
      SEED_PRODUCTS.every(
        (p) =>
          p.status === "active" &&
          p.selling_price_inr > 0 &&
          p.mrp_inr >= p.selling_price_inr &&
          !p.compliance_verified,
      ),
    ).toBe(true);
  });

  it("blocks excluded fresh/perishable items and enforces publish readiness compliance", () => {
    expect(findExcludedFreshTerm("Freshly cooked ramen bowl")).toBeTruthy();
    expect(findExcludedFreshTerm("Samyang Buldak Original Ramen")).toBeNull();

    const freshErrs = validateProductInput({
      name: "Fresh Bakery Cake",
      slug: "fresh-bakery-cake",
      sku: "BAD-01",
      category_id: "cat-1",
      mrp_inr: 100,
      selling_price_inr: 100,
    });
    expect(freshErrs.name).toContain("Excluded product type");

    const unverifiedIssues = getPublishReadinessIssues({
      name: "Samyang Buldak",
      mrp_inr: 150,
      selling_price_inr: 135,
      diet_type: "not_applicable",
      compliance_verified: false,
    });
    expect(unverifiedIssues.length).toBeGreaterThan(0);

    const activeErrs = validateProductInput({
      name: "Samyang Buldak",
      slug: "samyang-buldak",
      sku: "SNK-RAM-KOR-001",
      category_id: "cat-1",
      mrp_inr: 150,
      selling_price_inr: 135,
      status: "active",
      compliance_verified: false,
    });
    expect(activeErrs.status).toBeDefined();
  });

  it("parses CSV rows and evaluates FEFO batch expiry health", () => {
    const parsed = parseCsvText('name,country_of_origin,mrp_inr\n"Takis Fuego",USA,299');
    expect(parsed).toHaveLength(1);
    expect(parsed[0].name).toBe("Takis Fuego");

    expect(getBatchExpiryHealth("2020-01-01").state).toBe("expired");
    expect(getBatchExpiryHealth(null).state).toBe("unverified");
  });

  it("detects PostgREST schema-cache errors and strips Phase-2-only columns for safe fallback", () => {
    expect(
      isSchemaCacheError({
        code: "PGRST200",
        message: "Could not find a relationship between 'products' and 'collection_products' in the schema cache",
      }),
    ).toBe(true);
    expect(
      isSchemaCacheError({
        code: "PGRST205",
        message: "Could not find the table 'public.collection_products' in the schema cache",
      }),
    ).toBe(true);
    expect(isSchemaCacheError({ code: "23505", message: "duplicate key value" })).toBe(false);

    const base = pickBaseProductPayload({
      name: "Shin Ramyun",
      slug: "shin-ramyun",
      sku: "SNK-RAM-KOR-005",
      category_id: "cat-1",
      country_code: "KOR",
      compliance_verified: false,
      mrp_inr: 120,
      selling_price_inr: 110,
    });
    expect(base.name).toBe("Shin Ramyun");
    expect("country_code" in base).toBe(false);
    expect("compliance_verified" in base).toBe(false);
  });

  it("resolves bespoke product images for seeded SKUs and prefers uploaded Supabase images", () => {
    const sample = SEED_PRODUCTS[0];
    expect(getPrimaryProductImageUrl(sample)).toBe(`/product-images/${sample.sku}.png`);
    expect(getProductGalleryImages(sample)).toHaveLength(1);

    const withDbImg = {
      ...sample,
      product_images: [{ id: "1", public_url: "https://cdn.example/custom.png", is_primary: true }],
    };
    expect(getPrimaryProductImageUrl(withDbImg)).toBe("https://cdn.example/custom.png");
    expect(getPrimaryProductImageUrl({ name: "Custom", sku: "CUSTOM-01" })).toBeNull();
  });
});
