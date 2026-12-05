import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { CheckboxInput, SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { STORAGE_BUCKETS, uploadImageToBucket } from "@/lib/supabase/storage";
import { validateBannerInput } from "@/lib/validation/validators";
import {
  createBanner,
  deleteBanner,
  listBanners,
  updateBanner,
} from "@/services/bannerService";

const emptyForm = {
  title: "",
  subtitle: "",
  description: "",
  placement: "hero",
  cta_text: "",
  destination_path: "",
  desktop_image_url: "",
  desktop_storage_path: "",
  mobile_image_url: "",
  mobile_storage_path: "",
  display_order: 0,
  starts_at: "",
  ends_at: "",
  is_active: true,
};

export function BannersPage() {
  const [items, setItems] = useState([]);
  const [placementFilter, setPlacementFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listBanners({ placement: placementFilter }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [placementFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const toLocal = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) : "");

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      title: b.title,
      subtitle: b.subtitle || "",
      description: b.description || "",
      placement: b.placement,
      cta_text: b.cta_text || "",
      destination_path: b.destination_path || "",
      desktop_image_url: b.desktop_image_url,
      desktop_storage_path: b.desktop_storage_path || "",
      mobile_image_url: b.mobile_image_url || "",
      mobile_storage_path: b.mobile_storage_path || "",
      display_order: b.display_order || 0,
      starts_at: toLocal(b.starts_at),
      ends_at: toLocal(b.ends_at),
      is_active: Boolean(b.is_active),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleUpload = async (fieldPrefix, file) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const up = await uploadImageToBucket(STORAGE_BUCKETS.BANNERS, fieldPrefix, file);
      setForm((p) => ({
        ...p,
        [`${fieldPrefix}_image_url`]: up.publicUrl,
        [`${fieldPrefix}_storage_path`]: up.storagePath,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateBannerInput(form);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateBanner(editing.id, form);
        setFeedback("Banner updated.");
      } else {
        await createBanner(form);
        setFeedback("Banner created.");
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
      await deleteBanner(deleteTarget.id);
      setFeedback(`Deleted banner "${deleteTarget.title}".`);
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
        <SelectInput
          value={placementFilter}
          onChange={(e) => setPlacementFilter(e.target.value)}
          className="w-52"
        >
          <option value="">All Placements</option>
          <option value="hero">Hero Campaign</option>
          <option value="secondary_campaign">Secondary Campaign</option>
          <option value="promotional_strip">Promotional Strip</option>
          <option value="category_highlight">Category Highlight</option>
        </SelectInput>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Banner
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
        emptyTitle="No banners configured"
        emptyDescription="Upload hero and campaign banners for the future storefront homepage."
        columns={[
          {
            key: "title",
            header: "Banner",
            render: (r) => (
              <div className="flex items-center gap-3">
                <img
                  src={r.desktop_image_url}
                  alt={r.title}
                  className="h-10 w-16 border border-[var(--border-line)] object-cover"
                />
                <div>
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{r.cta_text || "No CTA"}</p>
                </div>
              </div>
            ),
          },
          { key: "placement", header: "Placement" },
          { key: "display_order", header: "Order" },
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
        title={editing ? "Edit Banner" : "Create Banner"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Banner Title *"
              value={form.title}
              error={formErrors.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
            <TextInput
              label="Subtitle / Eyebrow"
              value={form.subtitle}
              onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <SelectInput
              label="Placement"
              value={form.placement}
              onChange={(e) => setForm((p) => ({ ...p, placement: e.target.value }))}
            >
              <option value="hero">Hero</option>
              <option value="secondary_campaign">Secondary Campaign</option>
              <option value="promotional_strip">Promotional Strip</option>
              <option value="category_highlight">Category Highlight</option>
            </SelectInput>
            <TextInput
              label="CTA Text"
              placeholder="Shop Now"
              value={form.cta_text}
              onChange={(e) => setForm((p) => ({ ...p, cta_text: e.target.value }))}
            />
            <TextInput
              label="Destination Path"
              placeholder="/categories/ramen"
              value={form.destination_path}
              onChange={(e) => setForm((p) => ({ ...p, destination_path: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 border border-[var(--border-line)] p-3">
              <p className="editorial-label">Desktop Image *</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => handleUpload("desktop", e.target.files?.[0])}
                disabled={uploading}
                className="text-xs"
              />
              {formErrors.desktop_image_url && (
                <p className="text-xs text-[var(--color-error)]">{formErrors.desktop_image_url}</p>
              )}
              {form.desktop_image_url && (
                <img src={form.desktop_image_url} alt="Desktop preview" className="h-20 w-full object-cover" />
              )}
            </div>
            <div className="space-y-2 border border-[var(--border-line)] p-3">
              <p className="editorial-label">Mobile Image (Optional)</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => handleUpload("mobile", e.target.files?.[0])}
                disabled={uploading}
                className="text-xs"
              />
              {form.mobile_image_url && (
                <img src={form.mobile_image_url} alt="Mobile preview" className="h-20 w-full object-cover" />
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="Display Order"
              type="number"
              value={form.display_order}
              onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
            />
            <TextInput
              label="Starts At (Optional)"
              type="datetime-local"
              value={form.starts_at}
              onChange={(e) => setForm((p) => ({ ...p, starts_at: e.target.value }))}
            />
            <TextInput
              label="Ends At (Optional)"
              type="datetime-local"
              value={form.ends_at}
              error={formErrors.ends_at}
              onChange={(e) => setForm((p) => ({ ...p, ends_at: e.target.value }))}
            />
          </div>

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
              {editing ? "Save Banner" : "Create Banner"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Banner"
        message={`Delete banner "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
