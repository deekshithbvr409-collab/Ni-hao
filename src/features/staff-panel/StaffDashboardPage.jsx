import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Bell, CheckSquare, Package, ShoppingCart, Truck } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { StatePanel } from "@/components/common/StatePanel";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatDateTime, formatInr } from "@/lib/utilities/format";
import { getStaffDashboardData } from "@/services/staffOperationsService";

export function StaffDashboardPage() {
  const { staffProfile, staffRole, staffPermissions } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!staffProfile?.id) return;
    let mounted = true;
    setLoading(true);
    getStaffDashboardData(staffProfile.id, staffPermissions)
      .then((res) => {
        if (mounted) setData(res);
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [staffProfile?.id, staffPermissions]);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 animate-pulse border border-[var(--border-line)] bg-[var(--bg-subtle)]" />
        ))}
      </div>
    );
  }

  if (error) {
    return <StatePanel kind="error" title="Dashboard Error" description={error} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
        <div>
          <p className="editorial-label text-[var(--text-muted)]">
            {staffRole?.name || "Staff"} Workspace · {staffProfile?.staff_code}
          </p>
          <h2 className="mt-1 text-xl font-bold">Welcome back, {staffProfile?.full_name}</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {staffProfile?.responsibilities ||
              "Dashboard widgets adapt automatically to your administrator-assigned permissions."}
          </p>
        </div>
        <Badge variant="dark">{staffPermissions.length} Active Permissions</Badge>
      </div>

      {/* Core Personal KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Pending / Active Tasks</p>
          <p className="mt-2 text-2xl font-bold">{data?.tasks?.pending ?? 0}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {data?.tasks?.overdue ?? 0} overdue
          </p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Completed Tasks</p>
          <p className="mt-2 text-2xl font-bold">{data?.tasks?.completed ?? 0}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Of {data?.tasks?.total ?? 0} total assigned
          </p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Unread Notifications</p>
          <p className="mt-2 text-2xl font-bold">{data?.unreadNotifications ?? 0}</p>
          <Link to="/staff/notifications" className="mt-1 inline-block text-xs underline">
            Open Inbox
          </Link>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Recent Recorded Actions</p>
          <p className="mt-2 text-2xl font-bold">{data?.activities?.length ?? 0}</p>
          <Link to="/staff/profile" className="mt-1 inline-block text-xs underline">
            View My Work History
          </Link>
        </div>
      </div>

      {/* Role/Permission Adaptive Widgets */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.ordersSummary && (
          <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between">
              <p className="editorial-label text-[var(--text-muted)]">Order Operations</p>
              <ShoppingCart className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
            <p className="mt-2 text-lg font-bold">
              {data.ordersSummary.pendingCount} Pending · {data.ordersSummary.processingCount} Processing
            </p>
            <div className="mt-3 space-y-1.5 text-xs">
              {data.ordersSummary.recent.map((o) => (
                <div key={o.id} className="flex justify-between border-b border-[var(--border-line)] py-1 last:border-b-0">
                  <span>{o.order_number} ({o.customer_name_snapshot})</span>
                  <Badge variant={statusToBadgeVariant(o.order_status)}>{o.order_status}</Badge>
                </div>
              ))}
            </div>
            <Link to="/staff/orders" className="mt-3 inline-block text-xs font-semibold uppercase tracking-[0.12em] underline">
              Manage Orders →
            </Link>
          </div>
        )}

        {data?.inventorySummary && (
          <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between">
              <p className="editorial-label text-[var(--text-muted)]">Inventory & Expiry Health</p>
              <Package className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
            <p className="mt-2 text-lg font-bold">
              {data.inventorySummary.lowStockCount} Low · {data.inventorySummary.outStockCount} Out ·{" "}
              {data.inventorySummary.expiringCount} Expiring
            </p>
            <div className="mt-3 space-y-1.5 text-xs">
              {data.inventorySummary.alerts.map((al) => (
                <div key={al.id} className="flex justify-between border-b border-[var(--border-line)] py-1 last:border-b-0">
                  <span className="truncate">{al.product_variants?.products?.name || al.product_variants?.sku}</span>
                  <Badge variant={al.current_stock <= 0 ? "error" : "warning"}>
                    {al.current_stock} left
                  </Badge>
                </div>
              ))}
            </div>
            <Link to="/staff/inventory" className="mt-3 inline-block text-xs font-semibold uppercase tracking-[0.12em] underline">
              Open Inventory →
            </Link>
          </div>
        )}

        {data?.deliverySummary && (
          <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between">
              <p className="editorial-label text-[var(--text-muted)]">Delivery & Dispatch</p>
              <Truck className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
            <p className="mt-2 text-lg font-bold">
              {data.deliverySummary.pendingDispatch} To Dispatch · {data.deliverySummary.outForDelivery} OFD ·{" "}
              {data.deliverySummary.exceptions} Exceptions
            </p>
            <div className="mt-3 space-y-1.5 text-xs">
              {data.deliverySummary.recent.map((sh) => (
                <div key={sh.id} className="flex justify-between border-b border-[var(--border-line)] py-1 last:border-b-0">
                  <span>{sh.orders?.order_number || sh.courier_provider}</span>
                  <Badge variant={statusToBadgeVariant(sh.shipment_status)}>
                    {sh.shipment_status.replace(/_/g, " ")}
                  </Badge>
                </div>
              ))}
            </div>
            <Link to="/staff/deliveries" className="mt-3 inline-block text-xs font-semibold uppercase tracking-[0.12em] underline">
              Manage Shipments →
            </Link>
          </div>
        )}

        {data?.financeSummary && (
          <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
            <p className="editorial-label text-[var(--text-muted)]">Permitted Finance (Read-Only)</p>
            <p className="mt-2 text-2xl font-bold">{formatInr(data.financeSummary.validRevenueInr)}</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Across {data.financeSummary.validOrdersCount} valid orders · {data.financeSummary.invoicesCount} invoices
            </p>
            <Link to="/staff/finance" className="mt-3 inline-block text-xs font-semibold uppercase tracking-[0.12em] underline">
              Open Finance & Reports →
            </Link>
          </div>
        )}

        {data?.supportSummary && (
          <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between">
              <p className="editorial-label text-[var(--text-muted)]">Support Workload</p>
              <AlertTriangle className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
            <p className="mt-2 text-2xl font-bold">{data.supportSummary.openCount} Open Tickets</p>
            <Link to="/staff/customers" className="mt-3 inline-block text-xs font-semibold uppercase tracking-[0.12em] underline">
              Respond to Customers →
            </Link>
          </div>
        )}
      </div>

      {/* Recent Tasks + Notifications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="editorial-label flex items-center gap-2">
              <CheckSquare className="h-4 w-4" /> My Assigned Tasks
            </h3>
            <Link to="/staff/tasks" className="text-xs underline">
              View All
            </Link>
          </div>
          {(data?.tasks?.recent || []).length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No tasks assigned right now.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {data.tasks.recent.map((t) => (
                <div key={t.id} className="flex items-center justify-between border border-[var(--border-line)] p-3">
                  <div>
                    <p className="font-semibold">
                      {t.task_code} · {t.title}
                    </p>
                    <p className="text-[var(--text-muted)]">Due: {formatDateTime(t.due_at)}</p>
                  </div>
                  <Badge variant={statusToBadgeVariant(t.status)}>{t.status.replace(/_/g, " ")}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="editorial-label flex items-center gap-2">
              <Bell className="h-4 w-4" /> Recent Staff Notifications
            </h3>
            <Link to="/staff/notifications" className="text-xs underline">
              View All
            </Link>
          </div>
          {(data?.notifications || []).length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No notifications yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {data.notifications.slice(0, 5).map((n) => (
                <div key={n.id} className="border border-[var(--border-line)] p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{n.title}</p>
                    <Badge variant={n.is_read ? "muted" : "warning"}>
                      {n.is_read ? "Read" : "New"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[var(--text-muted)]">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
