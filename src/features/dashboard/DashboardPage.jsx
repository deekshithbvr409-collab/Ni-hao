import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { EditorialBarChart } from "@/components/charts/EditorialBarChart";
import { SelectInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { formatDate, formatDateTime, formatInr } from "@/lib/utilities/format";
import { getDashboardMetrics } from "@/services/dashboardService";

export function DashboardPage() {
  const [days, setDays] = useState(30);
  const [granularity, setGranularity] = useState("daily");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getDashboardMetrics({ days, granularity });
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  }, [days, granularity]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-24 animate-pulse border border-[var(--border-line)] bg-[var(--bg-surface)] p-5" />
          ))}
        </div>
        <StatePanel kind="loading" title="Loading Business Overview" />
      </div>
    );
  }

  if (error) {
    return (
      <StatePanel
        kind="error"
        title="Unable to Load Dashboard"
        description={error}
        action={<Button onClick={loadDashboard}>Retry</Button>}
      />
    );
  }

  const kpis = data?.kpis || {};
  const kpiCards = [
    { label: `Total Revenue (${days}d)`, value: formatInr(kpis.salesRevenue || 0) },
    { label: `Total Orders (${days}d)`, value: String(kpis.totalOrders || 0) },
    { label: "Average Order Value", value: formatInr(kpis.averageOrderValue || 0) },
    { label: "Total Customers", value: String(kpis.totalCustomers || 0) },
    { label: "Pending Orders", value: String(kpis.pendingOrders || 0) },
    { label: "Processing Orders", value: String(kpis.processingOrders || 0) },
    { label: "Completed Orders", value: String(kpis.completedOrders || 0) },
    { label: "Cancelled Orders", value: String(kpis.cancelledOrders || 0) },
    {
      label: "Products (Active / Total)",
      value: `${kpis.activeProducts || 0} / ${kpis.totalProducts || 0}`,
    },
    { label: "Total Inventory Units", value: String(kpis.totalInventoryUnits || 0) },
    { label: "Low-Stock Variants", value: String(kpis.lowStockCount || 0) },
    { label: "Out-of-Stock Variants", value: String(kpis.outOfStockCount || 0) },
  ];

  const statusChartData = Object.entries(data?.statusDistribution || {}).map(([status, count]) => ({
    label: status,
    value: count,
  }));

  const salesChartData = (data?.salesTrend || []).map((row) => ({
    label: granularity === "daily" ? row.date.slice(5) : row.date,
    value: row.revenue,
  }));

  const orderTrendChartData = (data?.salesTrend || []).map((row) => ({
    label: granularity === "daily" ? row.date.slice(5) : row.date,
    value: row.orders,
  }));

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-line)] pb-4">
        <div>
          <p className="editorial-label text-[var(--text-muted)]">Live Database Metrics</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            All revenue, order, inventory, and customer figures are aggregated directly from Supabase PostgreSQL.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-36">
            <SelectInput
              aria-label="Sales granularity"
              value={granularity}
              onChange={(e) => setGranularity(e.target.value)}
            >
              <option value="daily">Daily Sales</option>
              <option value="weekly">Weekly Sales</option>
              <option value="monthly">Monthly Sales</option>
              <option value="yearly">Yearly Sales</option>
            </SelectInput>
          </div>
          <div className="w-40">
            <SelectInput
              aria-label="Date range filter"
              value={String(days)}
              onChange={(e) => setDays(Number(e.target.value))}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last 365 days</option>
            </SelectInput>
          </div>
          <Button variant="secondary" size="sm" onClick={loadDashboard}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Grid (12 operational cards) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5"
          >
            <p className="editorial-label text-[var(--text-muted)]">{card.label}</p>
            <p className="mt-3 text-2xl font-extrabold tracking-tight">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">
              Revenue Trend ({granularity})
            </h2>
            <span className="text-[11px] text-[var(--text-muted)]">INR (₹)</span>
          </div>
          <EditorialBarChart
            data={salesChartData}
            formatValue={(v) => formatInr(v)}
            emptyLabel="No non-cancelled orders recorded in this date window."
          />
        </div>

        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">
              Order Trend ({granularity})
            </h2>
            <span className="text-[11px] text-[var(--text-muted)]">Orders</span>
          </div>
          <EditorialBarChart
            data={orderTrendChartData}
            emptyLabel="No orders recorded in this date window."
          />
        </div>

        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">
              Order Status Distribution
            </h2>
            <span className="text-[11px] text-[var(--text-muted)]">Count</span>
          </div>
          <EditorialBarChart
            data={statusChartData}
            emptyLabel="No orders recorded in this date window."
          />
        </div>
      </div>

      {/* Best Selling Products & Best Performing Categories */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">
              Best-Selling Products
            </h2>
            <Link to="/reports" className="text-xs font-semibold uppercase tracking-[0.1em] hover:underline">
              Full Reports
            </Link>
          </div>
          <DataTable
            keyField="product_id"
            rows={data?.bestSellingProducts || []}
            emptyTitle="No sales recorded yet"
            emptyDescription="Best-selling products appear automatically once orders are placed."
            columns={[
              { key: "name", header: "Product" },
              { key: "units", header: "Units Sold" },
              {
                key: "revenue",
                header: "Revenue",
                render: (r) => formatInr(r.revenue),
              },
            ]}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">
              Best-Performing Categories
            </h2>
            <Link to="/categories" className="text-xs font-semibold uppercase tracking-[0.1em] hover:underline">
              Categories
            </Link>
          </div>
          <DataTable
            keyField="category"
            rows={data?.bestPerformingCategories || []}
            emptyTitle="No category sales yet"
            emptyDescription="Category revenue breakdowns appear once orders are placed."
            columns={[
              { key: "category", header: "Category" },
              { key: "units", header: "Units Sold" },
              {
                key: "revenue",
                header: "Revenue",
                render: (r) => formatInr(r.revenue),
              },
            ]}
          />
        </div>
      </div>

      {/* Recent Orders & Recent Customer Registrations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">Recent Orders</h2>
            <Link to="/orders" className="text-xs font-semibold uppercase tracking-[0.1em] hover:underline">
              All Orders
            </Link>
          </div>
          <DataTable
            rows={data?.recentOrders || []}
            emptyTitle="No recent orders"
            emptyDescription="Customer orders appear here once placed."
            columns={[
              { key: "order_number", header: "Order #" },
              { key: "customer_name_snapshot", header: "Customer" },
              {
                key: "order_status",
                header: "Status",
                render: (r) => (
                  <Badge variant={statusToBadgeVariant(r.order_status)}>{r.order_status}</Badge>
                ),
              },
              {
                key: "total_amount_inr",
                header: "Total",
                render: (r) => formatInr(r.total_amount_inr),
              },
            ]}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">
              Recent Customer Registrations
            </h2>
            <Link to="/customers" className="text-xs font-semibold uppercase tracking-[0.1em] hover:underline">
              All Customers
            </Link>
          </div>
          <DataTable
            rows={data?.recentCustomers || []}
            emptyTitle="No customers registered yet"
            emptyDescription="New customer profiles appear here once created."
            columns={[
              { key: "full_name", header: "Customer" },
              { key: "email", header: "Email" },
              {
                key: "status",
                header: "Status",
                render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status}</Badge>,
              },
              {
                key: "created_at",
                header: "Joined",
                render: (r) => formatDate(r.created_at),
              },
            ]}
          />
        </div>
      </div>

      {/* Low-Stock Alerts & Recent Transactions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">Low-Stock Alerts</h2>
            <Link to="/inventory" className="text-xs font-semibold uppercase tracking-[0.1em] hover:underline">
              Manage Inventory
            </Link>
          </div>
          <DataTable
            keyField="variant_id"
            rows={data?.lowStockAlerts || []}
            emptyTitle="No low-stock alerts"
            emptyDescription="All tracked variants are currently above their low-stock threshold."
            columns={[
              {
                key: "product_name",
                header: "Product / SKU",
                render: (r) => (
                  <div>
                    <p className="font-semibold">{r.product_name}</p>
                    <p className="text-xs text-[var(--text-muted)]">{r.sku}</p>
                  </div>
                ),
              },
              { key: "current_stock", header: "On Hand" },
              { key: "low_stock_threshold", header: "Threshold" },
              {
                key: "health",
                header: "Alert",
                render: (r) => (
                  <Badge variant="error">
                    {r.current_stock <= 0 ? "Out of Stock" : "Low Stock"}
                  </Badge>
                ),
              },
            ]}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em]">Recent Transactions</h2>
            <Link to="/payments" className="text-xs font-semibold uppercase tracking-[0.1em] hover:underline">
              All Payments
            </Link>
          </div>
          <DataTable
            rows={data?.recentTransactions || []}
            emptyTitle="No transactions recorded"
            emptyDescription="Payment records appear automatically with customer orders."
            columns={[
              {
                key: "order",
                header: "Order #",
                render: (r) => r.orders?.order_number || "—",
              },
              {
                key: "payment_method",
                header: "Method",
                render: (r) => <span className="text-xs uppercase">{r.payment_method}</span>,
              },
              {
                key: "payment_status",
                header: "Status",
                render: (r) => (
                  <Badge variant={statusToBadgeVariant(r.payment_status)}>{r.payment_status}</Badge>
                ),
              },
              {
                key: "amount_inr",
                header: "Amount",
                render: (r) => formatInr(r.amount_inr),
              },
            ]}
          />
        </div>
      </div>

      {/* Recent Inventory Activity */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.12em]">
            Recent Inventory Activity
          </h2>
          <Link to="/inventory" className="text-xs font-semibold uppercase tracking-[0.1em] hover:underline">
            View Movements
          </Link>
        </div>
        <DataTable
          rows={data?.recentMovements || []}
          emptyTitle="No inventory movements"
          emptyDescription="Stock additions, deductions, and adjustments are logged here."
          columns={[
            {
              key: "variant",
              header: "SKU / Variant",
              render: (r) =>
                r.product_variants
                  ? `${r.product_variants.sku} (${r.product_variants.variant_name})`
                  : "—",
            },
            {
              key: "movement_type",
              header: "Type",
              render: (r) => <Badge>{r.movement_type}</Badge>,
            },
            {
              key: "quantity_change",
              header: "Delta",
              render: (r) => (
                <span className="font-semibold">
                  {r.quantity_change > 0 ? `+${r.quantity_change}` : r.quantity_change}
                </span>
              ),
            },
            { key: "resulting_quantity", header: "Resulting" },
            { key: "reason", header: "Reason" },
            {
              key: "created_at",
              header: "Timestamp",
              render: (r) => formatDateTime(r.created_at),
            },
          ]}
        />
      </div>
    </div>
  );
}
