import { useCallback, useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { Pagination } from "@/components/common/Pagination";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { getAllowedOrderTransitionsForStaff } from "@/lib/rbac/staffPermissions";
import { formatDateTime, formatInr } from "@/lib/utilities/format";
import { getOrderDetail, listOrders, updateOrderStatus } from "@/services/orderService";

export function StaffOrdersPage() {
  const { staffPermissions, canStaff } = useAuth();
  const canViewFinance = canStaff("finance.view_summary") || canStaff("finance.view_records");
  const canViewAddress = canStaff("delivery.view_addresses") || canStaff("customers.view");

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [nextStatus, setNextStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listOrders({ search, status: statusFilter, page, pageSize });
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openDetail = async (orderId) => {
    setDetailLoading(true);
    setDetail({ id: orderId });
    setStatusNote("");
    setCancelReason("");
    setError(null);
    try {
      const full = await getOrderDetail(orderId);
      setDetail(full);
      const allowed = getAllowedOrderTransitionsForStaff(full.order_status, staffPermissions);
      setNextStatus(allowed[0] || "");
    } catch (err) {
      setError(err.message);
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!detail?.id || !nextStatus) return;
    if (nextStatus === "cancelled" && !cancelReason.trim()) {
      setError("Cancellation reason is required when cancelling an order.");
      return;
    }
    setUpdatingStatus(true);
    setError(null);
    try {
      await updateOrderStatus({
        orderId: detail.id,
        currentStatus: detail.order_status,
        newStatus: nextStatus,
        note: statusNote,
        cancellationReason: cancelReason,
      });
      setFeedback(`Order ${detail.order_number} transitioned to "${nextStatus}".`);
      await openDetail(detail.id);
      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const allowedTransitions = detail ? getAllowedOrderTransitionsForStaff(detail.order_status, staffPermissions) : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <TextInput
          placeholder="Search order #, customer..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-64"
        />
        <SelectInput
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-44"
        >
          <option value="">All Order Statuses</option>
          {["pending", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"].map(
            (s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ),
          )}
        </SelectInput>
      </div>

      {error && <StatePanel kind="error" title="Order Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      <DataTable
        loading={loading}
        emptyTitle="No orders found"
        emptyDescription="Orders appear as customer purchases are recorded."
        rows={items}
        columns={[
          {
            key: "order_number",
            header: "Order #",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.order_number}</p>
                <p className="text-xs text-[var(--text-muted)]">{formatDateTime(r.created_at)}</p>
              </div>
            ),
          },
          { key: "customer_name_snapshot", header: "Customer" },
          ...(canViewFinance
            ? [{ key: "total_amount_inr", header: "Total", render: (r) => formatInr(r.total_amount_inr) }]
            : []),
          ...(canStaff("finance.view_records")
            ? [
                {
                  key: "payment_status",
                  header: "Payment Status",
                  render: (r) => <Badge variant={statusToBadgeVariant(r.payment_status)}>{r.payment_status}</Badge>,
                },
              ]
            : []),
          {
            key: "order_status",
            header: "Fulfillment Status",
            render: (r) => (
              <Badge variant={statusToBadgeVariant(r.order_status)}>{r.order_status.replace(/_/g, " ")}</Badge>
            ),
          },
          {
            key: "actions",
            header: "Action",
            render: (r) => (
              <Button size="sm" variant="secondary" onClick={() => openDetail(r.id)}>
                <Eye className="h-3.5 w-3.5" />
                Inspect
              </Button>
            ),
          },
        ]}
      />

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail?.order_number ? `Order ${detail.order_number}` : "Order Details"}
        maxWidth="max-w-4xl"
      >
        {detailLoading ? (
          <StatePanel kind="loading" title="Loading order..." />
        ) : detail ? (
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-[var(--border-line)] p-4 text-xs">
                <p className="editorial-label text-[var(--text-muted)]">Fulfillment Info</p>
                <p className="mt-2 font-semibold">{detail.customer_name_snapshot}</p>
                {canViewAddress ? (
                  <>
                    <p className="text-[var(--text-muted)]">{detail.customer_phone_snapshot || "No phone"}</p>
                    <p className="mt-2">
                      <strong>Delivery Address:</strong>{" "}
                      {typeof detail.delivery_address_snapshot === "object"
                        ? `${detail.delivery_address_snapshot?.address_line_1 || ""}, ${detail.delivery_address_snapshot?.city || ""}, ${detail.delivery_address_snapshot?.state || ""} - ${detail.delivery_address_snapshot?.pincode || ""}`
                        : "—"}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-[var(--text-muted)]">
                    Address/contact hidden (missing `delivery.view_addresses` / `customers.view`).
                  </p>
                )}
              </div>

              <div className="border border-[var(--border-line)] p-4 text-xs">
                <p className="editorial-label text-[var(--text-muted)]">Order Workflow State</p>
                <p className="mt-2">
                  Current Status:{" "}
                  <Badge variant={statusToBadgeVariant(detail.order_status)}>
                    {detail.order_status.replace(/_/g, " ")}
                  </Badge>
                </p>
                {detail.shipment && (
                  <p className="mt-2">
                    <strong>Courier:</strong> {detail.shipment.courier_provider} (
                    {detail.shipment.tracking_number || "Pending AWB"})
                  </p>
                )}
                {canViewFinance && (
                  <p className="mt-2 font-bold">Order Total: {formatInr(detail.total_amount_inr)}</p>
                )}
              </div>
            </div>

            <DataTable
              rows={detail.order_items || []}
              columns={[
                { key: "product_name_snapshot", header: "Product" },
                { key: "sku_snapshot", header: "SKU" },
                { key: "variant_description_snapshot", header: "Variant" },
                { key: "quantity", header: "Qty" },
              ]}
            />

            <form
              onSubmit={handleStatusUpdate}
              className="space-y-3 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4"
            >
              <p className="editorial-label">Permitted Fulfillment Actions</p>
              {allowedTransitions.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  No permissible next transitions available for your role/permissions from "{detail.order_status}".
                </p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SelectInput
                      label="Next Permitted Status"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                    >
                      {allowedTransitions.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, " ")}
                        </option>
                      ))}
                    </SelectInput>
                    <TextInput
                      label="Operational Note"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Packed shelf-stable box #..."
                    />
                  </div>
                  {nextStatus === "cancelled" && (
                    <TextArea
                      label="Cancellation Reason *"
                      rows={2}
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                    />
                  )}
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" loading={updatingStatus}>
                      Execute Permitted Transition
                    </Button>
                  </div>
                </>
              )}
            </form>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
