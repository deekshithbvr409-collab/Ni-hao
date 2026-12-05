import { useCallback, useEffect, useState } from "react";
import { BarChart3, Download, Package, TrendingUp, Users } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { exportRowsToCsv, formatDate, formatDateTime, formatInr } from "@/lib/utilities/format";
import { generateReportsSnapshot } from "@/services/reportService";

const TABS = [
  { id: "sales", label: "Sales Reports", icon: TrendingUp },
  { id: "inventory", label: "Inventory Reports", icon: Package },
  { id: "customers", label: "Customer Reports", icon: Users },
  { id: "products", label: "Product Performance", icon: BarChart3 },
];

export function ReportsPage() {
  const [tab, setTab] = useState("sales");
  const [days, setDays] = useState("30");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [report, setReport] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await generateReportsSnapshot({ days });
      setReport(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = () => {
    if (!report) return;
    const stamp = new Date().toISOString().slice(0, 10);
    if (tab === "sales") {
      exportRowsToCsv(
        `nihao-sales-report-${stamp}.csv`,
        ["Product", "SKU", "Units Sold", "Revenue (INR)"],
        report.sales.byProduct.map((r) => [r.name, r.sku, r.units, r.revenue]),
      );
    } else if (tab === "inventory") {
      exportRowsToCsv(
        `nihao-inventory-alerts-${stamp}.csv`,
        ["SKU", "Product", "Variant", "Current Stock", "Threshold", "Status"],
        [
          ...report.inventory.outOfStockRows.map((r) => [
            r.sku,
            r.product,
            r.variant,
            r.stock,
            r.threshold,
            "OUT_OF_STOCK",
          ]),
          ...report.inventory.lowStockRows.map((r) => [
            r.sku,
            r.product,
            r.variant,
            r.stock,
            r.threshold,
            "LOW_STOCK",
          ]),
        ],
      );
    } else if (tab === "customers") {
      exportRowsToCsv(
        `nihao-customer-spend-${stamp}.csv`,
        ["Customer", "Email", "Valid Orders", "Total Spend (INR)", "Last Order"],
        report.customers.customerSpendRows.map((r) => [
          r.name,
          r.email,
          r.orders,
          r.spend,
          r.lastOrderAt,
        ]),
      );
    } else {
      exportRowsToCsv(
        `nihao-slow-moving-products-${stamp}.csv`,
        ["SKU", "Product", "Country", "Selling Price (INR)", "Status"],
        report.products.slowMovingProducts.map((r) => [
          r.sku,
          r.name,
          r.country_of_origin || "",
          r.selling_price_inr,
          r.status,
        ]),
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <Button
                key={t.id}
                size="sm"
                variant={tab === t.id ? "primary" : "secondary"}
                onClick={() => setTab(t.id)}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </Button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <SelectInput value={days} onChange={(e) => setDays(e.target.value)} className="w-40">
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last 12 Months</option>
            <option value="all">All Time</option>
          </SelectInput>
          <Button size="sm" variant="secondary" onClick={handleExport} disabled={!report}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {error && <StatePanel kind="error" title="Report Generation Error" description={error} />}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse border border-[var(--border-line)] bg-[var(--bg-subtle)]" />
          ))}
        </div>
      ) : report ? (
        <>
          {tab === "sales" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Valid Revenue</p>
                  <p className="mt-2 text-xl font-bold">{formatInr(report.sales.totalRevenue)}</p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Valid / Total Orders</p>
                  <p className="mt-2 text-xl font-bold">
                    {report.sales.validOrders} / {report.sales.totalOrders}
                  </p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Avg Order Value</p>
                  <p className="mt-2 text-xl font-bold">{formatInr(report.sales.avgOrderValue)}</p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Tax Collected</p>
                  <p className="mt-2 text-xl font-bold">{formatInr(report.sales.totalTax)}</p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Discounts / Shipping</p>
                  <p className="mt-2 text-sm font-semibold">
                    -{formatInr(report.sales.totalDiscounts)} / {formatInr(report.sales.totalShipping)}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="editorial-label mb-3">Sales by Product</h3>
                  <DataTable
                    emptyTitle="No product sales in period"
                    emptyDescription="Completed or active non-cancelled orders appear here."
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
                <div>
                  <h3 className="editorial-label mb-3">Sales by Category</h3>
                  <DataTable
                    emptyTitle="No category sales in period"
                    emptyDescription="Category totals appear once orders are recorded."
                    rows={report.sales.byCategory}
                    keyField="category"
                    columns={[
                      { key: "category", header: "Category" },
                      { key: "units", header: "Units" },
                      { key: "revenue", header: "Revenue", render: (r) => formatInr(r.revenue) },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "inventory" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Total Stock Units</p>
                  <p className="mt-2 text-2xl font-bold">{report.inventory.totalStockUnits}</p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Inventory Value (Selling)</p>
                  <p className="mt-2 text-2xl font-bold">
                    {formatInr(report.inventory.totalStockValuationSelling)}
                  </p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Low / Out of Stock</p>
                  <p className="mt-2 text-2xl font-bold">
                    {report.inventory.lowStockRows.length} / {report.inventory.outOfStockRows.length}
                  </p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Expiry Alerts (≤30d)</p>
                  <p className="mt-2 text-2xl font-bold">{report.inventory.expiryAlertRows.length}</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="editorial-label mb-3">Low & Out-of-Stock Variants</h3>
                  <DataTable
                    emptyTitle="All variants above low-stock threshold"
                    emptyDescription="Zero variants currently require restocking."
                    rows={[
                      ...report.inventory.outOfStockRows.map((r) => ({ ...r, level: "Out of Stock" })),
                      ...report.inventory.lowStockRows.map((r) => ({ ...r, level: "Low Stock" })),
                    ].slice(0, 25)}
                    columns={[
                      { key: "product", header: "Product" },
                      { key: "sku", header: "SKU" },
                      { key: "stock", header: "Stock" },
                      {
                        key: "level",
                        header: "Alert",
                        render: (r) => (
                          <Badge variant={r.stock <= 0 ? "error" : "warning"}>{r.level}</Badge>
                        ),
                      },
                    ]}
                  />
                </div>
                <div>
                  <h3 className="editorial-label mb-3">Shelf-Life / Expiry Alerts (≤30 Days)</h3>
                  <DataTable
                    emptyTitle="No upcoming expiry batches"
                    emptyDescription="Variants with expiry or best-before dates within 30 days appear here."
                    rows={report.inventory.expiryAlertRows}
                    columns={[
                      { key: "product", header: "Product" },
                      { key: "sku", header: "SKU" },
                      { key: "expStr", header: "Date", render: (r) => formatDate(r.expStr) },
                      {
                        key: "status",
                        header: "Status",
                        render: (r) => (
                          <Badge variant={r.isExpired ? "error" : "warning"}>
                            {r.isExpired ? "Expired" : "Expiring Soon"}
                          </Badge>
                        ),
                      },
                    ]}
                  />
                </div>
              </div>

              <div>
                <h3 className="editorial-label mb-3">Recent Inventory Movements</h3>
                <DataTable
                  emptyTitle="No inventory movements logged"
                  emptyDescription="Stock adjustments, purchase receipts, and order deductions appear here."
                  rows={report.inventory.recentMovements}
                  columns={[
                    {
                      key: "sku",
                      header: "SKU / Product",
                      render: (r) =>
                        `${r.product_variants?.sku || "—"} (${r.product_variants?.products?.name || "—"})`,
                    },
                    { key: "movement_type", header: "Type" },
                    { key: "quantity_change", header: "Delta" },
                    {
                      key: "range",
                      header: "Before → After",
                      render: (r) => `${r.previous_quantity} → ${r.resulting_quantity}`,
                    },
                    { key: "reason", header: "Reason" },
                    {
                      key: "created_at",
                      header: "Logged",
                      render: (r) => formatDateTime(r.created_at),
                    },
                  ]}
                />
              </div>
            </div>
          )}

          {tab === "customers" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Registered Customers</p>
                  <p className="mt-2 text-2xl font-bold">{report.customers.totalCustomers}</p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">New Registrations</p>
                  <p className="mt-2 text-2xl font-bold">{report.customers.newCustomersCount}</p>
                </div>
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
                  <p className="editorial-label text-[var(--text-muted)]">Repeat Buyers (2+ Orders)</p>
                  <p className="mt-2 text-2xl font-bold">{report.customers.repeatCustomersCount}</p>
                </div>
              </div>

              <div>
                <h3 className="editorial-label mb-3">Top Customers by Real Order Spend</h3>
                <DataTable
                  emptyTitle="No customer spend recorded in selected range"
                  emptyDescription="Customer order summaries appear after customer purchases."
                  rows={report.customers.customerSpendRows}
                  columns={[
                    { key: "name", header: "Customer" },
                    { key: "email", header: "Email" },
                    { key: "orders", header: "Valid Orders" },
                    { key: "spend", header: "Total Spend", render: (r) => formatInr(r.spend) },
                    {
                      key: "lastOrderAt",
                      header: "Last Order",
                      render: (r) => formatDateTime(r.lastOrderAt),
                    },
                  ]}
                />
              </div>
            </div>
          )}

          {tab === "products" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-4">
                {["active", "draft", "inactive", "archived"].map((st) => (
                  <div
                    key={st}
                    className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4"
                  >
                    <p className="editorial-label text-[var(--text-muted)]">{st} Products</p>
                    <p className="mt-2 text-2xl font-bold">
                      {report.products.statusBreakdown[st] || 0}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="editorial-label mb-3">Best-Selling Products</h3>
                  <DataTable
                    emptyTitle="No product sales in selected range"
                    emptyDescription="Top-selling snacks appear once orders exist."
                    rows={report.products.bestSelling}
                    keyField="sku"
                    columns={[
                      { key: "name", header: "Product" },
                      { key: "sku", header: "SKU" },
                      { key: "units", header: "Units" },
                      { key: "revenue", header: "Revenue", render: (r) => formatInr(r.revenue) },
                    ]}
                  />
                </div>
                <div>
                  <h3 className="editorial-label mb-3">Slow-Moving / Zero-Sale Active Products</h3>
                  <DataTable
                    emptyTitle="All active products sold in period"
                    emptyDescription="Active products with zero sales in this range are listed here."
                    rows={report.products.slowMovingProducts}
                    columns={[
                      { key: "name", header: "Product" },
                      { key: "sku", header: "SKU" },
                      { key: "country_of_origin", header: "Origin" },
                      {
                        key: "selling_price_inr",
                        header: "Price",
                        render: (r) => formatInr(r.selling_price_inr),
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
