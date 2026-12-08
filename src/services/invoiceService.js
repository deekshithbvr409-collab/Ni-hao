import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { formatDate, formatInr } from "@/lib/utilities/format";
import { logActivity } from "@/services/activityService";

export async function listInvoices({ search = "", gstOnly = false } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("invoices")
    .select("*, orders(id, order_number, order_status, payment_status)")
    .order("issued_at", { ascending: false });

  if (gstOnly) {
    query = query.eq("is_gst_invoice", true);
  }

  const { data, error } = await query;
  if (error) {
    if (isSchemaCacheError(error)) {
      return { items: [], migrationRequired: true };
    }
    throw new Error(error.message);
  }

  let rows = data || [];
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        (r.invoice_number || "").toLowerCase().includes(q) ||
        (r.customer_name_snapshot || "").toLowerCase().includes(q) ||
        (r.customer_email_snapshot || "").toLowerCase().includes(q) ||
        (r.orders?.order_number || "").toLowerCase().includes(q),
    );
  }

  return { items: rows, migrationRequired: false };
}

export async function generateInvoiceForOrder(orderId) {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("generate_order_invoice", {
    p_order_id: orderId,
  });
  if (error) throw new Error(error.message);

  await logActivity("generate_invoice", "invoice", data?.id || null, {
    orderId,
    invoiceNumber: data?.invoice_number,
  });

  return data;
}

function escapeHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildPrintableInvoiceHtml(invoice, settings = {}) {
  const items = Array.isArray(invoice.line_items_snapshot) ? invoice.line_items_snapshot : [];
  const addr = invoice.billing_address_snapshot || {};
  const isGst = Boolean(invoice.is_gst_invoice && invoice.seller_gstin_snapshot);
  const title = isGst ? "TAX INVOICE" : "BILL OF SUPPLY / ORDER RECEIPT";
  const footerNote =
    settings?.operational_config?.invoice?.footer_note ||
    "Commercially packaged & shelf-stable international food order. Use Print -> Save as PDF in your browser dialog to download this document.";

  const rowsHtml = items
    .map((raw, idx) => {
      const name = raw.product_name_snapshot || raw.product_name || "Item";
      const sku = raw.sku_snapshot || raw.sku || "";
      const variant = raw.variant_description_snapshot || raw.variant || "";
      const hsn = raw.hsn_code_snapshot || raw.hsn_code || "—";
      const qty = Number(raw.quantity || 0);
      const unitPrice = Number(
        raw.selling_price_inr_snapshot ?? raw.unit_price_inr ?? 0,
      );
      const taxable = Number(raw.taxable_value_inr ?? unitPrice * qty);
      const taxRate = Number(raw.tax_rate_percent_snapshot ?? raw.tax_rate_percent ?? 0);
      const taxAmt = Number(raw.tax_amount_inr || 0);
      const lineTotal = Number(raw.line_total_inr || 0);

      return `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(name)}</strong><br/><span style="color:#666;font-size:11px;">${escapeHtml(sku)}${variant ? ` — ${escapeHtml(variant)}` : ""}</span></td>
        <td>${escapeHtml(hsn)}</td>
        <td style="text-align:right;">${escapeHtml(qty)}</td>
        <td style="text-align:right;">${escapeHtml(formatInr(unitPrice))}</td>
        <td style="text-align:right;">${escapeHtml(formatInr(taxable))}</td>
        <td style="text-align:right;">${escapeHtml(taxRate)}%</td>
        <td style="text-align:right;">${escapeHtml(formatInr(taxAmt))}</td>
        <td style="text-align:right;">${escapeHtml(formatInr(lineTotal))}</td>
      </tr>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(invoice.invoice_number)} — ${escapeHtml(settings.brand_name || "Ni Hao")}</title>
<style>
  body { font-family: 'Manrope', Arial, sans-serif; color: #101010; margin: 36px; line-height: 1.5; }
  .header { display: flex; justify-content: space-between; border-bottom: 2px solid #101010; padding-bottom: 16px; margin-bottom: 24px; }
  .label { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #555; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
  th, td { border: 1px solid #d4d4d4; padding: 8px 10px; text-align: left; }
  th { background: #f5f4f1; text-transform: uppercase; font-size: 11px; letter-spacing: 0.08em; }
  .totals { width: 340px; margin-left: auto; font-size: 13px; }
  .totals td { border: none; border-bottom: 1px solid #e5e5e5; padding: 6px 8px; }
  .totals tr:last-child td { border-top: 2px solid #101010; border-bottom: none; font-weight: 700; font-size: 15px; }
  .footer { margin-top: 32px; font-size: 11px; color: #666; border-top: 1px solid #ddd; padding-top: 12px; }
  @media print { body { margin: 16px; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="label">${escapeHtml(settings.brand_name || "NI HAO")}</div>
      <h1 style="margin:4px 0 0;font-size:22px;letter-spacing:0.06em;">${title}</h1>
      <p style="margin:4px 0 0;font-size:12px;">${escapeHtml(invoice.seller_legal_name_snapshot || settings.brand_name || "Ni Hao")}</p>
      ${isGst ? `<p style="margin:2px 0 0;font-size:12px;"><strong>GSTIN:</strong> ${escapeHtml(invoice.seller_gstin_snapshot)}</p>` : `<p style="margin:2px 0 0;font-size:12px;color:#555;">Non-GST Registered Seller Document</p>`}
      ${settings.fssai_license ? `<p style="margin:2px 0 0;font-size:12px;"><strong>FSSAI License:</strong> ${escapeHtml(settings.fssai_license)}</p>` : ""}
    </div>
    <div style="text-align:right;font-size:13px;">
      <p style="margin:0;"><strong>Invoice #:</strong> ${escapeHtml(invoice.invoice_number)}</p>
      <p style="margin:4px 0 0;"><strong>Order #:</strong> ${escapeHtml(invoice.orders?.order_number || "—")}</p>
      <p style="margin:4px 0 0;"><strong>Issued:</strong> ${escapeHtml(formatDate(invoice.issued_at))}</p>
    </div>
  </div>
  <div class="grid">
    <div>
      <div class="label">Billed / Shipped To</div>
      <p style="margin:6px 0 0;"><strong>${escapeHtml(invoice.customer_name_snapshot)}</strong></p>
      <p style="margin:2px 0 0;">${escapeHtml(invoice.customer_email_snapshot)}</p>
      <p style="margin:2px 0 0;">${escapeHtml(addr.address_line_1 || addr.line1 || "")} ${escapeHtml(addr.address_line_2 || addr.line2 || "")}</p>
      <p style="margin:2px 0 0;">${escapeHtml(addr.city || "")}, ${escapeHtml(addr.state || "")} — ${escapeHtml(addr.pincode || "")}</p>
      ${invoice.customer_gstin_snapshot ? `<p style="margin:2px 0 0;"><strong>Customer GSTIN:</strong> ${escapeHtml(invoice.customer_gstin_snapshot)}</p>` : ""}
      ${invoice.place_of_supply_state ? `<p style="margin:2px 0 0;"><strong>Place of Supply:</strong> ${escapeHtml(invoice.place_of_supply_state)}</p>` : ""}
    </div>
    <div>
      <div class="label">Seller Address</div>
      <p style="margin:6px 0 0;">${escapeHtml(settings.business_address || "Configured in Admin Settings")}</p>
      <p style="margin:2px 0 0;">${escapeHtml(settings.business_city || "")} ${escapeHtml(invoice.seller_state_snapshot || settings.business_state || "")} ${escapeHtml(settings.business_pincode || "")}</p>
      <p style="margin:2px 0 0;">${escapeHtml(settings.support_email || "")} ${settings.support_phone ? `| ${escapeHtml(settings.support_phone)}` : ""}</p>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Item & SKU</th>
        <th>HSN</th>
        <th style="text-align:right;">Qty</th>
        <th style="text-align:right;">Rate</th>
        <th style="text-align:right;">Taxable</th>
        <th style="text-align:right;">Tax %</th>
        <th style="text-align:right;">Tax Amt</th>
        <th style="text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <table class="totals">
    <tr><td>Subtotal</td><td style="text-align:right;">${escapeHtml(formatInr(invoice.subtotal_inr))}</td></tr>
    <tr><td>Discount</td><td style="text-align:right;">-${escapeHtml(formatInr(invoice.discount_amount_inr))}</td></tr>
    <tr><td>Shipping</td><td style="text-align:right;">${escapeHtml(formatInr(invoice.shipping_charge_inr))}</td></tr>
    ${
      isGst
        ? `
      <tr><td>CGST</td><td style="text-align:right;">${escapeHtml(formatInr(invoice.cgst_amount_inr))}</td></tr>
      <tr><td>SGST</td><td style="text-align:right;">${escapeHtml(formatInr(invoice.sgst_amount_inr))}</td></tr>
      <tr><td>IGST</td><td style="text-align:right;">${escapeHtml(formatInr(invoice.igst_amount_inr))}</td></tr>
    `
        : `<tr><td>Tax Total</td><td style="text-align:right;">${escapeHtml(formatInr(invoice.total_tax_inr))}</td></tr>`
    }
    <tr><td>Grand Total</td><td style="text-align:right;">${escapeHtml(formatInr(invoice.total_amount_inr))}</td></tr>
  </table>
  <div class="footer">
    ${escapeHtml(footerNote)}
  </div>
</body>
</html>`;
}

export function downloadInvoiceDocument(invoice, settings) {
  const html = buildPrintableInvoiceHtml(invoice, settings);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${invoice.invoice_number || "nihao-invoice"}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printInvoiceDocument(invoice, settings) {
  const html = buildPrintableInvoiceHtml(invoice, settings);
  const w = window.open("", "_blank", "width=900,height=800");
  if (!w) {
    throw new Error("Pop-up blocked. Please allow pop-ups to print or save the invoice PDF.");
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 250);
}

export function buildPrintableOrderSummaryHtml(order, settings = {}) {
  const items = Array.isArray(order.order_items) ? order.order_items : [];
  const addr = order.delivery_address_snapshot || {};
  const rowsHtml = items
    .map(
      (item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(item.product_name_snapshot)}</strong> (${escapeHtml(item.sku_snapshot)})</td>
        <td>${escapeHtml(item.variant_description_snapshot)}</td>
        <td style="text-align:right;">${escapeHtml(item.quantity)}</td>
        <td style="text-align:right;">${escapeHtml(formatInr(item.line_total_inr))}</td>
      </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Order Summary — ${escapeHtml(order.order_number)}</title>
<style>
  body { font-family: 'Manrope', Arial, sans-serif; color: #101010; margin: 36px; line-height: 1.5; }
  h1 { margin: 0; font-size: 20px; letter-spacing: 0.08em; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px; }
  th, td { border: 1px solid #d4d4d4; padding: 8px 10px; text-align: left; }
  th { background: #f5f4f1; font-size: 11px; text-transform: uppercase; }
</style>
</head>
<body>
  <p style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#666;">${escapeHtml(settings.brand_name || "NI HAO")} — ORDER PACKING SLIP</p>
  <h1>Order ${escapeHtml(order.order_number)}</h1>
  <p style="font-size:13px;">Status: <strong>${escapeHtml(order.order_status)}</strong> | Payment: <strong>${escapeHtml(order.payment_status)}</strong> | Date: ${escapeHtml(formatDate(order.created_at))}</p>
  <p style="font-size:13px;"><strong>Recipient:</strong> ${escapeHtml(order.customer_name_snapshot)} (${escapeHtml(order.customer_phone_snapshot || order.customer_email_snapshot)})<br/>
  <strong>Ship To:</strong> ${escapeHtml(addr.address_line_1 || addr.line1 || "")}, ${escapeHtml(addr.city || "")}, ${escapeHtml(addr.state || "")} — ${escapeHtml(addr.pincode || "")}</p>
  <table>
    <thead><tr><th>#</th><th>Product</th><th>Pack</th><th style="text-align:right;">Qty</th><th style="text-align:right;">Total</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p style="text-align:right;font-size:15px;font-weight:700;">Order Total: ${escapeHtml(formatInr(order.total_amount_inr))}</p>
</body>
</html>`;
}

export function printOrderSummary(order, settings) {
  const html = buildPrintableOrderSummaryHtml(order, settings);
  const w = window.open("", "_blank", "width=900,height=800");
  if (!w) {
    throw new Error("Pop-up blocked. Please allow pop-ups to print the order summary.");
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 250);
}
