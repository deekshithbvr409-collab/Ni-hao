import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { CheckboxInput, SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { STORAGE_BUCKETS, uploadImageToBucket } from "@/lib/supabase/storage";
import { slugify } from "@/lib/utilities/format";
import {
  createCollection,
  deleteCollection,
  listCollections,
  updateCollection,
} from "@/services/collectionService";
import { listProducts } from "@/services/productService";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  collection_type: "curated",
  image_url: "",
  image_storage_path: "",
  display_order: 0,
  is_featured: false,
  status: "active",
  product_ids: [],
};

export function CollectionsPage() {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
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
      const [cols, prodRes] = await Promise.all([
        listCollections({ search, status: statusFilter }),
        listProducts({ pageSize: 200 }),
      ]);
      setItems(cols);
      setProducts(prodRes.items || []);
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

  const openEdit = (col) => {
    setEditing(col);
    setForm({
      name: col.name,
      slug: col.slug,
      description: col.description || "",
      collection_type: col.collection_type || "curated",
      image_url: col.image_url || "",
      image_storage_path: col.image_storage_path || "",
      display_order: col.display_order || 0,
      is_featured: Boolean(col.is_featured),
      status: col.status,
      product_ids: (col.collection_products || []).map((cp) => cp.product_id),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const up = await uploadImageToBucket(STORAGE_BUCKETS.BANNERS, "collections", file);
      setForm((p) => ({
        ...p,
        image_url: up.publicUrl,
        image_storage_path: up.storagePath,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Collection name is required.";
    if (!form.slug.trim()) errs.slug = "Collection slug is required.";
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateCollection(editing.id, form);
        setFeedback(`Updated collection "${form.name}".`);
      } else {
        await createCollection(form);
        setFeedback(`Created collection "${form.name}".`);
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
      await deleteCollection(deleteTarget.id);
      setFeedback(`Deleted collection "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleProductId = (pid) => {
    setForm((p) => {
      const exists = p.product_ids.includes(pid);
      return {
        ...p,
        product_ids: exists
          ? p.product_ids.filter((id) => id !== pid)
          : [...p.product_ids, pid],
      };
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <TextInput
            placeholder="Search collections..."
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
          Add Collection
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
        emptyTitle="No collections configured"
        emptyDescription="Create or sync curated snack collections (e.g., Korean Ramen Collection, Under ₹99, Mystery Snack Boxes)."
        columns={[
          {
            key: "name",
            header: "Collection",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.name}</p>
                <p className="text-xs text-[var(--text-muted)]">/{r.slug}</p>
              </div>
            ),
          },
          { key: "collection_type", header: "Type" },
          {
            key: "products",
            header: "Products",
            render: (r) => `${r.collection_products?.length || 0} linked`,
          },
          { key: "display_order", header: "Order" },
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
        title={editing ? `Edit Collection — ${editing.name}` : "Create Special Collection"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Collection Name *"
              value={form.name}
              error={formErrors.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((p) => ({
                  ...p,
                  name,
                  slug: editing ? p.slug : slugify(name),
                }));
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
            <SelectInput
              label="Collection Type"
              value={form.collection_type}
              onChange={(e) => setForm((p) => ({ ...p, collection_type: e.target.value }))}
            >
              <option value="curated">Curated</option>
              <option value="country">Country</option>
              <option value="region">Region</option>
              <option value="theme">Theme</option>
              <option value="flavour">Flavour</option>
              <option value="texture">Texture</option>
              <option value="diet">Dietary / Healthy</option>
              <option value="price">Price Tier</option>
              <option value="merchandising">Merchandising</option>
              <option value="bundle">Mystery / Bundle</option>
            </SelectInput>
            <TextInput
              label="Display Order"
              type="number"
              value={form.display_order}
              onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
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
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />

          <div className="space-y-2 border border-[var(--border-line)] p-3">
            <p className="editorial-label">Cover Image (Optional)</p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleImageUpload}
              disabled={uploading}
              className="text-xs"
            />
            {form.image_url && (
              <img src={form.image_url} alt={form.name} className="h-20 w-40 object-cover border border-[var(--border-line)]" />
            )}
          </div>

          <div className="max-h-48 overflow-y-auto border border-[var(--border-line)] p-3">
            <p className="editorial-label mb-2">
              Assign Products ({form.product_ids.length} selected)
            </p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {products.map((prod) => (
                <label key={prod.id} className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.product_ids.includes(prod.id)}
                    onChange={() => toggleProductId(prod.id)}
                  />
                  <span className="truncate">
                    {prod.name} ({prod.sku})
                  </span>
                </label>
              ))}
            </div>
          </div>

          <CheckboxInput
            label="Featured on Homepage"
            checked={form.is_featured}
            onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
          />

          <div className="flex justify-end gap-3 border-t border-[var(--border-line)] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Collection" : "Create Collection"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Collection"
        message={`Delete collection "${deleteTarget?.name}"? Products themselves remain intact.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
