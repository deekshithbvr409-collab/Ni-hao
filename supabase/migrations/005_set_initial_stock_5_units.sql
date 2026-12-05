-- ============================================================================
-- MIGRATION 005: SET STOCK UNITS TO 5 FOR EVERY PRODUCT VARIANT
-- ============================================================================
-- Safe, atomic & audit-compliant:
--   1. Ensures every product_variant has an inventory_levels row.
--   2. Inserts immutable inventory_movements ledger rows for every variant
--      whose current_stock differs from 5.
--   3. Updates inventory_levels.current_stock = 5.
-- ============================================================================
BEGIN;

INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold)
SELECT pv.id, 0, 10
FROM public.product_variants pv
ON CONFLICT (variant_id) DO NOTHING;

INSERT INTO public.inventory_movements (
  variant_id,
  movement_type,
  quantity_change,
  previous_quantity,
  resulting_quantity,
  reason,
  reference_type
)
SELECT
  il.variant_id,
  'adjustment'::public.inventory_movement_type,
  (5 - il.current_stock),
  il.current_stock,
  5,
  'Bulk stock update: set all product units to 5',
  'admin_bulk_adjustment'
FROM public.inventory_levels il
WHERE il.current_stock <> 5;

UPDATE public.inventory_levels
SET current_stock = 5,
    low_stock_threshold = LEAST(low_stock_threshold, 3),
    updated_at = now()
WHERE current_stock <> 5;

COMMIT;

SELECT
  count(*) AS total_variants,
  count(*) FILTER (WHERE current_stock = 5) AS variants_at_5_units,
  sum(current_stock) AS total_units
FROM public.inventory_levels;
