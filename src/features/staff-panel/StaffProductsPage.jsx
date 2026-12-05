import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Power, Trash2 } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { Pagination } from "@/components/common/Pagination";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import { formatInr, slugify } from "@/lib/utilities/format";
import { listCategories } from "@/services/categoryService";
import { listProducts } from "@/services/productService";
import { logStaffEvent } from "@/services/staffAuthService";

export function StaffProductsPage() {
  const { user, canStaff } = useAuth();
  const canCreate = canStaff("products.create");
  const canEdit = canStaff("products.edit");
  const canToggleAvail = canStaff("products.availability") || canEdit;
  const canDelete = canStaff("products.delete");

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    sku: "",
    category_id: "",
    short_description: "",
    mrp_inr: "0",
    selling_price_inr: "0",
    barcode: "",
    status: "draft",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodRes, cats] = await Promise.all([
        listProducts({ search, page, pageSize: 20 }),
        listCategories(),
      ]);
      setItems(prodRes.items);
      setTotal(prodRes.total);
      setCategories(cats.filter((c) => !c.parent_id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openModal = (p = null) => {
    if (p) {
      setEditing(p);
      setForm({
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        category_id: p.category_id || "",
        short_description: p.short_description || "",
        mrp_inr: String(p.mrp_inr ?? 0),
        selling_price_inr: String(p.selling_price_inr ?? 0),
        barcode: p.barcode || "",
        status: p.status,
      });
    } else {
      setEditing(null);
      setForm({
        name: "",
        slug: "",
        sku: "",
        category_id: categories[0]?.id || "",
        short_description: "",
        mrp_inr: "0",
        selling_price_inr: "0",
        barcode: "",
        status: "draft",
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const client = getSupabaseClient();
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name),
        sku: form.sku.trim().toUpperCase(),
        category_id: form.category_id,
        short_description: form.short_description.trim() || null,
        mrp_inr: Number(form.mrp_inr || 0),
        selling_price_inr: Number(form.selling_price_inr || 0),
        barcode: form.barcode.trim() || null,
        status: form.status,
        updated_by: user?.id || null,
      };
      if (editing) {
        const { error: err } = await client.from("products").update(payload).eq("id", editing.id);
        if (err) throw new Error(err.message);
        await logStaffEvent({
          action: "product.updated",
          module: "products",
          targetType: "product",
          targetId: editing.id,
          newValue: { name: payload.name, status: payload.status },
        }).catch(() => {});
        setFeedback(`Updated "${payload.name}".`);
      } else {
        const { data, error: err } = await client
          .from("products")
          .insert({ ...payload, created_by: user?.id || null })
          .select("*")
          .single();
        if (err) throw new Error(err.message);
        await logStaffEvent({
          action: "product.created",
          module: "products",
          targetType: "product",
          targetId: data.id,
          newValue: { name: payload.name, sku: payload.sku },
        }).catch(() => {});
        setFeedback(`Created product "${payload.name}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (p) => {
    const next = p.status === "active" ? "inactive" : "active";
    setError(null);
    try {
      const client = getSupabaseClient();
      const { error: err } = await client.from("products").update({ status: next }).eq("id", p.id);
      if (err) throw new Error(err.message);
      await logStaffEvent({
        action: "product.availability_toggled",
        module: "products",
        targetType: "product",
        targetId: p.id,
        previousValue: { status: p.status },
        newValue: { status: next },
      }).catch(() => {});
      setFeedback(`"${p.name}" set to ${next}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setError(null);
    try {
      const client = getSupabaseClient();
      const { error: err } = await client.from("products").delete().eq("id", deleteTarget.id);
      if (err) throw new Error(err.message);
      await logStaffEvent({
        action: "product.deleted",
        module: "products",
        targetType: "product",
        targetId: deleteTarget.id,
        previousValue: { name: deleteTarget.name, sku: deleteTarget.sku },
      }).catch(() => {});
      setFeedback(`Deleted "${deleteTarget.name}".`);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TextInput
          placeholder="Search product name, SKU..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-64"
        />
        {canCreate && (
          <Button size="sm" onClick={() => openModal(null)}>
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        )}
      </div>

      {error && <StatePanel kind="error" title="Product Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      <DataTable
        loading={loading}
        emptyTitle="No products found"
        emptyDescription="Products matching your search appear here."
        rows={items}
        columns={[
          {
            key: "name",
            header: "Product",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{r.sku} · {r.country_of_origin || "Global"}</p>
              </div>
            ),
          },
          { key: "category", header: "Category", render: (r) => r.category?.name || "—" },
          {
            key: "price",
            header: "MRP / Selling",
            render: (r) => `${formatInr(r.mrp_inr)} / ${formatInr(r.selling_price_inr)}`,
          },
          { key: "status", header: "Status", render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status}</Badge> },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <div className="flex gap-1.5">
                {canEdit && (
                  <Button size="sm" variant="secondary" onClick={() => openModal(r)} title="Edit permitted product info">
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                )}
                {canToggleAvail && (
                  <Button size="sm" variant="secondary" onClick={() => handleQuickToggle(r)} title="Toggle availability">
                    <Power className="h-3.5 w-3.5" />
                  </Button>
                )}
                {canDelete && (
                  <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(r)} title="Delete product">
                    <Trash2 className="h-3.5 w-3.5 text-[var(--color-error)]" />
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />

      <Pagination page={page} pageSize={20} total={total} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Product" : "New Product"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Product Name *"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value, slug: editing ? p.slug : slugify(e.target.value) }))}
            />
            <TextInput
              label="SKU *"
              required
              value={form.sku}
              onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value.toUpperCase() }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Main Category *"
              required
              value={form.category_id}
              onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </SelectInput>
            <TextInput
              label="Barcode / EAN"
              value={form.barcode}
              onChange={(e) => setForm((p) => ({ ...p, barcode: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="MRP (INR) *"
              type="number"
              step="0.01"
              required
              value={form.mrp_inr}
              onChange={(e) => setForm((p) => ({ ...p, mrp_inr: e.target.value }))}
            />
            <TextInput
              label="Selling Price (INR) *"
              type="number"
              step="0.01"
              required
              value={form.selling_price_inr}
              onChange={(e) => setForm((p) => ({ ...p, selling_price_inr: e.target.value }))}
            />
            <SelectInput
              label="Status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </SelectInput>
          </div>
          <TextArea
            label="Short Description"
            rows={2}
            value={form.short_description}
            onChange={(e) => setForm((p) => ({ ...p, short_description: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Product
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        description={`Delete "${deleteTarget?.name}"? Products linked to orders cannot be deleted.`}
        confirmLabel="Delete"
        danger
        loading={saving}
      />
    </div>
  );
}
