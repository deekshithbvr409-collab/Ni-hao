import { useCallback, useEffect, useState } from "react";
import { Download, FileText, Printer } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { exportRowsToCsv, formatDateTime, formatInr } from "@/lib/utilities/format";
import { listInvoices, printInvoiceDocument } from "@/services/invoiceService";
import { listPayments } from "@/services/paymentService";
import { generateReportsSnapshot } from "@/services/reportService";
import { getWebsiteSettings } from "@/services/settingsService";
import { logStaffEvent } from "@/services/staffAuthService";

export function StaffFinanceReportsPage() {
  const { canStaff } = useAuth();
  const canSummary = canStaff("finance.view_summary") || canStaff("reports.view");
  const canInvoices = canStaff("finance.view_invoices");
  const canRecords = canStaff("finance.view_records");
  const canExport = canStaff("reports.export");

  const [tab, setTab] = useState(canSummary ? "summary" : canInvoices ? "invoices" : "records");
  const [report, setReport] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [repRes, invRes, payRes, setRes] = await Promise.all([
        canSummary ? generateReportsSnapshot({ days: 30 }) : Promise.resolve(null),
        canInvoices ? listInvoices() : Promise.resolve({ items: [] }),
        canRecords ? listPayments({ page: 1, pageSize: 50 }) : Promise.resolve({ items: [] }),
        getWebsiteSettings().catch(() => null),
      ]);
      setReport(repRes);
      setInvoices(invRes.items || []);
      setPayments(payRes.items || []);
      setSettings(setRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [canSummary, canInvoices, canRecords]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (tab === "summary" && report) {
      exportRowsToCsv(
        `nihao-staff-sales-summary-${stamp}.csv`,
        ["Product", "SKU", "Units Sold", "Revenue (INR)"],
        report.sales.byProduct.map((r) => [r.name, r.sku, r.units, r.revenue]),
      );
    } else if (tab === "invoices") {
      exportRowsToCsv(
        `nihao-staff-invoices-${stamp}.csv`,
        ["Invoice #", "Order #", "Type", "Customer", "Tax", "Total INR", "Issued"],
        invoices.map((r) => [
          r.invoice_number,
          r.orders?.order_number || "",
          r.is_gst_invoice ? "GST Tax Invoice" : "Bill of Supply",
          r.customer_name_snapshot,
          r.total_tax_inr,
          r.total_amount_inr,
          r.issued_at,
        ]),
      );
    }
    await logStaffEvent({
      action: "report.exported",
      module: "finance",
      targetType: tab,
    }).catch(() => {});
  };

  return (
    <div className="space-y-5">
      <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs">
        <strong>Read-Only Financial Visibility:</strong> Authorized accountants and staff may inspect summaries, invoices, and payment status logs. Payment capture, gateway verification, and refund processing remain administrator-only.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {canSummary && (
            <Button size="sm" variant={tab === "summary" ? "primary" : "secondary"} onClick={() => setTab("summary")}>
              Sales & Report Summary
            </Button>
          )}
          {canInvoices && (
            <Button size="sm" variant={tab === "invoices" ? "primary" : "secondary"} onClick={() => setTab("invoices")}>
              <FileText className="h-4 w-4" />
              Invoices ({invoices.length})
            </Button>
          )}
          {canRecords && (
            <Button size="sm" variant={tab === "records" ? "primary" : "secondary"} onClick={() => setTab("records")}>
              Payment Logs ({payments.length})
            </Button>
          )}
        </div>

        {canExport && (
          <Button size="sm" variant="secondary" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export Permitted CSV
          </Button>
        )}
      </div>

      {error && <StatePanel kind="error" title="Finance View Error" description={error} />}

      {tab === "summary" && canSummary && report && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
              <p className="editorial-label text-[var(--text-muted)]">30d Valid Sales Revenue</p>
              <p className="mt-2 text-2xl font-bold">{formatInr(report.sales.totalRevenue)}</p>
            </div>
            <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
              <p className="editorial-label text-[var(--text-muted)]">30d Valid Orders</p>
              <p className="mt-2 text-2xl font-bold">{report.sales.validOrders}</p>
            </div>
            <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
              <p className="editorial-label text-[var(--text-muted)]">30d Tax Collected</p>
              <p className="mt-2 text-2xl font-bold">{formatInr(report.sales.totalTax)}</p>
            </div>
          </div>

          <DataTable
            loading={loading}
            rows={report.sales.byProduct.slice(0, 20)}
            keyField="sku"
            columns={[
              { key: "name", header: "Product" },
              { key: "sku", header: "SKU" },
              { key: "units", header: "Units" },
              { key: "revenue", header: "Revenue", render: (r) => formatInr(r.revenue) },
            ]}
          />
        </div>
      )}

      {tab === "invoices" && canInvoices && (
        <DataTable
          loading={loading}
          rows={invoices}
          columns={[
            { key: "invoice_number", header: "Invoice #" },
            { key: "order", header: "Order #", render: (r) => r.orders?.order_number || "—" },
            {
              key: "type",
              header: "Document Type",
              render: (r) => (
                <Badge variant={r.is_gst_invoice ? "success" : "muted"}>
                  {r.is_gst_invoice ? "GST Tax Invoice" : "Bill of Supply"}
                </Badge>
              ),
            },
            { key: "total_tax_inr", header: "Tax", render: (r) => formatInr(r.total_tax_inr) },
            { key: "total_amount_inr", header: "Total", render: (r) => formatInr(r.total_amount_inr) },
            { key: "issued_at", header: "Issued", render: (r) => formatDateTime(r.issued_at) },
            {
              key: "print",
              header: "Print",
              render: (r) => (
                <Button size="sm" variant="secondary" onClick={() => printInvoiceDocument(r, settings || {})}>
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </Button>
              ),
            },
          ]}
        />
      )}

      {tab === "records" && canRecords && (
        <DataTable
          loading={loading}
          rows={payments}
          columns={[
            { key: "order", header: "Order #", render: (r) => r.orders?.order_number || "—" },
            { key: "payment_method", header: "Method", render: (r) => r.payment_method.replace(/_/g, " ") },
            { key: "amount_inr", header: "Amount", render: (r) => formatInr(r.amount_inr) },
            {
              key: "payment_status",
              header: "Status",
              render: (r) => <Badge variant={statusToBadgeVariant(r.payment_status)}>{r.payment_status}</Badge>,
            },
            { key: "recorded_at", header: "Recorded", render: (r) => formatDateTime(r.recorded_at || r.created_at) },
          ]}
        />
      )}
    </div>
  );
}
