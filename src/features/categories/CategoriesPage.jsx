import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { STORAGE_BUCKETS, uploadImageToBucket } from "@/lib/supabase/storage";
import { slugify } from "@/lib/utilities/format";
import { validateCategoryInput } from "@/lib/validation/validators";
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from "@/services/categoryService";

const emptyForm = {
  name: "",
  slug: "",
  parent_id: "",
  description: "",
  image_url: "",
  image_storage_path: "",
  display_order: 0,
  status: "active",
};

export function CategoriesPage() {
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
      const data = await listCategories({ search, status: statusFilter });
      setItems(data);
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

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      parent_id: cat.parent_id || "",
      description: cat.description || "",
      image_url: cat.image_url || "",
      image_storage_path: cat.image_storage_path || "",
      display_order: cat.display_order || 0,
      status: cat.status,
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
      const uploaded = await uploadImageToBucket(STORAGE_BUCKETS.CATEGORIES, "categories", file);
      setForm((prev) => ({
        ...prev,
        image_url: uploaded.publicUrl,
        image_storage_path: uploaded.storagePath,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateCategoryInput(form, editing?.id || null);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateCategory(editing.id, form);
        setFeedback("Category updated successfully.");
      } else {
        await createCategory(form);
        setFeedback("Category created successfully.");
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
      await deleteCategory(deleteTarget.id);
      setFeedback(`Deleted category "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const categoryNameById = new Map(items.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <TextInput
            placeholder="Search categories..."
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
          Add Category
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
        emptyTitle="No categories configured"
        emptyDescription="Create main food categories (e.g., Food, Instant Food, Ramen & Noodles, Snacks) and subcategories."
        columns={[
          {
            key: "name",
            header: "Category",
            render: (r) => (
              <div className="flex items-center gap-3">
                {r.image_url && (
                  <img src={r.image_url} alt={r.name} className="h-9 w-9 object-cover border border-[var(--border-line)]" />
                )}
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">/{r.slug}</p>
                </div>
              </div>
            ),
          },
          {
            key: "parent_id",
            header: "Parent",
            render: (r) => (r.parent_id ? categoryNameById.get(r.parent_id) || "Parent" : "Main Category"),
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
        title={editing ? "Edit Category" : "Create Category"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Category Name *"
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
              label="Parent Category"
              value={form.parent_id}
              error={formErrors.parent_id}
              onChange={(e) => setForm((p) => ({ ...p, parent_id: e.target.value }))}
            >
              <option value="">None (Main Category)</option>
              {items
                .filter((c) => c.id !== editing?.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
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
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />

          <div className="space-y-2 border border-[var(--border-line)] p-4">
            <p className="editorial-label">Category Image (Supabase Storage)</p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleImageUpload}
              disabled={uploading}
              className="text-xs"
            />
            {uploading && <p className="text-xs text-[var(--text-muted)]">Uploading image...</p>}
            {form.image_url && (
              <img
                src={form.image_url}
                alt="Category preview"
                className="mt-2 h-24 w-24 border border-[var(--border-line)] object-cover"
              />
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Changes" : "Create Category"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Categories with linked products or subcategories are protected.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
