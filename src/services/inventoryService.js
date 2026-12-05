import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listInventoryLevels({ search = "", stockFilter = "" } = {}) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("product_variants")
    .select(
      `
      id,
      sku,
      variant_name,
      pack_size,
      flavour,
      status,
      products(id, name, status, supplier_id, suppliers(id, name)),
      inventory_levels(id, current_stock, reserved_stock, available_stock, low_stock_threshold, updated_at)
    `,
    )
    .order("sku", { ascending: true });

  if (error) throw new Error(error.message);

  let rows = (data || []).map((v) => {
    const level = v.inventory_levels || {
      current_stock: 0,
      reserved_stock: 0,
      available_stock: 0,
      low_stock_threshold: 10,
    };
    return {
      variant_id: v.id,
      sku: v.sku,
      variant_name: v.variant_name,
      pack_size: v.pack_size,
      flavour: v.flavour,
      product_id: v.products?.id,
      product_name: v.products?.name || "Unknown",
      product_status: v.products?.status,
      supplier_name: v.products?.suppliers?.name || "—",
      supplier_id: v.products?.supplier_id || null,
      ...level,
    };
  });

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        r.sku.toLowerCase().includes(q) ||
        r.product_name.toLowerCase().includes(q) ||
        r.variant_name.toLowerCase().includes(q),
    );
  }

  if (stockFilter === "low") {
    rows = rows.filter((r) => r.current_stock > 0 && r.current_stock <= r.low_stock_threshold);
  } else if (stockFilter === "out") {
    rows = rows.filter((r) => r.current_stock <= 0);
  }

  return rows;
}

export async function updateLowStockThreshold(variantId, threshold) {
  const client = getSupabaseClient();
  const { error } = await client
    .from("inventory_levels")
    .update({ low_stock_threshold: Number(threshold) })
    .eq("variant_id", variantId);
  if (error) throw new Error(error.message);
  await logActivity("inventory.threshold_updated", "product_variant", variantId, { threshold });
}

export async function setAllVariantsStock(targetUnits = 5) {
  const target = Number(targetUnits);
  if (!Number.isInteger(target) || target < 0) {
    throw new Error("Target stock units must be a non-negative integer.");
  }
  const levels = await listInventoryLevels();
  let updatedCount = 0;

  const toUpdate = levels.filter((r) => Number(r.current_stock) !== target);
  const batchSize = 10;
  for (let i = 0; i < toUpdate.length; i += batchSize) {
    const slice = toUpdate.slice(i, i + batchSize);
    await Promise.all(
      slice.map(async (row) => {
        const delta = target - Number(row.current_stock || 0);
        if (delta === 0) return;
        await adjustVariantInventory({
          variant_id: row.variant_id,
          movement_type: "adjustment",
          quantity_change: delta,
          reason: `Bulk stock update: set units to ${target}`,
        });
        updatedCount += 1;
      }),
    );
  }
  return { total: levels.length, updatedCount, target };
}

export async function adjustVariantInventory({
  variant_id,
  movement_type,
  quantity_change,
  reason,
  batch_id = null,
  supplier_id = null,
}) {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("adjust_variant_inventory", {
    p_variant_id: variant_id,
    p_movement_type: movement_type,
    p_quantity_change: Number(quantity_change),
    p_reason: reason.trim(),
    p_batch_id: batch_id || null,
    p_supplier_id: supplier_id || null,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function listInventoryMovements({ variantId = "", movementType = "", limit = 50 } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("inventory_movements")
    .select(
      `
      *,
      product_variants(sku, variant_name, products(name)),
      inventory_batches(batch_number),
      suppliers(name)
    `,
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (variantId) query = query.eq("variant_id", variantId);
  if (movementType) query = query.eq("movement_type", movementType);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export function getBatchExpiryHealth(expiryDate, bestBeforeDate = null) {
  const target = expiryDate || bestBeforeDate;
  if (!target) return { daysRemaining: null, state: "unverified", label: "No expiry date" };
  const ms = new Date(target).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  const days = Math.ceil(ms / (1000 * 60 * 60 * 24));
  if (days < 0) return { daysRemaining: days, state: "expired", label: `Expired (${Math.abs(days)}d ago)` };
  if (days <= 30) return { daysRemaining: days, state: "critical", label: `${days}d left (Critical)` };
  if (days <= 90) return { daysRemaining: days, state: "warning", label: `${days}d left (Alert)` };
  return { daysRemaining: days, state: "healthy", label: `${days}d left` };
}

export async function listInventoryBatches({ variantId = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("inventory_batches")
    .select("*, product_variants(sku, variant_name, products(name)), suppliers(name)")
    .order("expiry_date", { ascending: true, nullsFirst: false });

  if (variantId) query = query.eq("variant_id", variantId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data || []).map((b) => ({
    ...b,
    expiry_health: getBatchExpiryHealth(b.expiry_date, b.best_before_date),
  }));
}

export async function createInventoryBatch(payload) {
  const client = getSupabaseClient();
  const qty = Number(payload.initial_quantity || 0);
  const { data, error } = await client
    .from("inventory_batches")
    .insert({
      variant_id: payload.variant_id,
      supplier_id: payload.supplier_id || null,
      batch_number: payload.batch_number.trim(),
      manufactured_date: payload.manufactured_date || null,
      expiry_date: payload.expiry_date || null,
      best_before_date: payload.best_before_date || null,
      storage_conditions: payload.storage_conditions?.trim() || null,
      initial_quantity: qty,
      remaining_quantity: qty,
      notes: payload.notes?.trim() || null,
      status: "active",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);

  if (qty > 0) {
    await adjustVariantInventory({
      variant_id: payload.variant_id,
      movement_type: "stock_in",
      quantity_change: qty,
      reason: `Batch ${data.batch_number} received`,
      batch_id: data.id,
      supplier_id: payload.supplier_id || null,
    });
  } else {
    await logActivity("batch.created", "inventory_batch", data.id, { batch_number: data.batch_number });
  }
  return data;
}
