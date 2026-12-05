import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, Plus, SlidersHorizontal } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { exportRowsToCsv, formatDate, formatDateTime } from "@/lib/utilities/format";
import { validateBatchInput, validateInventoryAdjustment } from "@/lib/validation/validators";
import {
  adjustVariantInventory,
  createInventoryBatch,
  listInventoryBatches,
  listInventoryLevels,
  listInventoryMovements,
  setAllVariantsStock,
  updateLowStockThreshold,
} from "@/services/inventoryService";
import { listSuppliers } from "@/services/supplierService";

export function InventoryPage() {
  const [tab, setTab] = useState("levels"); // levels | batches | movements
  const [levels, setLevels] = useState([]);
  const [batches, setBatches] = useState([]);
  const [movements, setMovements] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [expiryFilter, setExpiryFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [adjustModal, setAdjustModal] = useState(null);
  const [adjustForm, setAdjustForm] = useState({
    variant_id: "",
    movement_type: "stock_in",
    quantity_change: 0,
    reason: "",
    batch_id: "",
    supplier_id: "",
  });
  const [adjustErrors, setAdjustErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [batchModal, setBatchModal] = useState(false);
  const [batchForm, setBatchForm] = useState({
    variant_id: "",
    supplier_id: "",
    batch_number: "",
    manufactured_date: "",
    expiry_date: "",
    best_before_date: "",
    storage_conditions: "",
    initial_quantity: 0,
    notes: "",
  });
  const [batchErrors, setBatchErrors] = useState({});
  const [bulkStockConfirmOpen, setBulkStockConfirmOpen] = useState(false);
  const [bulkUpdating, setBulkUpdating] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [lv, bt, mv, sups] = await Promise.all([
        listInventoryLevels({ search, stockFilter }),
        listInventoryBatches(),
        listInventoryMovements({ limit: 75 }),
        listSuppliers(),
      ]);
      setLevels(lv);
      setBatches(bt);
      setMovements(mv);
      setSuppliers(sups);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, stockFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openAdjust = (row) => {
    setAdjustModal(row);
    setAdjustForm({
      variant_id: row.variant_id,
      movement_type: "stock_in",
      quantity_change: 10,
      reason: "",
      batch_id: "",
      supplier_id: row.supplier_id || "",
    });
    setAdjustErrors({});
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    let delta = Number(adjustForm.quantity_change);
    if (["stock_out", "damaged", "expired"].includes(adjustForm.movement_type) && delta > 0) {
      delta = -delta;
    }
    const payload = { ...adjustForm, quantity_change: delta };
    const errs = validateInventoryAdjustment(payload);
    setAdjustErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      await adjustVariantInventory(payload);
      setFeedback(`Stock updated for ${adjustModal?.sku} (${delta > 0 ? `+${delta}` : delta}).`);
      setAdjustModal(null);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...batchForm,
      initial_quantity: Number(batchForm.initial_quantity),
    };
    const errs = validateBatchInput(payload);
    setBatchErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      await createInventoryBatch(payload);
      setFeedback(`Batch ${payload.batch_number} recorded.`);
      setBatchModal(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleBulkSet5Units = async () => {
    setBulkUpdating(true);
    setError(null);
    try {
      const res = await setAllVariantsStock(5);
      setBulkStockConfirmOpen(false);
      setFeedback(`Updated ${res.updatedCount} of ${res.total} product variants to ${res.target} units.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
      setBulkStockConfirmOpen(false);
    } finally {
      setBulkUpdating(false);
    }
  };

  const handleExportReport = () => {
    exportRowsToCsv(
      `ni-hao-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      ["SKU", "Product", "Variant", "Current Stock", "Reserved", "Available", "Low Threshold", "Supplier"],
      levels.map((r) => [
        r.sku,
        r.product_name,
        r.variant_name,
        r.current_stock,
        r.reserved_stock,
        r.available_stock,
        r.low_stock_threshold,
        r.supplier_name,
      ]),
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-line)] pb-4">
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={tab === "levels" ? "primary" : "secondary"}
            onClick={() => setTab("levels")}
          >
            Stock Levels ({levels.length})
          </Button>
          <Button
            size="sm"
            variant={tab === "batches" ? "primary" : "secondary"}
            onClick={() => setTab("batches")}
          >
            Batches & Expiry ({batches.length})
          </Button>
          <Button
            size="sm"
            variant={tab === "movements" ? "primary" : "secondary"}
            onClick={() => setTab("movements")}
          >
            Movement History ({movements.length})
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setBulkStockConfirmOpen(true)}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            Set All to 5 Units
          </Button>
          <Button size="sm" variant="secondary" onClick={handleExportReport}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setBatchForm({
                variant_id: levels[0]?.variant_id || "",
                supplier_id: "",
                batch_number: "",
                manufactured_date: "",
                expiry_date: "",
                best_before_date: "",
                storage_conditions: "Cool & dry place (< 25°C)",
                initial_quantity: 0,
                notes: "",
              });
              setBatchErrors({});
              setBatchModal(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Batch / Lot
          </Button>
        </div>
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

      {tab === "levels" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <TextInput
              placeholder="Search SKU or product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-60"
            />
            <SelectInput
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="w-44"
            >
              <option value="">All Stock States</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </SelectInput>
          </div>

          <DataTable
            keyField="variant_id"
            loading={loading}
            rows={levels}
            emptyTitle="No inventory records"
            emptyDescription="Create products to automatically initialize variant stock tracking."
            columns={[
              {
                key: "sku",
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
              { key: "current_stock", header: "On Hand" },
              { key: "reserved_stock", header: "Reserved" },
              { key: "available_stock", header: "Available" },
              {
                key: "low_stock_threshold",
                header: "Low Threshold",
                render: (r) => (
                  <input
                    type="number"
                    min="0"
                    defaultValue={r.low_stock_threshold}
                    aria-label={`Low stock threshold for ${r.sku}`}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val !== r.low_stock_threshold && val >= 0) {
                        updateLowStockThreshold(r.variant_id, val).then(loadAll);
                      }
                    }}
                    className="h-8 w-20 border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 text-xs"
                  />
                ),
              },
              {
                key: "status",
                header: "Health",
                render: (r) => {
                  if (r.current_stock <= 0) return <Badge variant="error">Out of Stock</Badge>;
                  if (r.current_stock <= r.low_stock_threshold) {
                    return <Badge variant="error">Low Stock</Badge>;
                  }
                  return <Badge variant="success">In Stock</Badge>;
                },
              },
              {
                key: "actions",
                header: "Adjust",
                render: (r) => (
                  <Button size="sm" variant="secondary" onClick={() => openAdjust(r)}>
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Adjust Stock
                  </Button>
                ),
              },
            ]}
          />
        </div>
      )}

      {tab === "batches" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 text-xs">
            <div>
              <strong>FEFO Dispatch Order:</strong> Batches are sorted earliest-expiry first.{" "}
              <span className="text-[var(--color-error)]">
                Expired:{" "}
                {batches.filter((b) => b.expiry_health?.state === "expired" && b.remaining_quantity > 0).length}
              </span>{" "}
              ·{" "}
              <span>
                Expiring ≤ 30d:{" "}
                {batches.filter((b) => b.expiry_health?.state === "critical" && b.remaining_quantity > 0).length}
              </span>{" "}
              ·{" "}
              <span>
                Expiring ≤ 90d:{" "}
                {batches.filter((b) => b.expiry_health?.state === "warning" && b.remaining_quantity > 0).length}
              </span>
            </div>
            <SelectInput
              value={expiryFilter}
              onChange={(e) => setExpiryFilter(e.target.value)}
              className="w-48"
            >
              <option value="">All Batches (FEFO Order)</option>
              <option value="expired">Expired Only</option>
              <option value="critical">Expiring ≤ 30 Days</option>
              <option value="warning">Expiring ≤ 90 Days</option>
              <option value="healthy">Healthy (&gt; 90 Days)</option>
            </SelectInput>
          </div>

          <DataTable
            loading={loading}
            rows={
              expiryFilter
                ? batches.filter((b) => b.expiry_health?.state === expiryFilter)
                : batches
            }
            emptyTitle="No batches recorded"
            emptyDescription="Track lot numbers, manufacturing dates, best-before, storage conditions, and expiry dates for FEFO food traceability."
            columns={[
              { key: "batch_number", header: "Batch / Lot #" },
              {
                key: "variant",
                header: "Product / SKU",
                render: (r) =>
                  r.product_variants
                    ? `${r.product_variants.products?.name || ""} (${r.product_variants.sku})`
                    : "—",
              },
              {
                key: "manufactured_date",
                header: "Mfg / Best Before",
                render: (r) => (
                  <div className="text-xs">
                    <p>Mfg: {formatDate(r.manufactured_date)}</p>
                    <p className="text-[var(--text-muted)]">BB: {formatDate(r.best_before_date)}</p>
                  </div>
                ),
              },
              {
                key: "expiry_date",
                header: "Expiry / Shelf Life",
                render: (r) => {
                  const h = r.expiry_health || { state: "unverified", label: "—" };
                  const variant =
                    h.state === "expired" || h.state === "critical"
                      ? "error"
                      : h.state === "healthy"
                        ? "success"
                        : "neutral";
                  return (
                    <div className="space-y-1">
                      <p className="text-xs">{formatDate(r.expiry_date)}</p>
                      <Badge variant={variant}>{h.label}</Badge>
                    </div>
                  );
                },
              },
              {
                key: "storage_conditions",
                header: "Storage",
                render: (r) => <span className="text-xs">{r.storage_conditions || "—"}</span>,
              },
              {
                key: "remaining_quantity",
                header: "Remaining / Init",
                render: (r) => `${r.remaining_quantity} / ${r.initial_quantity}`,
              },
              {
                key: "loss",
                header: "Damaged / Expired",
                render: (r) => `${r.damaged_quantity} / ${r.expired_quantity}`,
              },
            ]}
          />
        </div>
      )}

      {tab === "movements" && (
        <DataTable
          loading={loading}
          rows={movements}
          emptyTitle="No stock movements yet"
          emptyDescription="Every atomic stock adjustment creates an immutable ledger entry."
          columns={[
            {
              key: "variant",
              header: "Variant / SKU",
              render: (r) =>
                r.product_variants
                  ? `${r.product_variants.products?.name || ""} (${r.product_variants.sku})`
                  : "—",
            },
            {
              key: "movement_type",
              header: "Type",
              render: (r) => (
                <Badge variant={statusToBadgeVariant(r.movement_type)}>{r.movement_type}</Badge>
              ),
            },
            {
              key: "delta",
              header: "Prev -> New (Delta)",
              render: (r) => (
                <span className="font-mono text-xs">
                  {r.previous_quantity} → {r.resulting_quantity} (
                  {r.quantity_change > 0 ? `+${r.quantity_change}` : r.quantity_change})
                </span>
              ),
            },
            { key: "reason", header: "Reason" },
            {
              key: "batch",
              header: "Batch",
              render: (r) => r.inventory_batches?.batch_number || "—",
            },
            {
              key: "created_at",
              header: "Timestamp",
              render: (r) => formatDateTime(r.created_at),
            },
          ]}
        />
      )}

      {/* Atomic Stock Adjustment Modal */}
      <Modal
        open={Boolean(adjustModal)}
        onClose={() => setAdjustModal(null)}
        title={`Adjust Stock — ${adjustModal?.sku || ""}`}
        subtitle={`Current On-Hand Stock: ${adjustModal?.current_stock ?? 0}`}
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Movement Type"
              value={adjustForm.movement_type}
              onChange={(e) => setAdjustForm((p) => ({ ...p, movement_type: e.target.value }))}
            >
              <option value="stock_in">Stock Addition (stock_in)</option>
              <option value="stock_out">Stock Deduction (stock_out)</option>
              <option value="adjustment">Manual Adjustment (+/-)</option>
              <option value="damaged">Damaged Stock</option>
              <option value="expired">Expired Stock</option>
              <option value="return_in">Customer Return Restock</option>
            </SelectInput>
            <TextInput
              label="Quantity *"
              type="number"
              value={adjustForm.quantity_change}
              error={adjustErrors.quantity_change}
              onChange={(e) => setAdjustForm((p) => ({ ...p, quantity_change: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Batch / Lot (Optional)"
              value={adjustForm.batch_id}
              onChange={(e) => setAdjustForm((p) => ({ ...p, batch_id: e.target.value }))}
            >
              <option value="">None</option>
              {batches
                .filter((b) => b.variant_id === adjustForm.variant_id)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batch_number} (Rem: {b.remaining_quantity})
                  </option>
                ))}
            </SelectInput>
            <SelectInput
              label="Supplier (Optional)"
              value={adjustForm.supplier_id}
              onChange={(e) => setAdjustForm((p) => ({ ...p, supplier_id: e.target.value }))}
            >
              <option value="">None</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </SelectInput>
          </div>

          <TextArea
            label="Audit Reason *"
            placeholder="e.g. Monthly physical cycle count / New shipment received / Crushed cartons"
            value={adjustForm.reason}
            error={adjustErrors.reason}
            onChange={(e) => setAdjustForm((p) => ({ ...p, reason: e.target.value }))}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setAdjustModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Apply Atomic Adjustment
            </Button>
          </div>
        </form>
      </Modal>

      {/* New Batch Modal */}
      <Modal open={batchModal} onClose={() => setBatchModal(false)} title="Record New Batch / Lot">
        <form onSubmit={handleBatchSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Product Variant *"
              value={batchForm.variant_id}
              error={batchErrors.variant_id}
              onChange={(e) => setBatchForm((p) => ({ ...p, variant_id: e.target.value }))}
            >
              <option value="">Select Variant</option>
              {levels.map((l) => (
                <option key={l.variant_id} value={l.variant_id}>
                  {l.product_name} — {l.sku}
                </option>
              ))}
            </SelectInput>
            <TextInput
              label="Batch / Lot Number *"
              value={batchForm.batch_number}
              error={batchErrors.batch_number}
              onChange={(e) => setBatchForm((p) => ({ ...p, batch_number: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Initial Quantity *"
              type="number"
              value={batchForm.initial_quantity}
              error={batchErrors.initial_quantity}
              onChange={(e) => setBatchForm((p) => ({ ...p, initial_quantity: e.target.value }))}
            />
            <TextInput
              label="Storage Conditions"
              placeholder="e.g. Cool & dry ambient (< 25°C)"
              value={batchForm.storage_conditions}
              onChange={(e) => setBatchForm((p) => ({ ...p, storage_conditions: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="Manufactured Date"
              type="date"
              value={batchForm.manufactured_date}
              onChange={(e) => setBatchForm((p) => ({ ...p, manufactured_date: e.target.value }))}
            />
            <TextInput
              label="Best-Before Date"
              type="date"
              value={batchForm.best_before_date}
              onChange={(e) => setBatchForm((p) => ({ ...p, best_before_date: e.target.value }))}
            />
            <TextInput
              label="Expiry Date"
              type="date"
              value={batchForm.expiry_date}
              error={batchErrors.expiry_date}
              onChange={(e) => setBatchForm((p) => ({ ...p, expiry_date: e.target.value }))}
            />
          </div>

          <SelectInput
            label="Supplier"
            value={batchForm.supplier_id}
            onChange={(e) => setBatchForm((p) => ({ ...p, supplier_id: e.target.value }))}
          >
            <option value="">None</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </SelectInput>

          <TextArea
            label="Notes"
            rows={2}
            value={batchForm.notes}
            onChange={(e) => setBatchForm((p) => ({ ...p, notes: e.target.value }))}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setBatchModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Batch
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={bulkStockConfirmOpen}
        onClose={() => setBulkStockConfirmOpen(false)}
        onConfirm={handleBulkSet5Units}
        loading={bulkUpdating}
        title="Set Every Product to 5 Units"
        message="Adjusts current_stock to 5 units for every product variant via atomic inventory movements."
        confirmLabel="Set All to 5 Units"
      />
    </div>
  );
}
