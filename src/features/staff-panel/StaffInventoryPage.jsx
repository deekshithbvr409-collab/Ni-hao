import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import { formatDate, formatDateTime } from "@/lib/utilities/format";
import {
  adjustVariantInventory,
  listInventoryBatches,
  listInventoryLevels,
  listInventoryMovements,
} from "@/services/inventoryService";
import { logStaffEvent } from "@/services/staffAuthService";

export function StaffInventoryPage() {
  const { canStaff } = useAuth();
  const canAdd = canStaff("inventory.add");
  const canAdjust = canStaff("inventory.adjust") || canStaff("inventory.update");
  const canManageBatches = canStaff("inventory.batches");
  const canEditExpiry = canStaff("inventory.expiry") || canManageBatches;
  const canViewHistory = canStaff("inventory.history") || canStaff("inventory.view");

  const [tab, setTab] = useState("stock");
  const [levels, setLevels] = useState([]);
  const [batches, setBatches] = useState([]);
  const [movements, setMovements] = useState([]);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  // Adjustment modal
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [adjustForm, setAdjustForm] = useState({
    movement_type: "stock_in",
    quantity_change: "",
    reason: "",
    batch_id: "",
  });

  // Batch modal (Create or update expiry)
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [batchForm, setBatchForm] = useState({
    variant_id: "",
    batch_number: "",
    manufactured_date: "",
    expiry_date: "",
    best_before_date: "",
    storage_conditions: "Store in a cool, dry place away from direct sunlight",
    initial_quantity: "0",
    notes: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [lvl, bat, mov] = await Promise.all([
        listInventoryLevels({ search, stockFilter }),
        listInventoryBatches(),
        canViewHistory ? listInventoryMovements({ limit: 50 }) : Promise.resolve([]),
      ]);
      setLevels(lvl);
      setBatches(bat);
      setMovements(mov);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, stockFilter, canViewHistory]);

  useEffect(() => {
    load();
  }, [load]);

  const openAdjust = (row) => {
    setAdjustTarget(row);
    setAdjustForm({
      movement_type: canAdd ? "stock_in" : "adjustment",
      quantity_change: "",
      reason: "",
      batch_id: "",
    });
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!adjustTarget) return;
    setSaving(true);
    setError(null);
    try {
      const rawQty = Number(adjustForm.quantity_change);
      if (!Number.isInteger(rawQty) || rawQty === 0) {
        throw new Error("Enter a non-zero integer quantity.");
      }
      const signedDelta =
        adjustForm.movement_type === "stock_in" || adjustForm.movement_type === "return_in"
          ? Math.abs(rawQty)
          : adjustForm.movement_type === "damaged" ||
              adjustForm.movement_type === "expired" ||
              adjustForm.movement_type === "stock_out"
            ? -Math.abs(rawQty)
            : rawQty;

      await adjustVariantInventory({
        variant_id: adjustTarget.variant_id,
        movement_type: adjustForm.movement_type,
        quantity_change: signedDelta,
        reason: adjustForm.reason,
        batch_id: adjustForm.batch_id || null,
      });

      setFeedback(`Updated stock for ${adjustTarget.sku}.`);
      setAdjustTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openBatchModal = (batch = null) => {
    if (batch) {
      setEditingBatch(batch);
      setBatchForm({
        variant_id: batch.variant_id,
        batch_number: batch.batch_number,
        manufactured_date: batch.manufactured_date || "",
        expiry_date: batch.expiry_date || "",
        best_before_date: batch.best_before_date || "",
        storage_conditions: batch.storage_conditions || "",
        initial_quantity: String(batch.initial_quantity || 0),
        notes: batch.notes || "",
      });
    } else {
      setEditingBatch(null);
      setBatchForm({
        variant_id: levels[0]?.variant_id || "",
        batch_number: "",
        manufactured_date: "",
        expiry_date: "",
        best_before_date: "",
        storage_conditions: "Store in a cool, dry place",
        initial_quantity: "0",
        notes: "",
      });
    }
    setBatchModalOpen(true);
  };

  const handleSaveBatch = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const client = getSupabaseClient();
      if (editingBatch) {
        const { error: err } = await client
          .from("inventory_batches")
          .update({
            manufactured_date: batchForm.manufactured_date || null,
            expiry_date: batchForm.expiry_date || null,
            best_before_date: batchForm.best_before_date || null,
            storage_conditions: batchForm.storage_conditions?.trim() || null,
            notes: batchForm.notes?.trim() || null,
          })
          .eq("id", editingBatch.id);
        if (err) throw new Error(err.message);

        await logStaffEvent({
          action: "inventory.batch_expiry_updated",
          module: "inventory",
          targetType: "inventory_batch",
          targetId: editingBatch.id,
          newValue: {
            expiry_date: batchForm.expiry_date || null,
            best_before_date: batchForm.best_before_date || null,
          },
        }).catch(() => {});
        setFeedback(`Updated batch ${editingBatch.batch_number}.`);
      } else {
        const qty = Number(batchForm.initial_quantity || 0);
        const { data, error: err } = await client
          .from("inventory_batches")
          .insert({
            variant_id: batchForm.variant_id,
            batch_number: batchForm.batch_number.trim(),
            manufactured_date: batchForm.manufactured_date || null,
            expiry_date: batchForm.expiry_date || null,
            best_before_date: batchForm.best_before_date || null,
            storage_conditions: batchForm.storage_conditions?.trim() || null,
            initial_quantity: qty,
            remaining_quantity: qty,
            notes: batchForm.notes?.trim() || null,
            status: "active",
          })
          .select("*")
          .single();
        if (err) throw new Error(err.message);

        if (qty > 0 && (canAdd || canAdjust)) {
          await adjustVariantInventory({
            variant_id: batchForm.variant_id,
            movement_type: "stock_in",
            quantity_change: qty,
            reason: `Batch ${data.batch_number} received`,
            batch_id: data.id,
          });
        } else {
          await logStaffEvent({
            action: "inventory.batch_created",
            module: "inventory",
            targetType: "inventory_batch",
            targetId: data.id,
            newValue: { batch_number: data.batch_number },
          }).catch(() => {});
        }
        setFeedback(`Created batch ${data.batch_number}.`);
      }
      setBatchModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const expiredBatches = batches.filter(
    (b) => b.expiry_health?.state === "expired" && Number(b.remaining_quantity || 0) > 0,
  );

  return (
    <div className="space-y-5">
      {expiredBatches.length > 0 && (
        <div className="flex items-start gap-3 border border-[var(--color-error)] bg-[var(--color-error)]/10 p-4 text-xs">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-error)]" />
          <div>
            <p className="font-bold">Expired Batch Safeguard</p>
            <p>
              {expiredBatches.length} active batch(es) have passed expiry date and must be written off as <code>expired</code> stock immediately—do not sell expired food products.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={tab === "stock" ? "primary" : "secondary"} onClick={() => setTab("stock")}>
            Stock Levels ({levels.length})
          </Button>
          <Button size="sm" variant={tab === "batches" ? "primary" : "secondary"} onClick={() => setTab("batches")}>
            Batches & Expiry ({batches.length})
          </Button>
          {canViewHistory && (
            <Button size="sm" variant={tab === "movements" ? "primary" : "secondary"} onClick={() => setTab("movements")}>
              Immutable Movement Ledger
            </Button>
          )}
        </div>
        {canManageBatches && tab === "batches" && (
          <Button size="sm" onClick={() => openBatchModal(null)}>
            <Plus className="h-4 w-4" />
            Add Batch Lot
          </Button>
        )}
      </div>

      {error && <StatePanel kind="error" title="Inventory Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      {tab === "stock" && (
        <>
          <div className="flex flex-wrap gap-3">
            <TextInput
              placeholder="Search SKU or product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64"
            />
            <SelectInput value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} className="w-44">
              <option value="">All Stock States</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </SelectInput>
          </div>

          <DataTable
            loading={loading}
            rows={levels}
            keyField="variant_id"
            columns={[
              {
                key: "product",
                header: "Product / Variant",
                render: (r) => (
                  <div>
                    <p className="font-semibold">{r.product_name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {r.sku} · {r.variant_name}
                    </p>
                  </div>
                ),
              },
              { key: "supplier_name", header: "Supplier" },
              { key: "current_stock", header: "Current Stock" },
              { key: "low_stock_threshold", header: "Threshold" },
              {
                key: "state",
                header: "Health",
                render: (r) => {
                  const s = r.current_stock <= 0 ? "out_of_stock" : r.current_stock <= r.low_stock_threshold ? "pending" : "active";
                  return (
                    <Badge variant={statusToBadgeVariant(s)}>
                      {r.current_stock <= 0 ? "Out of Stock" : r.current_stock <= r.low_stock_threshold ? "Low Stock" : "Healthy"}
                    </Badge>
                  );
                },
              },
              ...(canAdd || canAdjust
                ? [
                    {
                      key: "action",
                      header: "Action",
                      render: (r) => (
                        <Button size="sm" variant="secondary" onClick={() => openAdjust(r)}>
                          Adjust Stock
                        </Button>
                      ),
                    },
                  ]
                : []),
            ]}
          />
        </>
      )}

      {tab === "batches" && (
        <DataTable
          loading={loading}
          rows={batches}
          columns={[
            {
              key: "batch",
              header: "Batch & Product",
              render: (r) => (
                <div>
                  <p className="font-mono font-semibold">{r.batch_number}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {r.product_variants?.products?.name} ({r.product_variants?.sku})
                  </p>
                </div>
              ),
            },
            { key: "remaining", header: "Remaining / Init", render: (r) => `${r.remaining_quantity} / ${r.initial_quantity}` },
            { key: "mfg", header: "Mfg Date", render: (r) => formatDate(r.manufactured_date) },
            { key: "exp", header: "Expiry / Best-Before", render: (r) => formatDate(r.expiry_date || r.best_before_date) },
            {
              key: "health",
              header: "Shelf-Life Status",
              render: (r) => (
                <Badge
                  variant={
                    r.expiry_health?.state === "expired"
                      ? "error"
                      : r.expiry_health?.state === "critical" || r.expiry_health?.state === "warning"
                        ? "warning"
                        : "success"
                  }
                >
                  {r.expiry_health?.label}
                </Badge>
              ),
            },
            ...(canEditExpiry
              ? [
                  {
                    key: "actions",
                    header: "Action",
                    render: (r) => (
                      <Button size="sm" variant="secondary" onClick={() => openBatchModal(r)}>
                        Edit Expiry / Info
                      </Button>
                    ),
                  },
                ]
              : []),
          ]}
        />
      )}

      {tab === "movements" && (
        <DataTable
          loading={loading}
          rows={movements}
          columns={[
            {
              key: "sku",
              header: "Product / SKU",
              render: (r) => `${r.product_variants?.products?.name || "—"} (${r.product_variants?.sku || "—"})`,
            },
            { key: "movement_type", header: "Type", render: (r) => <Badge variant="neutral">{r.movement_type}</Badge> },
            { key: "quantity_change", header: "Delta" },
            { key: "range", header: "Before → After", render: (r) => `${r.previous_quantity} → ${r.resulting_quantity}` },
            { key: "reason", header: "Reason" },
            { key: "created_at", header: "Timestamp", render: (r) => formatDateTime(r.created_at) },
          ]}
        />
      )}

      {/* Stock Adjustment Modal */}
      <Modal open={!!adjustTarget} onClose={() => setAdjustTarget(null)} title={`Adjust Stock — ${adjustTarget?.sku || ""}`}>
        {adjustTarget && (
          <form onSubmit={handleAdjustSubmit} className="space-y-4">
            <SelectInput
              label="Movement Type *"
              value={adjustForm.movement_type}
              onChange={(e) => setAdjustForm((p) => ({ ...p, movement_type: e.target.value }))}
            >
              {canAdd && <option value="stock_in">Stock Received (+)</option>}
              {canAdjust && (
                <>
                  <option value="adjustment">Audit Adjustment (+/-)</option>
                  <option value="damaged">Damaged Stock Write-Off (-)</option>
                  <option value="expired">Expired Stock Write-Off (-)</option>
                  <option value="return_in">Customer Return Restock (+)</option>
                </>
              )}
            </SelectInput>
            <TextInput
              label="Quantity *"
              type="number"
              required
              value={adjustForm.quantity_change}
              onChange={(e) => setAdjustForm((p) => ({ ...p, quantity_change: e.target.value }))}
            />
            <TextInput
              label="Batch ID (Optional)"
              value={adjustForm.batch_id}
              onChange={(e) => setAdjustForm((p) => ({ ...p, batch_id: e.target.value }))}
              placeholder="Optional batch UUID"
            />
            <TextInput
              label="Reason / Audit Note *"
              required
              value={adjustForm.reason}
              onChange={(e) => setAdjustForm((p) => ({ ...p, reason: e.target.value }))}
              placeholder="Cycle count reconciliation / damaged carton / expired shelf removal..."
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setAdjustTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Record Atomic Movement
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Batch Create / Expiry Edit Modal */}
      <Modal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title={editingBatch ? `Update Batch — ${editingBatch.batch_number}` : "Record Batch Lot"}
      >
        <form onSubmit={handleSaveBatch} className="space-y-4">
          {!editingBatch && (
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput
                label="Product Variant *"
                required
                value={batchForm.variant_id}
                onChange={(e) => setBatchForm((p) => ({ ...p, variant_id: e.target.value }))}
              >
                {levels.map((l) => (
                  <option key={l.variant_id} value={l.variant_id}>
                    {l.sku} — {l.product_name}
                  </option>
                ))}
              </SelectInput>
              <TextInput
                label="Batch Number *"
                required
                value={batchForm.batch_number}
                onChange={(e) => setBatchForm((p) => ({ ...p, batch_number: e.target.value }))}
              />
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="Manufactured Date"
              type="date"
              value={batchForm.manufactured_date}
              onChange={(e) => setBatchForm((p) => ({ ...p, manufactured_date: e.target.value }))}
            />
            <TextInput
              label="Expiry Date"
              type="date"
              value={batchForm.expiry_date}
              onChange={(e) => setBatchForm((p) => ({ ...p, expiry_date: e.target.value }))}
            />
            <TextInput
              label="Best-Before Date"
              type="date"
              value={batchForm.best_before_date}
              onChange={(e) => setBatchForm((p) => ({ ...p, best_before_date: e.target.value }))}
            />
          </div>
          {!editingBatch && (
            <TextInput
              label="Initial Quantity Received"
              type="number"
              min="0"
              value={batchForm.initial_quantity}
              onChange={(e) => setBatchForm((p) => ({ ...p, initial_quantity: e.target.value }))}
            />
          )}
          <TextInput
            label="Storage Conditions"
            value={batchForm.storage_conditions}
            onChange={(e) => setBatchForm((p) => ({ ...p, storage_conditions: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setBatchModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Batch Info
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
