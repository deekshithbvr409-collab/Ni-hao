import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Plus, Truck } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { Pagination } from "@/components/common/Pagination";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatDate, formatDateTime, formatInr } from "@/lib/utilities/format";
import {
  CONFIGURABLE_COURIERS,
  SHIPMENT_STATUSES,
  listShipments,
  upsertShipment,
} from "@/services/deliveryService";
import { listOrders } from "@/services/orderService";

export function DeliveriesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [inspectShipment, setInspectShipment] = useState(null);
  const [form, setForm] = useState({
    orderId: "",
    courierProvider: "Delhivery",
    trackingNumber: "",
    trackingUrl: "",
    shipmentStatus: "pending_assignment",
    shippingChargeInr: "0",
    estimatedDeliveryDate: "",
    eventLocation: "",
    eventNote: "",
    notes: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [shipRes, ordRes] = await Promise.all([
        listShipments({ search, status: statusFilter, page, pageSize }),
        listOrders({ page: 1, pageSize: 50 }),
      ]);
      setItems(shipRes.items);
      setTotal(shipRes.total);
      setMigrationRequired(shipRes.migrationRequired);
      setOrders(ordRes.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAssignModal = (shipment = null) => {
    if (shipment) {
      setForm({
        orderId: shipment.order_id,
        courierProvider: shipment.courier_provider || "Delhivery",
        trackingNumber: shipment.tracking_number || "",
        trackingUrl: shipment.tracking_url || "",
        shipmentStatus: shipment.shipment_status,
        shippingChargeInr: String(shipment.shipping_charge_inr ?? 0),
        estimatedDeliveryDate: shipment.estimated_delivery_date || "",
        eventLocation: "",
        eventNote: "",
        notes: shipment.notes || "",
      });
    } else {
      setForm({
        orderId: "",
        courierProvider: "Delhivery",
        trackingNumber: "",
        trackingUrl: "",
        shipmentStatus: "pending_assignment",
        shippingChargeInr: "0",
        estimatedDeliveryDate: "",
        eventLocation: "",
        eventNote: "",
        notes: "",
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await upsertShipment(form, user?.id);
      setFeedback("Shipment assignment and tracking timeline saved.");
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const inTransitCount = items.filter(
    (s) => s.shipment_status === "in_transit" || s.shipment_status === "out_for_delivery",
  ).length;
  const deliveredCount = items.filter((s) => s.shipment_status === "delivered").length;

  return (
    <div className="space-y-6">
      <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs">
        <p className="font-bold uppercase tracking-[0.1em]">Configurable Delivery Partners</p>
        <p className="mt-1 text-[var(--text-muted)]">
          Courier providers, tracking numbers, and delivery milestones are managed locally as structured records.
          Live external carrier API webhooks remain ready for future integration.
        </p>
      </div>

      {migrationRequired && (
        <div className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
          <strong>Migration 007 required:</strong> Run{" "}
          <code>supabase/migrations/007_phase2_admin_modules.sql</code> in Supabase SQL Editor to enable{" "}
          <code>shipments</code> and <code>shipment_events</code>.
        </div>
      )}

      {error && <StatePanel kind="error" title="Delivery Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Total Shipments</p>
          <p className="mt-2 text-2xl font-bold">{total}</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Active In Transit / OFD</p>
          <p className="mt-2 text-2xl font-bold">{inTransitCount}</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Delivered</p>
          <p className="mt-2 text-2xl font-bold">{deliveredCount}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <TextInput
            placeholder="Search order #, courier, AWB..."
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
            <option value="">All Shipment Statuses</option>
            {SHIPMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </SelectInput>
        </div>

        {!migrationRequired && (
          <Button onClick={() => openAssignModal(null)}>
            <Plus className="h-4 w-4" />
            Assign / Create Shipment
          </Button>
        )}
      </div>

      <DataTable
        loading={loading}
        emptyTitle="No shipments recorded"
        emptyDescription="Assign a courier provider and tracking number to an order to monitor delivery milestones."
        rows={items}
        columns={[
          {
            key: "order",
            header: "Order & Destination",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.orders?.order_number || r.order_id}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {r.orders?.customer_name_snapshot} —{" "}
                  {r.delivery_address_snapshot?.city ||
                    r.orders?.delivery_address_snapshot?.city ||
                    "—"}
                </p>
              </div>
            ),
          },
          {
            key: "courier",
            header: "Courier & Tracking",
            render: (r) => (
              <div className="text-xs">
                <p className="font-semibold">{r.courier_provider}</p>
                <p className="font-mono text-[var(--text-muted)]">
                  {r.tracking_number || "Pending AWB"}
                </p>
                {r.tracking_url && (
                  <a
                    href={r.tracking_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    Track <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ),
          },
          {
            key: "status",
            header: "Shipment Status",
            render: (r) => (
              <Badge variant={statusToBadgeVariant(r.shipment_status)}>
                {r.shipment_status.replace(/_/g, " ")}
              </Badge>
            ),
          },
          {
            key: "fee",
            header: "Shipping Fee",
            render: (r) => formatInr(r.shipping_charge_inr),
          },
          {
            key: "eta",
            header: "ETA / Delivered",
            render: (r) => (
              <span className="text-xs text-[var(--text-muted)]">
                {r.delivered_at
                  ? `Delivered ${formatDate(r.delivered_at)}`
                  : r.estimated_delivery_date
                    ? `ETA ${formatDate(r.estimated_delivery_date)}`
                    : "—"}
              </span>
            ),
          },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setInspectShipment(r)}>
                  Timeline
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openAssignModal(r)}>
                  Update
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Assign or Update Delivery Shipment"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <SelectInput
            label="Order *"
            required
            value={form.orderId}
            onChange={(e) => {
              const selected = orders.find((o) => o.id === e.target.value);
              setForm((p) => ({
                ...p,
                orderId: e.target.value,
                shippingChargeInr: selected
                  ? String(selected.shipping_charge_inr ?? 0)
                  : p.shippingChargeInr,
              }));
            }}
          >
            <option value="">Choose order...</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.order_number} — {o.customer_name_snapshot} ({o.order_status})
              </option>
            ))}
          </SelectInput>

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Courier Provider *"
              value={
                CONFIGURABLE_COURIERS.includes(form.courierProvider)
                  ? form.courierProvider
                  : "Custom Provider"
              }
              onChange={(e) => setForm((p) => ({ ...p, courierProvider: e.target.value }))}
            >
              {CONFIGURABLE_COURIERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              label="Shipment Status *"
              value={form.shipmentStatus}
              onChange={(e) => setForm((p) => ({ ...p, shipmentStatus: e.target.value }))}
            >
              {SHIPMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, " ")}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Tracking / AWB Number"
              value={form.trackingNumber}
              onChange={(e) => setForm((p) => ({ ...p, trackingNumber: e.target.value }))}
              placeholder="AWB123456789"
            />
            <TextInput
              label="Tracking URL"
              value={form.trackingUrl}
              onChange={(e) => setForm((p) => ({ ...p, trackingUrl: e.target.value }))}
              placeholder="https://..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Shipping Charge (INR)"
              type="number"
              step="0.01"
              value={form.shippingChargeInr}
              onChange={(e) => setForm((p) => ({ ...p, shippingChargeInr: e.target.value }))}
            />
            <TextInput
              label="Estimated Delivery Date"
              type="date"
              value={form.estimatedDeliveryDate}
              onChange={(e) =>
                setForm((p) => ({ ...p, estimatedDeliveryDate: e.target.value }))
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Timeline Hub / Location"
              value={form.eventLocation}
              onChange={(e) => setForm((p) => ({ ...p, eventLocation: e.target.value }))}
              placeholder="Bengaluru Sort Hub"
            />
            <TextInput
              label="Timeline Event Note"
              value={form.eventNote}
              onChange={(e) => setForm((p) => ({ ...p, eventNote: e.target.value }))}
              placeholder="Handed over to courier agent"
            />
          </div>

          <TextArea
            label="Internal Delivery Notes"
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              <Truck className="h-4 w-4" />
              Save Shipment
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!inspectShipment}
        onClose={() => setInspectShipment(null)}
        title={`Delivery Timeline — ${inspectShipment?.orders?.order_number || ""}`}
      >
        {inspectShipment && (
          <div className="space-y-4">
            <div className="border border-[var(--border-line)] p-4 text-xs">
              <p>
                <strong>Courier:</strong> {inspectShipment.courier_provider}
              </p>
              <p>
                <strong>Tracking:</strong> {inspectShipment.tracking_number || "Not assigned"}
              </p>
              <p>
                <strong>Current Status:</strong> {inspectShipment.shipment_status.replace(/_/g, " ")}
              </p>
            </div>
            <div className="space-y-2">
              <p className="editorial-label text-[var(--text-muted)]">Tracking History</p>
              {(inspectShipment.shipment_events || [])
                .slice()
                .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                .map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between border border-[var(--border-line)] p-3 text-xs"
                  >
                    <div>
                      <Badge variant={statusToBadgeVariant(ev.status)}>
                        {ev.status.replace(/_/g, " ")}
                      </Badge>
                      {ev.location && <p className="mt-1 font-medium">{ev.location}</p>}
                      {ev.note && <p className="text-[var(--text-muted)]">{ev.note}</p>}
                    </div>
                    <span className="text-[var(--text-muted)]">
                      {formatDateTime(ev.created_at)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
