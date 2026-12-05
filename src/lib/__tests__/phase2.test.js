import { describe, expect, it } from "vitest";
import { statusToBadgeVariant } from "@/components/common/Badge";
import {
  buildPrintableInvoiceHtml,
  buildPrintableOrderSummaryHtml,
} from "@/services/invoiceService";
import {
  ALLOWED_ORDER_TRANSITIONS,
  getAllowedNextOrderStatuses,
} from "@/services/orderService";
import { DEFAULT_OPERATIONAL_CONFIG } from "@/services/settingsService";

describe("Ni Hao Phase 2 Admin Panel Contracts", () => {
  it("enforces strict order workflow transitions and prevents invalid status jumps", () => {
    expect(getAllowedNextOrderStatuses("pending")).toEqual([
      "confirmed",
      "processing",
      "cancelled",
    ]);
    expect(getAllowedNextOrderStatuses("shipped")).toEqual([
      "out_for_delivery",
      "delivered",
      "cancelled",
    ]);
    expect(getAllowedNextOrderStatuses("out_for_delivery")).toEqual([
      "delivered",
      "cancelled",
    ]);
    expect(getAllowedNextOrderStatuses("delivered")).toEqual([]);
    expect(getAllowedNextOrderStatuses("cancelled")).toEqual([]);
    expect(ALLOWED_ORDER_TRANSITIONS.pending.includes("delivered")).toBe(false);
  });

  it("renders GST Tax Invoice when GST is registered and Bill of Supply without fabricating GSTIN otherwise", () => {
    const baseInvoice = {
      invoice_number: "NH-INV-2026-0001",
      issued_at: "2026-12-01T10:00:00Z",
      customer_name_snapshot: "Aarav Nair",
      customer_email_snapshot: "aarav@example.com",
      billing_address_snapshot: {
        address_line_1: "12 MG Road",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560001",
      },
      subtotal_inr: 500,
      discount_amount_inr: 50,
      shipping_charge_inr: 40,
      cgst_amount_inr: 22.5,
      sgst_amount_inr: 22.5,
      igst_amount_inr: 0,
      total_tax_inr: 45,
      total_amount_inr: 535,
      line_items_snapshot: [
        {
          product_name_snapshot: "Samyang Buldak Ramen",
          sku_snapshot: "SNK-NDL-KOR-001",
          variant_description_snapshot: "Pack of 5",
          quantity: 1,
          selling_price_inr_snapshot: 500,
          tax_rate_percent_snapshot: 12,
          tax_amount_inr: 45,
          line_total_inr: 500,
        },
      ],
    };

    const nonGstHtml = buildPrintableInvoiceHtml(
      { ...baseInvoice, is_gst_invoice: false, seller_gstin_snapshot: null },
      { brand_name: "NI HAO" },
    );
    expect(nonGstHtml).toContain("BILL OF SUPPLY / ORDER RECEIPT");
    expect(nonGstHtml).toContain("Non-GST Registered Seller Document");

    const gstHtml = buildPrintableInvoiceHtml(
      { ...baseInvoice, is_gst_invoice: true, seller_gstin_snapshot: "29ABCDE1234F1Z5" },
      { brand_name: "NI HAO" },
    );
    expect(gstHtml).toContain("TAX INVOICE");
    expect(gstHtml).toContain("29ABCDE1234F1Z5");
    expect(gstHtml).toContain("CGST");
  });

  it("renders printable order summary with escaped customer & item details", () => {
    const html = buildPrintableOrderSummaryHtml(
      {
        order_number: "NH-ORD-1001",
        order_status: "packed",
        payment_status: "captured",
        created_at: "2026-12-01T10:00:00Z",
        customer_name_snapshot: "Diya <script>alert(1)</script>",
        customer_email_snapshot: "diya@example.com",
        total_amount_inr: 799,
        order_items: [],
      },
      { brand_name: "NI HAO" },
    );
    expect(html).toContain("NH-ORD-1001");
    expect(html).not.toContain("<script>alert(1)</script>");
  });

  it("maps Phase 2 payment, shipment, and refund statuses to semantic badge variants", () => {
    expect(statusToBadgeVariant("processed")).toBe("success");
    expect(statusToBadgeVariant("out_for_delivery")).toBe("warning");
    expect(statusToBadgeVariant("failed_attempt")).toBe("error");
    expect(statusToBadgeVariant("pending_assignment")).toBe("muted");
  });

  it("provides structured defaults for operational settings sections", () => {
    expect(DEFAULT_OPERATIONAL_CONFIG.orders.return_window_days).toBe(7);
    expect(DEFAULT_OPERATIONAL_CONFIG.inventory.default_low_stock_threshold).toBe(10);
    expect(DEFAULT_OPERATIONAL_CONFIG.payments.allow_cod).toBe(true);
    expect(DEFAULT_OPERATIONAL_CONFIG.invoice.invoice_prefix).toBe("NH-INV");
  });
});
