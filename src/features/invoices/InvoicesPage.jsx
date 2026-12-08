import { useCallback, useEffect, useState } from "react";
import { Download, FileText, Printer } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { exportRowsToCsv, formatDateTime, formatInr } from "@/lib/utilities/format";
import {
  downloadInvoiceDocument,
  generateInvoiceForOrder,
  listInvoices,
  printInvoiceDocument,
} from "@/services/invoiceService";
import { listOrders } from "@/services/orderService";
import { getWebsiteSettings } from "@/services/settingsService";

export function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState(null);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [search, setSearch] = useState("");
  const [gstOnly, setGstOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [inspectInvoice, setInspectInvoice] = useState(null);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [invRes, ordRes, setRes] = await Promise.all([
        listInvoices({ search, gstOnly }),
        listOrders({ page: 1, pageSize: 50 }),
        getWebsiteSettings(),
      ]);
      setInvoices(invRes.items);
      setMigrationRequired(invRes.migrationRequired);
      setOrders(ordRes.items || []);
      setSettings(setRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, gstOnly]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const invoicedOrderIds = new Set(invoices.map((i) => i.order_id));
  const pendingInvoiceOrders = orders.filter((o) => !invoicedOrderIds.has(o.id));

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedOrderId) return;
    setGenerating(true);
    setError(null);
    try {
      const inv = await generateInvoiceForOrder(selectedOrderId);
      setFeedback(`Generated invoice ${inv?.invoice_number || "record"}.`);
      setSelectedOrderId("");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      `nihao-gst-invoices-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Invoice #",
        "Order #",
        "Type",
        "Customer",
        "Subtotal",
        "Discount",
        "Shipping",
        "CGST",
        "SGST",
        "IGST",
        "Total Tax",
        "Total INR",
        "Issued At",
      ],
      invoices.map((r) => [
        r.invoice_number,
        r.orders?.order_number || "",
        r.is_gst_invoice ? "GST Tax Invoice" : "Bill of Supply",
        r.customer_name_snapshot,
        r.subtotal_inr,
        r.discount_amount_inr,
        r.shipping_charge_inr,
        r.cgst_amount_inr,
        r.sgst_amount_inr,
        r.igst_amount_inr,
        r.total_tax_inr,
        r.total_amount_inr,
        r.issued_at,
      ]),
    );
  };

  const totalGstCollected = invoices.reduce((s, i) => s + Number(i.total_tax_inr || 0), 0);
  const totalInvoiced = invoices.reduce((s, i) => s + Number(i.total_amount_inr || 0), 0);

  return (
    <div className="space-y-6">
      <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs">
        <p className="font-bold uppercase tracking-[0.1em]">
          {settings?.is_gst_registered && settings?.gstin
            ? `GST Registered Seller (${settings.gstin})`
            : "GST Registration Status: Not Configured"}
        </p>
        <p className="mt-1 text-[var(--text-muted)]">
          {settings?.is_gst_registered && settings?.gstin
            ? "Generated documents are formatted as GST Tax Invoices with CGST/SGST/IGST breakdown."
            : "Because GST registration is disabled in Settings, generated documents are marked as non-GST Bills of Supply / Order Receipts without inventing a GSTIN."}
        </p>
      </div>

      {migrationRequired && (
        <div className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
          <strong>Migration 007 required:</strong> Run{" "}
          <code>supabase/migrations/007_phase2_admin_modules.sql</code> in Supabase SQL Editor to enable{" "}
          <code>invoices</code> and <code>generate_order_invoice</code>.
        </div>
      )}

      {error && <StatePanel kind="error" title="Invoice Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Issued Invoices</p>
          <p className="mt-2 text-2xl font-bold">{invoices.length}</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Total Invoiced Value</p>
          <p className="mt-2 text-2xl font-bold">{formatInr(totalInvoiced)}</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Tax / GST Recorded</p>
          <p className="mt-2 text-2xl font-bold">{formatInr(totalGstCollected)}</p>
        </div>
      </div>

      {!migrationRequired && (
        <form
          onSubmit={handleGenerate}
          className="flex flex-wrap items-end gap-3 border border-[var(--border-line)] bg-[var(--bg-surface)] p-4"
        >
          <div className="min-w-72 flex-1">
            <SelectInput
              label="Generate Invoice for Order"
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
            >
              <option value="">
                {pendingInvoiceOrders.length > 0
                  ? "Select un-invoiced order..."
                  : "All loaded orders already have invoices"}
              </option>
              {pendingInvoiceOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.order_number} — {o.customer_name_snapshot} ({formatInr(o.total_amount_inr)})
                </option>
              ))}
            </SelectInput>
          </div>
          <Button type="submit" disabled={!selectedOrderId} loading={generating}>
            <FileText className="h-4 w-4" />
            Generate Invoice
          </Button>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <TextInput
            placeholder="Search invoice #, order #, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={gstOnly}
              onChange={(e) => setGstOnly(e.target.checked)}
            />
            GST Tax Invoices only
          </label>
        </div>

        <Button size="sm" variant="secondary" onClick={handleExportCsv}>
          <Download className="h-4 w-4" />
          Export Tax Summary CSV
        </Button>
      </div>

      <DataTable
        loading={loading}
        emptyTitle="No invoices issued yet"
        emptyDescription="Select an order above or generate an invoice from the Orders detail view."
        rows={invoices}
        columns={[
          {
            key: "number",
            header: "Invoice #",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.invoice_number}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  Order: {r.orders?.order_number || "—"}
                </p>
              </div>
            ),
          },
          {
            key: "type",
            header: "Document Type",
            render: (r) => (
              <Badge variant={r.is_gst_invoice ? "success" : "muted"}>
                {r.is_gst_invoice ? "GST Tax Invoice" : "Bill of Supply"}
              </Badge>
            ),
          },
          {
            key: "customer",
            header: "Customer",
            render: (r) => (
              <div>
                <p className="text-sm">{r.customer_name_snapshot}</p>
                <p className="text-xs text-[var(--text-muted)]">{r.customer_email_snapshot}</p>
                {(r.customer_gstin_snapshot || r.place_of_supply_state) && (
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {r.place_of_supply_state ? `POS: ${r.place_of_supply_state}` : ""}
                    {r.customer_gstin_snapshot ? ` · GSTIN: ${r.customer_gstin_snapshot}` : ""}
                  </p>
                )}
              </div>
            ),
          },
          {
            key: "tax",
            header: "Tax Breakdown",
            render: (r) => (
              <div className="text-xs">
                <p className="font-medium">{formatInr(r.total_tax_inr)}</p>
                <p className="text-[var(--text-muted)]">
                  CGST {formatInr(r.cgst_amount_inr)} / SGST {formatInr(r.sgst_amount_inr)} / IGST{" "}
                  {formatInr(r.igst_amount_inr)}
                </p>
              </div>
            ),
          },
          {
            key: "total",
            header: "Grand Total",
            render: (r) => <span className="font-semibold">{formatInr(r.total_amount_inr)}</span>,
          },
          {
            key: "issued",
            header: "Issued",
            render: (r) => (
              <span className="text-xs text-[var(--text-muted)]">
                {formatDateTime(r.issued_at)}
              </span>
            ),
          },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setInspectInvoice(r)}>
                  View
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    try {
                      downloadInvoiceDocument(r, settings || {});
                    } catch (err) {
                      setError(err.message);
                    }
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    try {
                      printInvoiceDocument(r, settings || {});
                    } catch (err) {
                      setError(err.message);
                    }
                  }}
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / PDF
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={!!inspectInvoice}
        onClose={() => setInspectInvoice(null)}
        title={`Invoice ${inspectInvoice?.invoice_number || ""}`}
        maxWidth="max-w-3xl"
      >
        {inspectInvoice && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-[var(--border-line)] p-4">
                <p className="editorial-label text-[var(--text-muted)]">Customer & Billing</p>
                <p className="mt-2 font-semibold">{inspectInvoice.customer_name_snapshot}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {inspectInvoice.customer_email_snapshot}
                </p>
                <p className="mt-1 text-xs">
                  {inspectInvoice.billing_address_snapshot?.address_line_1 ||
                    inspectInvoice.billing_address_snapshot?.line1}
                  , {inspectInvoice.billing_address_snapshot?.city},{" "}
                  {inspectInvoice.billing_address_snapshot?.state} —{" "}
                  {inspectInvoice.billing_address_snapshot?.pincode}
                </p>
              </div>
              <div className="border border-[var(--border-line)] p-4">
                <p className="editorial-label text-[var(--text-muted)]">Tax Summary</p>
                <p className="mt-2">Subtotal: {formatInr(inspectInvoice.subtotal_inr)}</p>
                <p>Discount: -{formatInr(inspectInvoice.discount_amount_inr)}</p>
                <p>Shipping: {formatInr(inspectInvoice.shipping_charge_inr)}</p>
                <p>
                  Tax: {formatInr(inspectInvoice.total_tax_inr)} (CGST{" "}
                  {formatInr(inspectInvoice.cgst_amount_inr)} / SGST{" "}
                  {formatInr(inspectInvoice.sgst_amount_inr)} / IGST{" "}
                  {formatInr(inspectInvoice.igst_amount_inr)})
                </p>
                <p className="mt-1 font-bold">Total: {formatInr(inspectInvoice.total_amount_inr)}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setInspectInvoice(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  try {
                    printInvoiceDocument(inspectInvoice, settings || {});
                  } catch (err) {
                    setError(err.message);
                  }
                }}
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
