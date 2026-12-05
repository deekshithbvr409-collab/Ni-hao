import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { STORAGE_BUCKETS, uploadImageToBucket } from "@/lib/supabase/storage";
import { slugify } from "@/lib/utilities/format";
import { validateBrandInput } from "@/lib/validation/validators";
import { createBrand, deleteBrand, listBrands, updateBrand } from "@/services/brandService";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  logo_url: "",
  logo_storage_path: "",
  country_of_origin: "",
  website_url: "",
  status: "active",
};

export function BrandsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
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
      setItems(await listBrands({ search, status: statusFilter }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (brand) => {
    setEditing(brand);
    setForm({
      name: brand.name,
      slug: brand.slug,
      description: brand.description || "",
      logo_url: brand.logo_url || "",
      logo_storage_path: brand.logo_storage_path || "",
      country_of_origin: brand.country_of_origin || "",
      website_url: brand.website_url || "",
      status: brand.status,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadImageToBucket(STORAGE_BUCKETS.BRANDS, "brands", file);
      setForm((p) => ({
        ...p,
        logo_url: uploaded.publicUrl,
        logo_storage_path: uploaded.storagePath,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateBrandInput(form);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateBrand(editing.id, form);
        setFeedback("Brand updated.");
      } else {
        await createBrand(form);
        setFeedback("Brand created.");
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
    setError(null);
    try {
      await deleteBrand(deleteTarget.id);
      setFeedback(`Brand "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <TextInput
            placeholder="Search brands or origin..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-60"
          />
          <SelectInput
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </SelectInput>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Brand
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
        emptyTitle="No brands added yet"
        emptyDescription="Add product brands and food manufacturers referenced by your catalogue."
        columns={[
          {
            key: "name",
            header: "Brand",
            render: (r) => (
              <div className="flex items-center gap-3">
                {r.logo_url && (
                  <img src={r.logo_url} alt={r.name} className="h-9 w-9 border border-[var(--border-line)] object-contain" />
                )}
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">/{r.slug}</p>
                </div>
              </div>
            ),
          },
          { key: "country_of_origin", header: "Origin" },
          {
            key: "status",
            header: "Status",
            render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status}</Badge>,
          },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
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
        title={editing ? "Edit Brand" : "Create Brand"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Brand Name *"
              value={form.name}
              error={formErrors.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((p) => ({ ...p, name, slug: editing ? p.slug : slugify(name) }));
              }}
            />
            <TextInput
              label="Slug *"
              value={form.slug}
              error={formErrors.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="Country of Origin"
              value={form.country_of_origin}
              onChange={(e) => setForm((p) => ({ ...p, country_of_origin: e.target.value }))}
            />
            <TextInput
              label="Website URL"
              value={form.website_url}
              error={formErrors.website_url}
              placeholder="https://..."
              onChange={(e) => setForm((p) => ({ ...p, website_url: e.target.value }))}
            />
            <SelectInput
              label="Status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="archived">Archived</option>
            </SelectInput>
          </div>

          <TextArea
            label="Description"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />

          <div className="space-y-2 border border-[var(--border-line)] p-4">
            <p className="editorial-label">Brand Logo (Supabase Storage)</p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleLogoUpload}
              disabled={uploading}
              className="text-xs"
            />
            {uploading && <p className="text-xs text-[var(--text-muted)]">Uploading logo...</p>}
            {form.logo_url && (
              <img
                src={form.logo_url}
                alt="Brand logo preview"
                className="mt-2 h-20 w-20 border border-[var(--border-line)] object-contain"
              />
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Brand" : "Create Brand"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Brand"
        message={`Delete "${deleteTarget?.name}"? Brands linked to products cannot be deleted.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
