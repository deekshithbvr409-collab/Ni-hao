import { useCallback, useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utilities/format";
import { CONFIGURABLE_COURIERS, SHIPMENT_STATUSES, listShipments } from "@/services/deliveryService";
import { logStaffEvent } from "@/services/staffAuthService";

export function StaffDeliveriesPage() {
  const { user, canStaff } = useAuth();
  const canUpdateStatus = canStaff("delivery.update_status");
  const canEditTracking = canStaff("delivery.tracking");
  const canViewAddresses = canStaff("delivery.view_addresses");

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState({
    courier_provider: "Delhivery",
    tracking_number: "",
    tracking_url: "",
    shipment_status: "pending_assignment",
    event_location: "",
    event_note: "",
    notes: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listShipments({ search, status: statusFilter, page: 1, pageSize: 50 });
      setItems(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openEdit = (sh) => {
    setEditTarget(sh);
    setForm({
      courier_provider: sh.courier_provider || "Delhivery",
      tracking_number: sh.tracking_number || "",
      tracking_url: sh.tracking_url || "",
      shipment_status: sh.shipment_status,
      event_location: "",
      event_note: "",
      notes: sh.notes || "",
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    setError(null);
    try {
      const client = getSupabaseClient();
      const patch = {};
      if (canEditTracking) {
        patch.courier_provider = form.courier_provider;
        patch.tracking_number = form.tracking_number.trim() || null;
        patch.tracking_url = form.tracking_url.trim() || null;
      }
      if (canUpdateStatus) {
        patch.shipment_status = form.shipment_status;
        if (form.shipment_status === "in_transit" || form.shipment_status === "out_for_delivery") {
          patch.dispatched_at = new Date().toISOString();
        }
        if (form.shipment_status === "delivered") {
          patch.delivered_at = new Date().toISOString();
        }
      }
      patch.notes = form.notes.trim() || null;

      const { error: updErr } = await client.from("shipments").update(patch).eq("id", editTarget.id);
      if (updErr) throw new Error(updErr.message);

      await client.from("shipment_events").insert({
        shipment_id: editTarget.id,
        status: canUpdateStatus ? form.shipment_status : editTarget.shipment_status,
        location: form.event_location.trim() || null,
        note: form.event_note.trim() || `Updated by staff`,
        recorded_by: user?.id || null,
      });

      await logStaffEvent({
        action: "shipment.updated",
        module: "delivery",
        targetType: "shipment",
        targetId: editTarget.id,
        previousValue: { status: editTarget.shipment_status },
        newValue: { status: patch.shipment_status || editTarget.shipment_status, tracking_number: patch.tracking_number },
      }).catch(() => {});

      setFeedback("Shipment tracking and delivery milestone updated.");
      setEditTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs">
        <strong>Third-Party Courier Delivery:</strong> Tracking numbers and dispatch exceptions are stored internally while carrier selection remains configurable.
      </div>

      <div className="flex flex-wrap gap-3">
        <TextInput placeholder="Search order #, courier, AWB..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-64" />
        <SelectInput value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48">
          <option value="">All Shipment Statuses</option>
          {SHIPMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </SelectInput>
      </div>

      {error && <StatePanel kind="error" title="Delivery Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      <DataTable
        loading={loading}
        emptyTitle="No shipments found"
        emptyDescription="Shipments appear once assigned by operations."
        rows={items}
        columns={[
          {
            key: "order",
            header: "Order #",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.orders?.order_number || r.order_id}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {canViewAddresses
                    ? `${r.orders?.customer_name_snapshot} · ${r.delivery_address_snapshot?.city || "—"}`
                    : "Address restricted"}
                </p>
              </div>
            ),
          },
          {
            key: "courier",
            header: "Courier & AWB",
            render: (r) => (
              <div className="text-xs">
                <p className="font-semibold">{r.courier_provider || "Unassigned"}</p>
                <p className="font-mono text-[var(--text-muted)]">{r.tracking_number || "Pending"}</p>
              </div>
            ),
          },
          {
            key: "status",
            header: "Shipment Status",
            render: (r) => <Badge variant={statusToBadgeVariant(r.shipment_status)}>{r.shipment_status.replace(/_/g, " ")}</Badge>,
          },
          {
            key: "updated",
            header: "Updated",
            render: (r) => formatDateTime(r.updated_at),
          },
          ...(canUpdateStatus || canEditTracking
            ? [
                {
                  key: "actions",
                  header: "Action",
                  render: (r) => (
                    <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
                      Update Dispatch
                    </Button>
                  ),
                },
              ]
            : []),
        ]}
      />

      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title={`Update Shipment — ${editTarget?.orders?.order_number || ""}`}>
        {editTarget && (
          <form onSubmit={handleSave} className="space-y-4">
            {canViewAddresses && (
              <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 text-xs">
                <strong>Delivery Destination:</strong>{" "}
                {editTarget.delivery_address_snapshot?.address_line_1 || ""},{" "}
                {editTarget.delivery_address_snapshot?.city || ""},{" "}
                {editTarget.delivery_address_snapshot?.state || ""} —{" "}
                {editTarget.delivery_address_snapshot?.pincode || ""}
              </div>
            )}
            {canEditTracking && (
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectInput
                  label="Courier Provider"
                  value={form.courier_provider}
                  onChange={(e) => setForm((p) => ({ ...p, courier_provider: e.target.value }))}
                >
                  {CONFIGURABLE_COURIERS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </SelectInput>
                <TextInput
                  label="Tracking / AWB Number"
                  value={form.tracking_number}
                  onChange={(e) => setForm((p) => ({ ...p, tracking_number: e.target.value }))}
                />
              </div>
            )}
            {canUpdateStatus && (
              <SelectInput
                label="Shipment Status"
                value={form.shipment_status}
                onChange={(e) => setForm((p) => ({ ...p, shipment_status: e.target.value }))}
              >
                {SHIPMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </SelectInput>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Location / Hub" value={form.event_location} onChange={(e) => setForm((p) => ({ ...p, event_location: e.target.value }))} />
              <TextInput label="Delivery / Exception Note" value={form.event_note} onChange={(e) => setForm((p) => ({ ...p, event_note: e.target.value }))} />
            </div>
            <TextArea label="Internal Notes" rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                <Truck className="h-4 w-4" />
                Save Update
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
