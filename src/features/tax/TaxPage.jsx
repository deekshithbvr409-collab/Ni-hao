import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { CheckboxInput, SelectInput, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { validateTaxRateInput } from "@/lib/validation/validators";
import { listCategories } from "@/services/categoryService";
import { getWebsiteSettings } from "@/services/settingsService";
import { createTaxRate, deleteTaxRate, listTaxRates, updateTaxRate } from "@/services/taxService";

const emptyForm = {
  name: "",
  tax_type: "gst",
  total_rate_percent: 0,
  cgst_percent: 0,
  sgst_percent: 0,
  igst_percent: 0,
  hsn_code: "",
  effective_from: "",
  effective_to: "",
  is_active: true,
  category_ids: [],
};

export function TaxPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState(null);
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
      const [rates, cats, ws] = await Promise.all([
        listTaxRates(),
        listCategories(),
        getWebsiteSettings(),
      ]);
      setItems(rates);
      setCategories(cats);
      setSettings(ws);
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

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      name: t.name,
      tax_type: t.tax_type,
      total_rate_percent: t.total_rate_percent,
      cgst_percent: t.cgst_percent,
      sgst_percent: t.sgst_percent,
      igst_percent: t.igst_percent,
      hsn_code: t.hsn_code || "",
      effective_from: t.effective_from || "",
      effective_to: t.effective_to || "",
      is_active: Boolean(t.is_active),
      category_ids: (t.tax_category_rules || []).map((r) => r.category_id),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateTaxRateInput(form);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateTaxRate(editing.id, form);
        setFeedback("Tax rule updated.");
      } else {
        await createTaxRate(form);
        setFeedback("Tax rule created.");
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
      await deleteTaxRate(deleteTarget.id);
      setFeedback(`Deleted tax rule "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleCategory = (cid) => {
    setForm((p) => ({
      ...p,
      category_ids: p.category_ids.includes(cid)
        ? p.category_ids.filter((x) => x !== cid)
        : [...p.category_ids, cid],
    }));
  };

  return (
    <div className="space-y-5">
      <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs">
        <p className="font-bold uppercase tracking-[0.1em]">
          GST Registration Status:{" "}
          {settings?.is_gst_registered ? (
            <span className="text-[var(--color-success)]">
              Registered ({settings.gstin || "GSTIN pending"})
            </span>
          ) : (
            <span>Not Registered / Unconfirmed (Configure in Website Settings)</span>
          )}
        </p>
        <p className="mt-1 text-[var(--text-muted)]">
          Seller Origin State: <strong>{settings?.business_state || "Not set"}</strong> · Pricing
          Mode:{" "}
          <strong>{settings?.is_gst_inclusive ? "GST-Inclusive" : "GST-Exclusive"}</strong>.
          Historical orders preserve tax snapshots at purchase time.
        </p>
      </div>

      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Tax Rule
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
        emptyTitle="No tax rules configured"
        emptyDescription="Add configurable GST / CGST+SGST / IGST or exempt rules and map them to categories or products."
        columns={[
          { key: "name", header: "Tax Name" },
          { key: "tax_type", header: "Type" },
          { key: "hsn_code", header: "HSN Code" },
          {
            key: "rates",
            header: "Total (CGST / SGST / IGST)",
            render: (r) =>
              `${r.total_rate_percent}% (${r.cgst_percent}% / ${r.sgst_percent}% / ${r.igst_percent}%)`,
          },
          {
            key: "categories",
            header: "Categories",
            render: (r) =>
              (r.tax_category_rules || []).map((c) => c.categories?.name).filter(Boolean).join(", ") ||
              "Product-level only",
          },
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
        title={editing ? "Edit Tax Rule" : "Create Tax Rule"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="Tax Name *"
              placeholder="e.g. Packaged Snacks GST 12%"
              value={form.name}
              error={formErrors.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <SelectInput
              label="Tax Type"
              value={form.tax_type}
              onChange={(e) => setForm((p) => ({ ...p, tax_type: e.target.value }))}
            >
              <option value="gst">GST (Combined)</option>
              <option value="cgst_sgst">CGST + SGST (Intra-state)</option>
              <option value="igst">IGST (Inter-state)</option>
              <option value="exempt">Exempt (0%)</option>
            </SelectInput>
            <TextInput
              label="HSN Code"
              value={form.hsn_code}
              onChange={(e) => setForm((p) => ({ ...p, hsn_code: e.target.value }))}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="editorial-label text-[var(--text-muted)]">GST Slab Presets:</span>
            {[0, 5, 12, 18, 28].map((slab) => (
              <Button
                key={slab}
                type="button"
                size="sm"
                variant={Number(form.total_rate_percent) === slab ? "primary" : "secondary"}
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    total_rate_percent: String(slab),
                    cgst_percent: (slab / 2).toFixed(2),
                    sgst_percent: (slab / 2).toFixed(2),
                    igst_percent: String(slab),
                    tax_type: slab === 0 ? "exempt" : "cgst_sgst",
                  }))
                }
              >
                {slab}%
              </Button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <TextInput
              label="Total % *"
              type="number"
              step="0.01"
              value={form.total_rate_percent}
              error={formErrors.total_rate_percent}
              onChange={(e) => {
                const total = Number(e.target.value);
                setForm((p) => ({
                  ...p,
                  total_rate_percent: e.target.value,
                  cgst_percent: Number.isFinite(total) ? (total / 2).toFixed(2) : 0,
                  sgst_percent: Number.isFinite(total) ? (total / 2).toFixed(2) : 0,
                  igst_percent: Number.isFinite(total) ? total : 0,
                }));
              }}
            />
            <TextInput
              label="CGST %"
              type="number"
              step="0.01"
              value={form.cgst_percent}
              error={formErrors.cgst_percent}
              onChange={(e) => setForm((p) => ({ ...p, cgst_percent: e.target.value }))}
            />
            <TextInput
              label="SGST %"
              type="number"
              step="0.01"
              value={form.sgst_percent}
              onChange={(e) => setForm((p) => ({ ...p, sgst_percent: e.target.value }))}
            />
            <TextInput
              label="IGST %"
              type="number"
              step="0.01"
              value={form.igst_percent}
              onChange={(e) => setForm((p) => ({ ...p, igst_percent: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Effective From"
              type="date"
              value={form.effective_from}
              onChange={(e) => setForm((p) => ({ ...p, effective_from: e.target.value }))}
            />
            <TextInput
              label="Effective To"
              type="date"
              value={form.effective_to}
              onChange={(e) => setForm((p) => ({ ...p, effective_to: e.target.value }))}
            />
          </div>

          <div className="max-h-36 overflow-y-auto border border-[var(--border-line)] p-3">
            <p className="editorial-label mb-2">Associate Categories (Optional)</p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {categories.map((cat) => (
                <label key={cat.id} className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.category_ids.includes(cat.id)}
                    onChange={() => toggleCategory(cat.id)}
                  />
                  <span>{cat.name}</span>
                </label>
              ))}
            </div>
          </div>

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
              {editing ? "Save Rule" : "Create Rule"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Tax Rule"
        message={`Delete tax rule "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
