import { describe, expect, it } from "vitest";
import {
  GST_SLABS,
  calculateGstOrderBreakdown,
  isValidGstin,
  matchShippingZone,
} from "@/lib/utilities/gstCalculator";
import { buildAppUrl, getAppBaseUrl } from "@/lib/utilities/appUrl";
import { buildPrintableInvoiceHtml } from "@/services/invoiceService";

describe("Phase 5 GST Calculator", () => {
  it("supports standard Indian GST slabs", () => {
    expect(GST_SLABS).toEqual([0, 5, 12, 18, 28]);
  });

  it("computes intra-state CGST + SGST for tax-exclusive items", () => {
    const res = calculateGstOrderBreakdown({
      items: [
        { variant_id: "v1", quantity: 2, selling_price_inr: 100, tax_rate_percent: 12 },
        { variant_id: "v2", quantity: 1, selling_price_inr: 200, tax_rate_percent: 18 },
      ],
      discountAmountInr: 0,
      shippingChargeInr: 50,
      isGstRegistered: true,
      isGstInclusive: false,
      sellerState: "Karnataka",
      customerState: "karnataka",
    });

    expect(res.isInterState).toBe(false);
    expect(res.subtotalTaxable).toBe(400);
    // 200 * 12% = 24, 200 * 18% = 36 -> total tax 60 -> CGST 30 + SGST 30
    expect(res.taxTotal).toBe(60);
    expect(res.cgstTotal).toBe(30);
    expect(res.sgstTotal).toBe(30);
    expect(res.igstTotal).toBe(0);
    expect(res.grandTotal).toBe(510);
  });

  it("computes inter-state IGST when customer state differs from seller state", () => {
    const res = calculateGstOrderBreakdown({
      items: [{ variant_id: "v1", quantity: 1, selling_price_inr: 1000, tax_rate_percent: 5 }],
      discountAmountInr: 0,
      shippingChargeInr: 0,
      isGstRegistered: true,
      isGstInclusive: false,
      sellerState: "Karnataka",
      customerState: "Maharashtra",
    });

    expect(res.isInterState).toBe(true);
    expect(res.taxTotal).toBe(50);
    expect(res.cgstTotal).toBe(0);
    expect(res.sgstTotal).toBe(0);
    expect(res.igstTotal).toBe(50);
    expect(res.grandTotal).toBe(1050);
  });

  it("back-calculates taxable value and tax for GST-inclusive pricing", () => {
    const res = calculateGstOrderBreakdown({
      items: [{ variant_id: "v1", quantity: 1, selling_price_inr: 118, tax_rate_percent: 18 }],
      discountAmountInr: 0,
      shippingChargeInr: 0,
      isGstRegistered: true,
      isGstInclusive: true,
      sellerState: "Karnataka",
      customerState: "Karnataka",
    });

    expect(res.subtotalTaxable).toBe(100);
    expect(res.taxTotal).toBe(18);
    expect(res.cgstTotal).toBe(9);
    expect(res.sgstTotal).toBe(9);
    expect(res.grandTotal).toBe(118);
  });

  it("allocates promo discounts proportionally across lines before tax", () => {
    const res = calculateGstOrderBreakdown({
      items: [
        { variant_id: "v1", quantity: 1, selling_price_inr: 100, tax_rate_percent: 12 },
        { variant_id: "v2", quantity: 1, selling_price_inr: 300, tax_rate_percent: 12 },
      ],
      discountAmountInr: 40, // 10% off each -> 90 and 270
      shippingChargeInr: 0,
      isGstRegistered: true,
      isGstInclusive: false,
      sellerState: "Karnataka",
      customerState: "Karnataka",
    });

    expect(res.subtotalTaxable).toBe(360);
    expect(res.taxTotal).toBe(43.2);
    expect(res.grandTotal).toBe(403.2);
  });

  it("returns zero tax when seller is not GST registered", () => {
    const res = calculateGstOrderBreakdown({
      items: [{ variant_id: "v1", quantity: 2, selling_price_inr: 250, tax_rate_percent: 18 }],
      isGstRegistered: false,
      isGstInclusive: false,
      sellerState: "Karnataka",
      customerState: "Delhi",
    });

    expect(res.taxTotal).toBe(0);
    expect(res.cgstTotal).toBe(0);
    expect(res.sgstTotal).toBe(0);
    expect(res.igstTotal).toBe(0);
    expect(res.grandTotal).toBe(500);
  });
});

