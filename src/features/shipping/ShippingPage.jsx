import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { CheckboxInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { formatInr } from "@/lib/utilities/format";
import { validateShippingZoneInput } from "@/lib/validation/validators";
import {
  createShippingZone,
  deleteShippingZone,
  listShippingZones,
  updateShippingZone,
} from "@/services/shippingService";

const emptyForm = {
  zone_name: "",
  description: "",
  states_csv: "",
  pincodes_csv: "",
  shipping_charge_inr: 0,
  free_shipping_threshold_inr: "",
  estimated_delivery_text: "",
  display_order: 0,
  is_active: true,
};

export function ShippingPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listShippingZones());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (z) => {
    setEditing(z);
    setForm({
      zone_name: z.zone_name,
      description: z.description || "",
      states_csv: (z.states || []).join(", "),
      pincodes_csv: (z.pincode_prefixes || []).join(", "),
      shipping_charge_inr: z.shipping_charge_inr,
      free_shipping_threshold_inr: z.free_shipping_threshold_inr ?? "",
      estimated_delivery_text: z.estimated_delivery_text || "",
      display_order: z.display_order || 0,
      is_active: Boolean(z.is_active),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateShippingZoneInput(form);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      ...form,
      states: form.states_csv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      pincode_prefixes: form.pincodes_csv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateShippingZone(editing.id, payload);
        setFeedback("Shipping zone updated.");
      } else {
        await createShippingZone(payload);
        setFeedback("Shipping zone created.");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteShippingZone(deleteTarget.id);
      setFeedback(`Deleted shipping zone "${deleteTarget.zone_name}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[var(--text-muted)]">
          Configure shipping zones, state/pincode coverage, rates, and free-shipping thresholds.
          Third-party courier API integration is deferred until provider selection.
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Shipping Zone
        </Button>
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
        emptyTitle="No shipping zones configured"
        emptyDescription="Add Indian states, pincode prefixes, charges, and estimated delivery windows."
        columns={[
          { key: "zone_name", header: "Zone Name" },
          {
            key: "states",
            header: "States / Pincodes",
            render: (r) => (
              <div className="text-xs">
                <p>{(r.states || []).join(", ") || "All States"}</p>
                {r.pincode_prefixes?.length > 0 && (
                  <p className="text-[var(--text-muted)]">
                    Pincodes: {r.pincode_prefixes.join(", ")}
                  </p>
                )}
              </div>
            ),
          },
          {
            key: "shipping_charge_inr",
            header: "Charge",
            render: (r) => formatInr(r.shipping_charge_inr),
          },
          {
            key: "free_shipping_threshold_inr",
            header: "Free Over",
            render: (r) =>
              r.free_shipping_threshold_inr != null
                ? formatInr(r.free_shipping_threshold_inr)
                : "—",
          },
          { key: "estimated_delivery_text", header: "ETA" },
          {
            key: "is_active",
            header: "Status",
            render: (r) => (
              <Badge variant={r.is_active ? "success" : "muted"}>
                {r.is_active ? "Active" : "Inactive"}
              </Badge>
            ),
          },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(r)}>
                  <Trash2 className="h-3.5 w-3.5 text-[var(--color-error)]" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Shipping Zone" : "Create Shipping Zone"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Zone Name *"
              placeholder="e.g. South India Metro"
              value={form.zone_name}
              error={formErrors.zone_name}
              onChange={(e) => setForm((p) => ({ ...p, zone_name: e.target.value }))}
            />
            <TextInput
              label="Estimated Delivery"
              placeholder="e.g. 2-4 business days"
              value={form.estimated_delivery_text}
              onChange={(e) => setForm((p) => ({ ...p, estimated_delivery_text: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="Shipping Charge (INR) *"
              type="number"
              step="0.01"
              value={form.shipping_charge_inr}
              error={formErrors.shipping_charge_inr}
              onChange={(e) => setForm((p) => ({ ...p, shipping_charge_inr: e.target.value }))}
            />
            <TextInput
              label="Free Shipping Above (INR)"
              type="number"
              step="0.01"
              value={form.free_shipping_threshold_inr}
              error={formErrors.free_shipping_threshold_inr}
              onChange={(e) =>
                setForm((p) => ({ ...p, free_shipping_threshold_inr: e.target.value }))
              }
            />
            <TextInput
              label="Display Order"
              type="number"
              value={form.display_order}
              onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
            />
          </div>

          <TextInput
            label="States (Comma-separated)"
            placeholder="Tamil Nadu, Karnataka, Kerala"
            value={form.states_csv}
            onChange={(e) => setForm((p) => ({ ...p, states_csv: e.target.value }))}
          />
          <TextInput
            label="Pincode Prefixes (Comma-separated, Optional)"
            placeholder="600, 560, 682"
            value={form.pincodes_csv}
            onChange={(e) => setForm((p) => ({ ...p, pincodes_csv: e.target.value }))}
          />
          <TextArea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
          <CheckboxInput
            label="Active"
            checked={form.is_active}
            onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Zone" : "Create Zone"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Shipping Zone"
        message={`Delete shipping zone "${deleteTarget?.zone_name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
