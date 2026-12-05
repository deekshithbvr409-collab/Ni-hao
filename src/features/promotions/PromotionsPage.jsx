import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { formatDateTime, formatInr } from "@/lib/utilities/format";
import { validatePromotionInput } from "@/lib/validation/validators";
import { useAuth } from "@/features/authentication/AuthContext";
import { listBanners } from "@/services/bannerService";
import { listCategories } from "@/services/categoryService";
import { listProducts } from "@/services/productService";
import {
  createPromotion,
  deletePromotion,
  listPromotions,
  updatePromotion,
} from "@/services/promotionService";

const emptyForm = {
  name: "",
  description: "",
  banner_id: "",
  discount_type: "percentage",
  discount_value: 10,
  min_purchase_inr: "",
  scope: "product",
  starts_at: "",
  ends_at: "",
  status: "active",
  product_ids: [],
  category_ids: [],
};

export function PromotionsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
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
      const [promos, prodRes, cats, bans] = await Promise.all([
        listPromotions({ search }),
        listProducts({ pageSize: 100 }),
        listCategories(),
        listBanners(),
      ]);
      setItems(promos);
      setProducts(prodRes.items || []);
      setCategories(cats);
      setBanners(bans);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const toLocalInput = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) : "");

  const openCreate = () => {
    setEditing(null);
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    setForm({
      ...emptyForm,
      starts_at: now.toISOString().slice(0, 16),
      ends_at: nextWeek.toISOString().slice(0, 16),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (promo) => {
    setEditing(promo);
    setForm({
      name: promo.name,
      description: promo.description || "",
      banner_id: promo.banner_id || "",
      discount_type: promo.discount_type,
      discount_value: promo.discount_value,
      min_purchase_inr: promo.min_purchase_inr ?? "",
      scope: promo.scope,
      starts_at: toLocalInput(promo.starts_at),
      ends_at: toLocalInput(promo.ends_at),
      status: promo.status,
      product_ids: (promo.promotion_products || []).map((p) => p.product_id),
      category_ids: (promo.promotion_categories || []).map((c) => c.category_id),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validatePromotionInput(form);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updatePromotion(editing.id, form);
        setFeedback("Promotion campaign updated.");
      } else {
        await createPromotion(form, user?.id);
        setFeedback("Promotion campaign created.");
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
      await deletePromotion(deleteTarget.id);
      setFeedback(`Deleted campaign "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleId = (field, id) => {
    setForm((p) => {
      const list = p[field] || [];
      return {
        ...p,
        [field]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
      };
    });
  };

  return (
    <div className="space-y-5">
      <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-muted)]">
        Supports product-specific, category-specific, and storewide scheduled discount campaigns.{" "}
        <strong>Coupons, promo codes, and loyalty points are excluded</strong> per confirmed project
        decisions.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <TextInput
          placeholder="Search campaigns..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-60"
        />
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Campaign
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
        emptyTitle="No promotional campaigns"
        emptyDescription="Create scheduled product or category discounts without coupon codes."
        columns={[
          { key: "name", header: "Campaign" },
          {
            key: "discount",
            header: "Discount",
            render: (r) =>
              r.discount_type === "percentage"
                ? `${r.discount_value}% OFF`
                : `${formatInr(r.discount_value)} OFF`,
          },
          { key: "scope", header: "Scope" },
          {
            key: "window",
            header: "Schedule",
            render: (r) => (
              <span className="text-xs">
                {formatDateTime(r.starts_at)} → {formatDateTime(r.ends_at)}
              </span>
            ),
          },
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
        title={editing ? "Edit Campaign" : "Create Discount Campaign"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Campaign Name *"
              value={form.name}
              error={formErrors.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <SelectInput
              label="Associated Banner"
              value={form.banner_id}
              onChange={(e) => setForm((p) => ({ ...p, banner_id: e.target.value }))}
            >
              <option value="">None</option>
              {banners.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <SelectInput
              label="Discount Type"
              value={form.discount_type}
              onChange={(e) => setForm((p) => ({ ...p, discount_type: e.target.value }))}
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed_inr">Fixed Amount (INR)</option>
            </SelectInput>
            <TextInput
              label="Discount Value *"
              type="number"
              step="0.01"
              value={form.discount_value}
              error={formErrors.discount_value}
              onChange={(e) => setForm((p) => ({ ...p, discount_value: e.target.value }))}
            />
            <SelectInput
              label="Target Scope"
              value={form.scope}
              onChange={(e) => setForm((p) => ({ ...p, scope: e.target.value }))}
            >
              <option value="product">Specific Products</option>
              <option value="category">Specific Categories</option>
              <option value="all_products">All Products</option>
            </SelectInput>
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

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Minimum Purchase Requirement (INR)"
              type="number"
              step="0.01"
              min="0"
              placeholder="Optional (e.g. 999)"
              value={form.min_purchase_inr}
              onChange={(e) => setForm((p) => ({ ...p, min_purchase_inr: e.target.value }))}
            />
            <div />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Starts At *"
              type="datetime-local"
              value={form.starts_at}
              error={formErrors.starts_at}
              onChange={(e) => setForm((p) => ({ ...p, starts_at: e.target.value }))}
            />
            <TextInput
              label="Ends At *"
              type="datetime-local"
              value={form.ends_at}
              error={formErrors.ends_at}
              onChange={(e) => setForm((p) => ({ ...p, ends_at: e.target.value }))}
            />
          </div>

          {form.scope === "product" && (
            <div className="max-h-40 overflow-y-auto border border-[var(--border-line)] p-3">
              <p className="editorial-label mb-2">Select Products</p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {products.map((prod) => (
                  <label key={prod.id} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={form.product_ids.includes(prod.id)}
                      onChange={() => toggleId("product_ids", prod.id)}
                    />
                    <span>{prod.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {form.scope === "category" && (
            <div className="max-h-40 overflow-y-auto border border-[var(--border-line)] p-3">
              <p className="editorial-label mb-2">Select Categories</p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {categories.map((cat) => (
                  <label key={cat.id} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={form.category_ids.includes(cat.id)}
                      onChange={() => toggleId("category_ids", cat.id)}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <TextArea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Campaign" : "Create Campaign"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Campaign"
        message={`Delete campaign "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
