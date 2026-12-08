import { useCallback, useEffect, useState } from "react";
import { Download, RotateCcw, Wallet } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { Pagination } from "@/components/common/Pagination";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { exportRowsToCsv, formatDateTime, formatInr } from "@/lib/utilities/format";
import { listOrders } from "@/services/orderService";
import {
  createRefundRecord,
  getPaymentMetrics,
  listPayments,
  listRefunds,
  triggerRazorpayRefund,
  updatePaymentRecordStatus,
  updateRefundStatus,
} from "@/services/paymentService";

const PAYMENT_STATUSES = [
  "pending",
  "authorized",
  "captured",
  "failed",
  "refunded",
  "partially_refunded",
  "cod_pending",
  "cod_collected",
];

const PAYMENT_METHODS = ["razorpay_upi", "razorpay_card", "razorpay_netbanking", "cod"];
const REFUND_STATUSES = ["requested", "approved", "processed", "rejected"];

export function PaymentsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("payments");
  const [items, setItems] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [metrics, setMetrics] = useState({
    collectedInr: 0,
    pendingInr: 0,
    failedCount: 0,
    codPendingCount: 0,
    refundedInr: 0,
    totalCount: 0,
  });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reconciliationFilter, setReconciliationFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [rzpRefundTarget, setRzpRefundTarget] = useState(null);
  const [rzpRefundForm, setRzpRefundForm] = useState({ amountInr: "", reason: "" });

  const [editingPayment, setEditingPayment] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    paymentStatus: "captured",
    gatewayPaymentId: "",
    note: "",
  });

  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [refundForm, setRefundForm] = useState({
    orderId: "",
    paymentRecordId: "",
    refundAmountInr: "",
    reason: "",
    gatewayRefundId: "",
    refundStatus: "requested",
  });

  const [editingRefund, setEditingRefund] = useState(null);
  const [refundUpdateForm, setRefundUpdateForm] = useState({
    refundStatus: "processed",
    gatewayRefundId: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [payRes, metRes, refRes, ordRes] = await Promise.all([
        listPayments({
          search,
          status: statusFilter,
          method: methodFilter,
          fromDate,
          toDate,
          reconciliationStatus: reconciliationFilter,
          page,
          pageSize,
        }),
        getPaymentMetrics(),
        listRefunds(),
        listOrders({ page: 1, pageSize: 50 }),
      ]);
      setItems(payRes.items);
      setTotal(payRes.total);
      setMetrics(metRes);
      setRefunds(refRes.items);
      setMigrationRequired(refRes.migrationRequired || metRes.refundTableMissing);
      setOrders(ordRes.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, methodFilter, fromDate, toDate, reconciliationFilter, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openPaymentModal = (row) => {
    setEditingPayment(row);
    setPaymentForm({
      paymentStatus: row.payment_status,
      gatewayPaymentId: row.gateway_payment_id || "",
      note: row.gateway_payload?.admin_note || "",
    });
  };

  const handleSavePayment = async (e) => {
    e.preventDefault();
    if (!editingPayment) return;
    setSaving(true);
    setError(null);
    try {
      await updatePaymentRecordStatus({
        paymentId: editingPayment.id,
        orderId: editingPayment.order_id,
        paymentStatus: paymentForm.paymentStatus,
        gatewayPaymentId: paymentForm.gatewayPaymentId,
        note: paymentForm.note,
      });
      setFeedback(
        `Updated payment status for ${editingPayment.orders?.order_number || editingPayment.id}.`,
      );
      setEditingPayment(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRefund = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createRefundRecord(refundForm, user?.id);
      setFeedback("Refund record created.");
      setRefundModalOpen(false);
      setRefundForm({
        orderId: "",
        paymentRecordId: "",
        refundAmountInr: "",
        reason: "",
        gatewayRefundId: "",
        refundStatus: "requested",
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateRefund = async (e) => {
    e.preventDefault();
    if (!editingRefund) return;
    setSaving(true);
    setError(null);
    try {
      await updateRefundStatus(
        {
          refundId: editingRefund.id,
          orderId: editingRefund.order_id,
          paymentRecordId: editingRefund.payment_record_id,
          refundAmountInr: editingRefund.refund_amount_inr,
          orderTotalInr: editingRefund.orders?.total_amount_inr,
          refundStatus: refundUpdateForm.refundStatus,
          gatewayRefundId: refundUpdateForm.gatewayRefundId,
        },
        user?.id,
      );
      setFeedback("Refund status updated.");
      setEditingRefund(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRazorpayRefund = async (e) => {
    e.preventDefault();
    if (!rzpRefundTarget) return;
    setSaving(true);
    setError(null);
    try {
      const res = await triggerRazorpayRefund({
        orderId: rzpRefundTarget.order_id,
        paymentRecordId: rzpRefundTarget.id,
        amountInr: rzpRefundForm.amountInr,
        reason: rzpRefundForm.reason,
      });
      setFeedback(
        `Razorpay refund processed (${res?.razorpay_refund_id || "submitted"}) for ${rzpRefundTarget.orders?.order_number || rzpRefundTarget.order_id}.`,
      );
      setRzpRefundTarget(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    if (tab === "payments") {
      exportRowsToCsv(
        `nihao-payments-${new Date().toISOString().slice(0, 10)}.csv`,
        [
          "Order #",
          "Customer",
          "Method",
          "Status",
          "Amount (INR)",
          "Gateway",
          "Gateway Payment ID",
          "Recorded At",
        ],
        items.map((r) => [
          r.orders?.order_number || "",
          r.orders?.customer_name_snapshot || "",
          r.payment_method,
          r.payment_status,
          r.amount_inr,
          r.gateway_name,
          r.gateway_payment_id || "",
          r.recorded_at || r.created_at,
        ]),
      );
    } else {
      exportRowsToCsv(
        `nihao-refunds-${new Date().toISOString().slice(0, 10)}.csv`,
        ["Order #", "Customer", "Amount (INR)", "Status", "Reason", "Gateway Refund ID", "Processed At"],
        refunds.map((r) => [
          r.orders?.order_number || "",
          r.orders?.customer_name_snapshot || "",
          r.refund_amount_inr,
          r.refund_status,
          r.reason,
          r.gateway_refund_id || "",
          r.processed_at || r.created_at,
        ]),
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs">
        <p className="font-bold uppercase tracking-[0.1em]">
          Payment Reconciliation & Gateway Scope
        </p>
        <p className="mt-1 text-[var(--text-muted)]">
          Monitors Razorpay (UPI/Card/Netbanking) server-verified captures, idempotent webhooks, Cash on Delivery (COD) collection, and Admin-only gateway refunds.
        </p>
      </div>

      {migrationRequired && (
        <div className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
          <strong>Migration 007 required:</strong> Run{" "}
          <code>supabase/migrations/007_phase2_admin_modules.sql</code> in Supabase SQL Editor to enable{" "}
          <code>refund_records</code>.
        </div>
      )}

      {error && <StatePanel kind="error" title="Payment Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Collected Payments</p>
          <p className="mt-2 text-2xl font-bold">{formatInr(metrics.collectedInr)}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Captured + COD collected</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Pending / COD Due</p>
          <p className="mt-2 text-2xl font-bold">{formatInr(metrics.pendingInr)}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {metrics.codPendingCount} COD pending orders
          </p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Failed Transactions</p>
          <p className="mt-2 text-2xl font-bold">{metrics.failedCount}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Requires follow-up</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Processed Refunds</p>
          <p className="mt-2 text-2xl font-bold">{formatInr(metrics.refundedInr)}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Across {refunds.length} refund records
          </p>
        </div>
      </div>

      {/* Tabs + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={tab === "payments" ? "primary" : "secondary"}
            onClick={() => setTab("payments")}
          >
            <Wallet className="h-4 w-4" />
            Payment Records ({total})
          </Button>
          <Button
            size="sm"
            variant={tab === "refunds" ? "primary" : "secondary"}
            onClick={() => setTab("refunds")}
          >
            <RotateCcw className="h-4 w-4" />
            Refunds ({refunds.length})
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          {!migrationRequired && (
            <Button size="sm" onClick={() => setRefundModalOpen(true)}>
              Record Refund
            </Button>
          )}
        </div>
      </div>

      {tab === "payments" ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <TextInput
              placeholder="Search order #, customer, payment ID..."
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
              className="w-48"
            >
              <option value="">All Payment Statuses</option>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, " ")}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
                setPage(1);
              }}
              className="w-48"
            >
              <option value="">All Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m.replace(/_/g, " ")}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={reconciliationFilter}
              onChange={(e) => {
                setReconciliationFilter(e.target.value);
                setPage(1);
              }}
              className="w-44"
            >
              <option value="">All Reconciliation</option>
              <option value="reconciled">Reconciled</option>
              <option value="awaiting_payment">Awaiting Payment</option>
              <option value="cod_pending">COD Pending</option>
              <option value="authorized_pending_capture">Authorized</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </SelectInput>
            <TextInput
              type="date"
              aria-label="From Date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="w-40"
            />
            <TextInput
              type="date"
              aria-label="To Date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="w-40"
            />
          </div>

          <DataTable
            loading={loading}
            emptyTitle="No payment records found"
            emptyDescription="Payment transaction records appear once customer orders are placed."
            rows={items}
            columns={[
              {
                key: "order",
                header: "Order",
                render: (r) => (
                  <div>
                    <p className="font-semibold">{r.orders?.order_number || "—"}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {r.orders?.customer_name_snapshot || "—"}
                    </p>
                  </div>
                ),
              },
              {
                key: "method",
                header: "Method",
                render: (r) => (
                  <span className="text-xs uppercase tracking-wider">
                    {r.payment_method.replace(/_/g, " ")}
                  </span>
                ),
              },
              {
                key: "amount",
                header: "Amount",
                render: (r) => <span className="font-semibold">{formatInr(r.amount_inr)}</span>,
              },
              {
                key: "status",
                header: "Payment Status",
                render: (r) => (
                  <Badge variant={statusToBadgeVariant(r.payment_status)}>
                    {r.payment_status.replace(/_/g, " ")}
                  </Badge>
                ),
              },
              {
                key: "gateway",
                header: "Gateway / Reference",
                render: (r) => (
                  <div className="text-xs">
                    <p className="font-medium">
                      {r.gateway_name}{" "}
                      {r.orders?.reconciliation_status && (
                        <Badge
                          variant={
                            r.orders.reconciliation_status === "reconciled"
                              ? "success"
                              : r.orders.reconciliation_status === "failed" ||
                                  r.orders.reconciliation_status === "mismatch"
                                ? "error"
                                : "muted"
                          }
                        >
                          {r.orders.reconciliation_status}
                        </Badge>
                      )}
                    </p>
                    {r.gateway_payment_id && (
                      <p className="font-mono text-[var(--text-muted)]">
                        Pay: {r.gateway_payment_id}
                      </p>
                    )}
                    {r.gateway_order_id && (
                      <p className="font-mono text-[var(--text-muted)]">
                        Ord: {r.gateway_order_id}
                      </p>
                    )}
                    {!r.gateway_payment_id && !r.gateway_order_id && (
                      <p className="font-mono text-[var(--text-muted)]">—</p>
                    )}
                  </div>
                ),
              },
              {
                key: "date",
                header: "Recorded",
                render: (r) => (
                  <span className="text-xs text-[var(--text-muted)]">
                    {formatDateTime(r.recorded_at || r.created_at)}
                  </span>
                ),
              },
              {
                key: "actions",
                header: "Action",
                render: (r) => (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openPaymentModal(r)}>
                      Reconcile
                    </Button>
                    {r.gateway_payment_id && r.payment_status === "captured" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setRzpRefundTarget(r);
                          setRzpRefundForm({
                            amountInr: String(r.amount_inr || ""),
                            reason: "",
                          });
                        }}
                      >
                        Razorpay Refund
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
          <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
        </>
      ) : (
        <DataTable
          loading={loading}
          emptyTitle="No refunds recorded"
          emptyDescription="Use Record Refund when processing a return or order cancellation refund."
          rows={refunds}
          columns={[
            {
              key: "order",
              header: "Order",
              render: (r) => (
                <div>
                  <p className="font-semibold">{r.orders?.order_number || r.order_id}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {r.orders?.customer_name_snapshot || "—"}
                  </p>
                </div>
              ),
            },
            {
              key: "amount",
              header: "Refund Amount",
              render: (r) => <span className="font-semibold">{formatInr(r.refund_amount_inr)}</span>,
            },
            {
              key: "status",
              header: "Refund Status",
              render: (r) => (
                <Badge variant={statusToBadgeVariant(r.refund_status)}>{r.refund_status}</Badge>
              ),
            },
            {
              key: "reason",
              header: "Reason",
              render: (r) => <span className="text-xs">{r.reason}</span>,
            },
            {
              key: "ref",
              header: "Gateway Ref",
              render: (r) => (
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {r.gateway_refund_id || "—"}
                </span>
              ),
            },
            {
              key: "actions",
              header: "Action",
              render: (r) => (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditingRefund(r);
                    setRefundUpdateForm({
                      refundStatus: r.refund_status,
                      gatewayRefundId: r.gateway_refund_id || "",
                    });
                  }}
                >
                  Update
                </Button>
              ),
            },
          ]}
        />
      )}

      {/* Reconcile Payment Modal */}
      <Modal
        open={!!editingPayment}
        onClose={() => setEditingPayment(null)}
        title={`Reconcile Payment — ${editingPayment?.orders?.order_number || ""}`}
      >
        {editingPayment && (
          <form onSubmit={handleSavePayment} className="space-y-4">
            <SelectInput
              label="Payment Status *"
              value={paymentForm.paymentStatus}
              onChange={(e) => setPaymentForm((p) => ({ ...p, paymentStatus: e.target.value }))}
            >
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, " ")}
                </option>
              ))}
            </SelectInput>
            <TextInput
              label="Gateway Payment / UTR Reference"
              value={paymentForm.gatewayPaymentId}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, gatewayPaymentId: e.target.value }))
              }
              placeholder="e.g. pay_Px92... or COD cash receipt #"
            />
            <TextArea
              label="Admin Reconciliation Note"
              value={paymentForm.note}
              onChange={(e) => setPaymentForm((p) => ({ ...p, note: e.target.value }))}
              placeholder="COD collected by courier / bank reconciliation notes..."
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditingPayment(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save Payment Status
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create Refund Modal */}
      <Modal
        open={refundModalOpen}
        onClose={() => setRefundModalOpen(false)}
        title="Record Customer Refund"
      >
        <form onSubmit={handleCreateRefund} className="space-y-4">
          <SelectInput
            label="Select Order *"
            required
            value={refundForm.orderId}
            onChange={(e) => {
              const selected = orders.find((o) => o.id === e.target.value);
              setRefundForm((p) => ({
                ...p,
                orderId: e.target.value,
                refundAmountInr: selected ? String(selected.total_amount_inr) : p.refundAmountInr,
              }));
            }}
          >
            <option value="">Choose an order...</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.order_number} — {o.customer_name_snapshot} ({formatInr(o.total_amount_inr)})
              </option>
            ))}
          </SelectInput>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Refund Amount (INR) *"
              type="number"
              step="0.01"
              required
              value={refundForm.refundAmountInr}
              onChange={(e) => setRefundForm((p) => ({ ...p, refundAmountInr: e.target.value }))}
            />
            <SelectInput
              label="Refund Status *"
              value={refundForm.refundStatus}
              onChange={(e) => setRefundForm((p) => ({ ...p, refundStatus: e.target.value }))}
            >
              {REFUND_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectInput>
          </div>
          <TextInput
            label="Gateway Refund ID (Optional)"
            value={refundForm.gatewayRefundId}
            onChange={(e) => setRefundForm((p) => ({ ...p, gatewayRefundId: e.target.value }))}
            placeholder="rfnd_... or bank transfer reference"
          />
          <TextArea
            label="Refund / Return Reason *"
            required
            value={refundForm.reason}
            onChange={(e) => setRefundForm((p) => ({ ...p, reason: e.target.value }))}
            placeholder="Damaged packaging in transit / cancelled before dispatch..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setRefundModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Refund Record
            </Button>
          </div>
        </form>
      </Modal>

      {/* Update Refund Modal */}
      <Modal
        open={!!editingRefund}
        onClose={() => setEditingRefund(null)}
        title={`Update Refund — ${editingRefund?.orders?.order_number || ""}`}
      >
        {editingRefund && (
          <form onSubmit={handleUpdateRefund} className="space-y-4">
            <SelectInput
              label="Refund Status *"
              value={refundUpdateForm.refundStatus}
              onChange={(e) =>
                setRefundUpdateForm((p) => ({ ...p, refundStatus: e.target.value }))
              }
            >
              {REFUND_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectInput>
            <TextInput
              label="Gateway Refund ID"
              value={refundUpdateForm.gatewayRefundId}
              onChange={(e) =>
                setRefundUpdateForm((p) => ({ ...p, gatewayRefundId: e.target.value }))
              }
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditingRefund(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Update Refund
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Razorpay Live Refund Modal */}
      <Modal
        open={!!rzpRefundTarget}
        onClose={() => setRzpRefundTarget(null)}
        title={`Process Razorpay Refund — ${rzpRefundTarget?.orders?.order_number || ""}`}
      >
        {rzpRefundTarget && (
          <form onSubmit={handleRazorpayRefund} className="space-y-4">
            <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 text-xs">
              <p>
                <strong>Gateway Payment ID:</strong>{" "}
                <span className="font-mono">{rzpRefundTarget.gateway_payment_id}</span>
              </p>
              <p className="mt-1">
                <strong>Captured Amount:</strong> {formatInr(rzpRefundTarget.amount_inr)}
              </p>
            </div>
            <TextInput
              label="Refund Amount (INR) *"
              type="number"
              step="0.01"
              min="1"
              max={Number(rzpRefundTarget.amount_inr || 0)}
              required
              value={rzpRefundForm.amountInr}
              onChange={(e) => setRzpRefundForm((p) => ({ ...p, amountInr: e.target.value }))}
            />
            <TextArea
              label="Refund Reason *"
              required
              value={rzpRefundForm.reason}
              onChange={(e) => setRzpRefundForm((p) => ({ ...p, reason: e.target.value }))}
              placeholder="Customer return / cancelled before dispatch..."
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setRzpRefundTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Submit Razorpay Refund
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
