import { useCallback, useEffect, useState } from "react";
import { Eye, FileText, Printer } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { Pagination } from "@/components/common/Pagination";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { formatDateTime, formatInr } from "@/lib/utilities/format";
import {
  generateInvoiceForOrder,
  printInvoiceDocument,
  printOrderSummary,
} from "@/services/invoiceService";
import {
  getAllowedNextOrderStatuses,
  getOrderDetail,
  listOrders,
  updateOrderStatus,
} from "@/services/orderService";
import { getWebsiteSettings } from "@/services/settingsService";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export function OrdersPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [settings, setSettings] = useState(null);
  const [nextStatus, setNextStatus] = useState("confirmed");
  const [statusNote, setStatusNote] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [generatingInvoice, setGeneratingInvoice] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listOrders({
        search,
        status: statusFilter,
        paymentStatus: paymentFilter,
        page,
        pageSize,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, paymentFilter, page]);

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
      const [full, siteSettings] = await Promise.all([
        getOrderDetail(orderId),
        settings ? Promise.resolve(settings) : getWebsiteSettings().catch(() => null),
      ]);
      setDetail(full);
      if (siteSettings) setSettings(siteSettings);
      const allowed = getAllowedNextOrderStatuses(full.order_status);
      setNextStatus(allowed[0] || full.order_status);
    } catch (err) {
      setError(err.message);
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!detail?.id) return;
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
      setFeedback(`Order ${detail.order_number} updated to "${nextStatus}".`);
      await openDetail(detail.id);
      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleGenerateOrPrintInvoice = async () => {
    if (!detail?.id) return;
    setGeneratingInvoice(true);
    setError(null);
    try {
      const inv = detail.invoice || (await generateInvoiceForOrder(detail.id));
      await openDetail(detail.id);
      printInvoiceDocument({ ...inv, orders: { order_number: detail.order_number } }, settings || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setGeneratingInvoice(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <TextInput
          placeholder="Search order #, customer, email..."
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
          className="w-40"
        >
          <option value="">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </SelectInput>
        <SelectInput
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setPage(1);
          }}
          className="w-44"
        >
          <option value="">All Payment Statuses</option>
          <option value="pending">pending</option>
          <option value="captured">captured</option>
          <option value="cod_pending">cod_pending</option>
          <option value="cod_collected">cod_collected</option>
          <option value="failed">failed</option>
          <option value="refunded">refunded</option>
        </SelectInput>
      </div>

      {error && (
        <div role="alert" className="border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
          {error}
        </div>
      )}
      {feedback && (
        <div role="status" className="border border-[var(--color-success)] p-3 text-xs text-[var(--color-success)]">
          {feedback}
        </div>
      )}

      <DataTable
        loading={loading}
        rows={items}
        emptyTitle="No orders recorded"
        emptyDescription="Orders placed through future checkout phases will appear here with full price, tax, and address snapshots."
        columns={[
          { key: "order_number", header: "Order #" },
          {
            key: "customer",
            header: "Customer",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.customer_name_snapshot}</p>
                <p className="text-xs text-[var(--text-muted)]">{r.customer_email_snapshot}</p>
              </div>
            ),
          },
          {
            key: "payment",
            header: "Payment",
            render: (r) => (
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase">{r.payment_method}</p>
                <Badge variant={statusToBadgeVariant(r.payment_status)}>{r.payment_status}</Badge>
              </div>
            ),
          },
          {
            key: "order_status",
            header: "Order Status",
            render: (r) => (
              <Badge variant={statusToBadgeVariant(r.order_status)}>{r.order_status}</Badge>
            ),
          },
          {
            key: "total_amount_inr",
            header: "Total",
            render: (r) => formatInr(r.total_amount_inr),
          },
          {
            key: "created_at",
            header: "Date",
            render: (r) => formatDateTime(r.created_at),
          },
          {
            key: "actions",
            header: "Details",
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
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.order_number ? `Order ${detail.order_number}` : "Order Details"}
        maxWidth="max-w-4xl"
      >
        {detailLoading ? (
          <StatePanel kind="loading" title="Loading order snapshots..." />
        ) : detail ? (
          <div className="space-y-6 text-sm">
            {/* Customer & Delivery Snapshots */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-[var(--border-line)] p-4">
                <p className="editorial-label text-[var(--text-muted)]">Customer Snapshot</p>
                <p className="mt-2 font-semibold">{detail.customer_name_snapshot}</p>
                <p className="text-xs text-[var(--text-muted)]">{detail.customer_email_snapshot}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {detail.customer_phone_snapshot || "No phone"}
                </p>
                <p className="mt-3 text-xs">
                  <strong>Delivery Address:</strong>{" "}
                  {typeof detail.delivery_address_snapshot === "object"
                    ? `${detail.delivery_address_snapshot?.address_line_1 || ""}, ${detail.delivery_address_snapshot?.city || ""}, ${detail.delivery_address_snapshot?.state || ""} - ${detail.delivery_address_snapshot?.pincode || ""}`
                    : "—"}
                </p>
              </div>

              <div className="border border-[var(--border-line)] p-4">
                <p className="editorial-label text-[var(--text-muted)]">Financial & Tax Snapshot</p>
                <div className="mt-2 space-y-1 text-xs">
                  <p className="flex justify-between">
                    <span>Subtotal:</span> <span>{formatInr(detail.subtotal_inr)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Discount:</span> <span>-{formatInr(detail.discount_amount_inr)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Shipping:</span> <span>{formatInr(detail.shipping_charge_inr)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Tax (CGST/SGST/IGST):</span>
                    <span>
                      {formatInr(detail.tax_amount_inr)} ({formatInr(detail.cgst_amount_inr)} /{" "}
                      {formatInr(detail.sgst_amount_inr)} / {formatInr(detail.igst_amount_inr)})
                    </span>
                  </p>
                  <p className="flex justify-between border-t border-[var(--border-line)] pt-1.5 text-sm font-bold">
                    <span>Total:</span> <span>{formatInr(detail.total_amount_inr)}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Order Items Snapshot */}
            <div>
              <p className="editorial-label mb-2 text-[var(--text-muted)]">
                Order Items (Preserved Purchase Snapshots)
              </p>
              <DataTable
                rows={detail.order_items || []}
                columns={[
                  { key: "product_name_snapshot", header: "Product" },
                  { key: "sku_snapshot", header: "SKU" },
                  { key: "variant_description_snapshot", header: "Variant" },
                  { key: "quantity", header: "Qty" },
                  {
                    key: "selling_price_inr_snapshot",
                    header: "Unit Price",
                    render: (r) => formatInr(r.selling_price_inr_snapshot),
                  },
                  {
                    key: "tax_amount_inr",
                    header: "Tax",
                    render: (r) => `${formatInr(r.tax_amount_inr)} (${r.tax_rate_percent_snapshot}%)`,
                  },
                  {
                    key: "line_total_inr",
                    header: "Line Total",
                    render: (r) => formatInr(r.line_total_inr),
                  },
                ]}
              />
            </div>

            {/* Document & Print Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4">
              <div className="text-xs">
                <p className="font-semibold">
                  Order Status:{" "}
                  <Badge variant={statusToBadgeVariant(detail.order_status)}>
                    {detail.order_status.replace(/_/g, " ")}
                  </Badge>
                </p>
                {detail.shipment && (
                  <p className="mt-1 text-[var(--text-muted)]">
                    Shipment: {detail.shipment.courier_provider} —{" "}
                    {detail.shipment.tracking_number || "Pending AWB"} (
                    {detail.shipment.shipment_status.replace(/_/g, " ")})
                  </p>
                )}
                {detail.invoice && (
                  <p className="mt-1 text-[var(--text-muted)]">
                    Invoice: {detail.invoice.invoice_number}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    try {
                      printOrderSummary(detail, settings || {});
                    } catch (err) {
                      setError(err.message);
                    }
                  }}
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Order Summary
                </Button>
                <Button
                  size="sm"
                  loading={generatingInvoice}
                  onClick={handleGenerateOrPrintInvoice}
                >
                  <FileText className="h-3.5 w-3.5" />
                  {detail.invoice ? "Print Invoice PDF" : "Generate & Print Invoice"}
                </Button>
              </div>
            </div>

            {/* Status Update Form */}
            {(() => {
              const allowedNext = getAllowedNextOrderStatuses(detail.order_status);
              return (
                <form
                  onSubmit={handleStatusUpdate}
                  className="space-y-3 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4"
                >
                  <p className="editorial-label">Update Order Status (Strict Workflow)</p>
                  {allowedNext.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      This order is in a terminal state (<strong>{detail.order_status}</strong>) and cannot transition further.
                    </p>
                  ) : (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <SelectInput
                          label="Next Status"
                          value={nextStatus}
                          onChange={(e) => setNextStatus(e.target.value)}
                        >
                          {allowedNext.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, " ")}
                            </option>
                          ))}
                        </SelectInput>
                        <TextInput
                          label="Internal Note"
                          value={statusNote}
                          onChange={(e) => setStatusNote(e.target.value)}
                          placeholder="Optional transition note"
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
                          Save Status Transition
                        </Button>
                      </div>
                    </>
                  )}
                </form>
              );
            })()}

            {/* Status Timeline */}
            <div>
              <p className="editorial-label mb-2 text-[var(--text-muted)]">Status History</p>
              {(detail.order_status_history || []).length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No status transitions logged yet.</p>
              ) : (
                <ul className="space-y-2">
                  {detail.order_status_history.map((h) => (
                    <li
                      key={h.id}
                      className="flex flex-wrap items-center justify-between gap-2 border border-[var(--border-line)] px-3 py-2 text-xs"
                    >
                      <span>
                        <strong>{h.previous_status || "initial"}</strong> →{" "}
                        <strong>{h.new_status}</strong> {h.note ? `· ${h.note}` : ""}
                      </span>
                      <span className="text-[var(--text-muted)]">{formatDateTime(h.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