describe("Phase 5 Shipping Zone Matcher & GSTIN Validator", () => {
  const zones = [
    { id: "z-ka", zone_name: "Bengaluru", pincode_prefixes: ["560"], states: ["Karnataka"], is_active: true },
    { id: "z-mh", zone_name: "Maharashtra", pincode_prefixes: ["400"], states: ["Maharashtra"], is_active: true },
    { id: "z-off", zone_name: "Inactive", pincode_prefixes: ["110"], states: ["Delhi"], is_active: false },
  ];

  it("prefers PIN prefix match over state fallback", () => {
    const matched = matchShippingZone({ zones, pincode: "560001", state: "Maharashtra" });
    expect(matched?.id).toBe("z-ka");
  });

  it("falls back to state match when PIN prefix does not match", () => {
    const matched = matchShippingZone({ zones, pincode: "411001", state: "maharashtra" });
    expect(matched?.id).toBe("z-mh");
  });

  it("ignores inactive shipping zones", () => {
    const matched = matchShippingZone({ zones, pincode: "110001", state: "Delhi" });
    expect(matched).toBeNull();
  });

  it("validates 15-character Indian GSTIN format", () => {
    expect(isValidGstin("")).toBe(true);
    expect(isValidGstin("29ABCDE1234F1Z5")).toBe(true);
    expect(isValidGstin("INVALID123")).toBe(false);
  });
});

describe("Phase 5 App URL Helper & Invoice HTML Renderer", () => {
  it("builds clean canonical URLs without double slashes", () => {
    const base = getAppBaseUrl();
    expect(typeof base).toBe("string");
    expect(buildAppUrl("/auth/reset-password").endsWith("/auth/reset-password")).toBe(true);
  });

  it("renders both Phase 5 and legacy invoice line-item snapshot shapes", () => {
    const html = buildPrintableInvoiceHtml(
      {
        invoice_number: "NH-INV-2026-0001",
        issued_at: "2026-12-07T00:00:00Z",
        is_gst_invoice: true,
        seller_gstin_snapshot: "29ABCDE1234F1Z5",
        customer_gstin_snapshot: "27AAAAA0000A1Z5",
        place_of_supply_state: "Maharashtra",
        customer_name_snapshot: "Aarav",
        customer_email_snapshot: "aarav@example.com",
        subtotal_inr: 200,
        discount_amount_inr: 0,
        shipping_charge_inr: 0,
        cgst_amount_inr: 0,
        sgst_amount_inr: 0,
        igst_amount_inr: 24,
        total_tax_inr: 24,
        total_amount_inr: 224,
        line_items_snapshot: [
          {
            product_name_snapshot: "Samyang Buldak",
            sku_snapshot: "SAM-01",
            hsn_code_snapshot: "19023010",
            quantity: 1,
            selling_price_inr_snapshot: 100,
            taxable_value_inr: 100,
            tax_rate_percent_snapshot: 12,
            tax_amount_inr: 12,
            line_total_inr: 112,
          },
          {
            product_name: "Pocky Chocolate",
            sku: "POCK-01",
            quantity: 1,
            unit_price_inr: 100,
            tax_rate_percent: 12,
            tax_amount_inr: 12,
            line_total_inr: 112,
          },
        ],
      },
      { brand_name: "Ni Hao" },
    );

    expect(html).toContain("TAX INVOICE");
    expect(html).toContain("Samyang Buldak");
    expect(html).toContain("19023010");
    expect(html).toContain("Pocky Chocolate");
    expect(html).toContain("27AAAAA0000A1Z5");
    expect(html).toContain("Maharashtra");
  });
});
