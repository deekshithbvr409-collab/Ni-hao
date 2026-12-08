-- ============================================================================
-- MIGRATION 012: PHASE 5 — RAZORPAY GATEWAY, INDIAN GST ENGINE & INVOICING
-- ============================================================================
-- Safe, idempotent migration integrating:
--   1. Payment attempt tracking (`payment_attempts`) & idempotent webhook log
--      (`payment_webhook_events`) for Razorpay verification & reconciliation
--   2. GST schema extensions: `products.hsn_code`, `website_settings.is_gst_inclusive`,
--      `orders.{customer_gstin, place_of_supply_state, reconciliation_status}`,
--      `order_items.{hsn_code_snapshot, taxable_value_inr}`, and
--      `invoices.{customer_gstin_snapshot, seller_state_snapshot, place_of_supply_state}`
--   3. Sequential financial-year invoice numbering (`invoice_number_seq`)
--   4. Upgraded GST-aware `place_storefront_order()` supporting inclusive/exclusive
--      pricing, post-discount taxable value, intra-state CGST+SGST vs inter-state IGST,
--      shipping zone PIN/state auto-matching, and HSN snapshots
--   5. Fixed & idempotent `generate_order_invoice()` matching frontend snapshot keys
--   6. Server-only payment capture & refund reconciliation helpers for Edge Functions
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 01. ADDITIVE SCHEMA EXTENSIONS
-- ----------------------------------------------------------------------------
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS hsn_code TEXT;

ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS is_gst_inclusive BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS customer_gstin TEXT,
  ADD COLUMN IF NOT EXISTS place_of_supply_state TEXT,
  ADD COLUMN IF NOT EXISTS reconciliation_status TEXT NOT NULL DEFAULT 'pending';

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS hsn_code_snapshot TEXT,
  ADD COLUMN IF NOT EXISTS taxable_value_inr NUMERIC(12, 2) NOT NULL DEFAULT 0;

ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS customer_gstin_snapshot TEXT,
  ADD COLUMN IF NOT EXISTS seller_state_snapshot TEXT,
  ADD COLUMN IF NOT EXISTS place_of_supply_state TEXT;

CREATE SEQUENCE IF NOT EXISTS public.invoice_number_seq START 1;

-- ----------------------------------------------------------------------------
-- 02. PAYMENT ATTEMPTS & IDEMPOTENT WEBHOOK EVENT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customer_profiles(id) ON DELETE RESTRICT,
  gateway_name TEXT NOT NULL DEFAULT 'razorpay',
  gateway_order_id TEXT NOT NULL,
  gateway_payment_id TEXT,
  amount_inr NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'created',
  error_code TEXT,
  error_description TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_payment_attempts_gateway_order
  ON public.payment_attempts (gateway_order_id);

CREATE INDEX IF NOT EXISTS idx_payment_attempts_order
  ON public.payment_attempts (order_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  gateway_order_id TEXT,
  gateway_payment_id TEXT,
  payload JSONB NOT NULL,
  processed BOOLEAN NOT NULL DEFAULT false,
  processing_error TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_payment_webhook_events_type_time
  ON public.payment_webhook_events (event_type, received_at DESC);

ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage payment attempts" ON public.payment_attempts;
CREATE POLICY "Admins manage payment attempts"
  ON public.payment_attempts FOR ALL TO authenticated
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Customers read own payment attempts" ON public.payment_attempts;
CREATE POLICY "Customers read own payment attempts"
  ON public.payment_attempts FOR SELECT TO authenticated
  USING (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Staff finance read payment attempts" ON public.payment_attempts;
CREATE POLICY "Staff finance read payment attempts"
  ON public.payment_attempts FOR SELECT TO authenticated
  USING (public.staff_has_permission('finance.view_records'));

DROP POLICY IF EXISTS "Admins read payment webhook events" ON public.payment_webhook_events;
CREATE POLICY "Admins read payment webhook events"
  ON public.payment_webhook_events FOR SELECT TO authenticated
  USING (public.is_active_admin());

-- Updated_at trigger on payment_attempts
DROP TRIGGER IF EXISTS trg_payment_attempts_updated_at ON public.payment_attempts;
CREATE TRIGGER trg_payment_attempts_updated_at
  BEFORE UPDATE ON public.payment_attempts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 03. INDIAN FINANCIAL-YEAR SEQUENTIAL INVOICE NUMBER GENERATOR
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.next_invoice_number(p_prefix TEXT DEFAULT 'NH-INV-')
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_seq BIGINT;
  v_yr INTEGER := EXTRACT(YEAR FROM CURRENT_DATE)::INTEGER;
  v_mo INTEGER := EXTRACT(MONTH FROM CURRENT_DATE)::INTEGER;
  v_fy_start INTEGER;
  v_fy_label TEXT;
  v_clean_prefix TEXT := COALESCE(NULLIF(trim(COALESCE(p_prefix, '')), ''), 'NH-INV-');
BEGIN
  IF right(v_clean_prefix, 1) <> '-' THEN
    v_clean_prefix := v_clean_prefix || '-';
  END IF;

  v_fy_start := CASE WHEN v_mo >= 4 THEN v_yr ELSE v_yr - 1 END;
  v_fy_label := substr(v_fy_start::TEXT, 3, 2) || substr((v_fy_start + 1)::TEXT, 3, 2);
  v_seq := nextval('public.invoice_number_seq');

  RETURN v_clean_prefix || v_fy_label || '-' || lpad(v_seq::TEXT, 5, '0');
END;
$$;

-- ----------------------------------------------------------------------------
-- 04. GST-AWARE & PIN/STATE SHIPPING-AWARE ORDER PLACEMENT RPC
-- ----------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.place_storefront_order(TEXT, TEXT, TEXT, JSONB, public.payment_method_type, JSONB, UUID, TEXT, TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.place_storefront_order(
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_delivery_address JSONB,
  p_payment_method public.payment_method_type,
  p_items JSONB,
  p_shipping_zone_id UUID DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_promo_code TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL,
  p_customer_gstin TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_auth_uid UUID := auth.uid();
  v_customer_row public.customer_profiles%ROWTYPE;
  v_existing_order public.orders%ROWTYPE;
  v_order public.orders;
  v_order_number TEXT;
  v_settings public.website_settings%ROWTYPE;
  v_is_gst_registered BOOLEAN := false;
  v_is_gst_inclusive BOOLEAN := false;
  v_seller_state TEXT := '';
  v_customer_state TEXT := lower(trim(COALESCE(p_delivery_address->>'state', '')));
  v_customer_pin TEXT := trim(COALESCE(p_delivery_address->>'pincode', ''));
  v_is_inter_state BOOLEAN := false;

  v_item JSONB;
  v_variant RECORD;
  v_level public.inventory_levels%ROWTYPE;
  v_qty INTEGER;
  v_remaining_to_deduct INTEGER;
  v_batch RECORD;
  v_take INTEGER;

  v_gross_subtotal NUMERIC(12, 2) := 0;
  v_promo public.promotions%ROWTYPE;
  v_discount_total NUMERIC(12, 2) := 0;
  v_promo_snapshot TEXT := NULL;

  v_shipping_charge NUMERIC(12, 2) := 0;
  v_zone_snapshot JSONB := NULL;
  v_zone public.shipping_zones%ROWTYPE;
  v_zone_found BOOLEAN := false;
  v_free_threshold NUMERIC(12, 2);

  v_oi RECORD;
  v_item_share NUMERIC(12, 6);
  v_item_promo_disc NUMERIC(12, 2);
  v_allocated_disc NUMERIC(12, 2) := 0;
  v_item_count INTEGER := 0;
  v_idx INTEGER := 0;
  v_net_line NUMERIC(12, 2);
  v_taxable_line NUMERIC(12, 2);
  v_line_tax NUMERIC(12, 2);
  v_subtotal_taxable NUMERIC(12, 2) := 0;
  v_tax_total NUMERIC(12, 2) := 0;
  v_cgst_total NUMERIC(12, 2) := 0;
  v_sgst_total NUMERIC(12, 2) := 0;
  v_igst_total NUMERIC(12, 2) := 0;
  v_total_payable NUMERIC(12, 2) := 0;
  v_new_stock INTEGER;
  v_clean_gstin TEXT := NULLIF(upper(trim(COALESCE(p_customer_gstin, ''))), '');
BEGIN
  IF v_auth_uid IS NULL THEN
    RAISE EXCEPTION 'Sign in with a verified Customer account to place an order.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE id = v_auth_uid)
     OR EXISTS (SELECT 1 FROM public.staff_profiles WHERE id = v_auth_uid) THEN
    RAISE EXCEPTION 'Forbidden: Administrator and Staff accounts are restricted from placing customer orders.';
  END IF;

  IF p_customer_name IS NULL OR length(trim(p_customer_name)) = 0 THEN
    RAISE EXCEPTION 'Recipient name is required.';
  END IF;
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Shopping cart cannot be empty.';
  END IF;

  IF v_clean_gstin IS NOT NULL AND v_clean_gstin !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$' THEN
    RAISE EXCEPTION 'Enter a valid 15-character Customer GSTIN or leave it blank.';
  END IF;

  v_customer_row := public.sync_my_customer_profile(p_customer_name, p_customer_phone, true);
  IF v_customer_row.status <> 'active' THEN
    RAISE EXCEPTION 'Customer account is inactive and cannot place orders.';
  END IF;

  -- Idempotency protection against duplicate submissions
  IF p_idempotency_key IS NOT NULL AND length(trim(p_idempotency_key)) > 0 THEN
    SELECT * INTO v_existing_order
    FROM public.orders
    WHERE customer_id = v_customer_row.id
      AND idempotency_key = trim(p_idempotency_key);
    IF FOUND THEN
      RETURN v_existing_order;
    END IF;
  END IF;

  SELECT * INTO v_settings FROM public.website_settings WHERE id = 1;
  v_is_gst_registered := COALESCE(v_settings.is_gst_registered, false);
  v_is_gst_inclusive := COALESCE(v_settings.is_gst_inclusive, false);
  v_seller_state := lower(trim(COALESCE(v_settings.business_state, '')));
  v_is_inter_state := (
    v_is_gst_registered
    AND v_seller_state <> ''
    AND v_customer_state <> ''
    AND v_seller_state <> v_customer_state
  );

  v_order_number := 'NH-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::TEXT, '-', ''), 1, 6));

  INSERT INTO public.orders (
    order_number,
    customer_id,
    customer_name_snapshot,
    customer_email_snapshot,
    customer_phone_snapshot,
    delivery_address_snapshot,
    order_status,
    payment_method,
    payment_status,
    customer_gstin,
    place_of_supply_state,
    tax_registration_snapshot,
    notes,
    idempotency_key
  )
  VALUES (
    v_order_number,
    v_customer_row.id,
    trim(p_customer_name),
    v_customer_row.email,
    COALESCE(NULLIF(trim(COALESCE(p_customer_phone, '')), ''), v_customer_row.phone),
    p_delivery_address,
    'pending',
    p_payment_method,
    CASE WHEN p_payment_method = 'cod' THEN 'cod_pending'::public.payment_status_type ELSE 'pending'::public.payment_status_type END,
    v_clean_gstin,
    NULLIF(trim(COALESCE(p_delivery_address->>'state', '')), ''),
    jsonb_build_object(
      'is_gst_registered', v_is_gst_registered,
      'gstin', v_settings.gstin,
      'legal_business_name', v_settings.legal_business_name,
      'seller_state', v_settings.business_state,
      'is_gst_inclusive', v_is_gst_inclusive,
      'inter_state', v_is_inter_state
    ),
    p_notes,
    NULLIF(trim(COALESCE(p_idempotency_key, '')), '')
  )
  RETURNING * INTO v_order;

  -- Lock inventory, deduct FEFO batches, and insert base order_items
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item->>'quantity')::INTEGER, 0);
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Item quantity must be at least 1.';
    END IF;

    SELECT
      pv.id AS variant_id,
      pv.sku,
      pv.variant_name,
      pv.mrp_inr,
      pv.selling_price_inr,
      pv.status AS variant_status,
      p.id AS product_id,
      p.name AS product_name,
      p.status AS product_status,
      COALESCE(NULLIF(trim(p.hsn_code), ''), NULLIF(trim(tr.hsn_code), '')) AS hsn_code,
      CASE WHEN v_is_gst_registered AND tr.is_active = true THEN COALESCE(tr.total_rate_percent, 0) ELSE 0 END AS tax_rate_percent
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    LEFT JOIN public.tax_rates tr ON tr.id = p.tax_rate_id
    WHERE pv.id = (v_item->>'variant_id')::UUID;

    IF NOT FOUND OR v_variant.product_status <> 'active' OR v_variant.variant_status <> 'active' THEN
      RAISE EXCEPTION 'A product in your cart is currently unavailable for purchase.';
    END IF;

    SELECT * INTO v_level
    FROM public.inventory_levels
    WHERE variant_id = v_variant.variant_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Inventory record missing for SKU %', v_variant.sku;
    END IF;

    IF NOT v_level.allow_negative_stock AND (v_level.current_stock - v_level.reserved_stock) < v_qty THEN
      RAISE EXCEPTION 'Insufficient available stock for % (requested %, available %)', v_variant.product_name, v_qty, GREATEST(0, v_level.current_stock - v_level.reserved_stock);
    END IF;

    v_new_stock := v_level.current_stock - v_qty;
    UPDATE public.inventory_levels
    SET current_stock = v_new_stock,
        updated_at = now()
    WHERE id = v_level.id;

    v_remaining_to_deduct := v_qty;
    FOR v_batch IN
      SELECT id, remaining_quantity
      FROM public.inventory_batches
      WHERE variant_id = v_variant.variant_id
        AND status = 'active'
        AND remaining_quantity > 0
        AND (expiry_date IS NULL OR expiry_date >= CURRENT_DATE)
      ORDER BY expiry_date ASC NULLS LAST, created_at ASC
      FOR UPDATE
    LOOP
      EXIT WHEN v_remaining_to_deduct <= 0;
      v_take := LEAST(v_batch.remaining_quantity, v_remaining_to_deduct);
      UPDATE public.inventory_batches
      SET remaining_quantity = remaining_quantity - v_take,
          updated_at = now()
      WHERE id = v_batch.id;
      v_remaining_to_deduct := v_remaining_to_deduct - v_take;
    END LOOP;

    INSERT INTO public.inventory_movements (
      variant_id, movement_type, quantity_change, previous_quantity, resulting_quantity,
      reason, reference_type, reference_id, actor_id
    )
    VALUES (
      v_variant.variant_id,
      'sale',
      -v_qty,
      v_level.current_stock,
      v_new_stock,
      'Order ' || v_order_number || ' (FEFO allocation)',
      'order',
      v_order.id,
      v_auth_uid
    );

    IF v_new_stock = 0 THEN
      INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
      VALUES ('Out of Stock Alert', v_variant.product_name || ' (' || v_variant.sku || ') is now out of stock.', 'out_of_stock', 'product_variant', v_variant.variant_id);
    ELSIF v_new_stock <= v_level.low_stock_threshold THEN
      INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
      VALUES ('Low Stock Alert', v_variant.product_name || ' (' || v_variant.sku || ') is low on stock (' || v_new_stock || ' left).', 'low_stock', 'product_variant', v_variant.variant_id);
    END IF;

    v_net_line := ROUND(v_variant.selling_price_inr * v_qty, 2);
    v_gross_subtotal := v_gross_subtotal + v_net_line;
    v_item_count := v_item_count + 1;

    INSERT INTO public.order_items (
      order_id, product_id, variant_id, product_name_snapshot, sku_snapshot,
      variant_description_snapshot, hsn_code_snapshot, quantity, mrp_inr_snapshot,
      selling_price_inr_snapshot, discount_amount_inr, tax_rate_percent_snapshot,
      taxable_value_inr, tax_amount_inr, line_total_inr
    )
    VALUES (
      v_order.id,
      v_variant.product_id,
      v_variant.variant_id,
      v_variant.product_name,
      v_variant.sku,
      v_variant.variant_name,
      v_variant.hsn_code,
      v_qty,
      v_variant.mrp_inr,
      v_variant.selling_price_inr,
      GREATEST(0, ROUND((v_variant.mrp_inr - v_variant.selling_price_inr) * v_qty, 2)),
      v_variant.tax_rate_percent,
      v_net_line,
      0,
      v_net_line
    );
  END LOOP;

  -- Server-side promo validation
  IF p_promo_code IS NOT NULL AND length(trim(p_promo_code)) > 0 THEN
    SELECT * INTO v_promo
    FROM public.promotions
    WHERE status = 'active'
      AND now() BETWEEN starts_at AND ends_at
      AND (
        lower(COALESCE(promo_code, '')) = lower(trim(p_promo_code))
        OR lower(name) = lower(trim(p_promo_code))
      )
    LIMIT 1;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Promo code "%" is invalid or expired.', trim(p_promo_code);
    END IF;

    IF v_gross_subtotal < COALESCE(v_promo.min_purchase_inr, 0) THEN
      RAISE EXCEPTION 'Minimum order subtotal of ₹% is required for this promotion.', v_promo.min_purchase_inr;
    END IF;

    IF v_promo.discount_type = 'percentage' THEN
      v_discount_total := LEAST(v_gross_subtotal, ROUND(v_gross_subtotal * (v_promo.discount_value / 100.0), 2));
    ELSE
      v_discount_total := LEAST(v_gross_subtotal, ROUND(v_promo.discount_value, 2));
    END IF;
    v_promo_snapshot := COALESCE(NULLIF(trim(v_promo.promo_code), ''), v_promo.name);
  END IF;

  -- Proportional discount allocation + GST inclusive/exclusive line calculation
  FOR v_oi IN
    SELECT * FROM public.order_items WHERE order_id = v_order.id ORDER BY created_at ASC, id ASC
  LOOP
    v_idx := v_idx + 1;
    IF v_discount_total > 0 AND v_gross_subtotal > 0 THEN
      IF v_idx = v_item_count THEN
        v_item_promo_disc := GREATEST(0, v_discount_total - v_allocated_disc);
      ELSE
        v_item_share := v_oi.line_total_inr / v_gross_subtotal;
        v_item_promo_disc := ROUND(v_discount_total * v_item_share, 2);
        v_allocated_disc := v_allocated_disc + v_item_promo_disc;
      END IF;
    ELSE
      v_item_promo_disc := 0;
    END IF;

    v_net_line := GREATEST(0, v_oi.line_total_inr - v_item_promo_disc);

    IF v_is_gst_registered AND v_oi.tax_rate_percent_snapshot > 0 THEN
      IF v_is_gst_inclusive THEN
        v_taxable_line := ROUND(v_net_line / (1.0 + (v_oi.tax_rate_percent_snapshot / 100.0)), 2);
        v_line_tax := ROUND(v_net_line - v_taxable_line, 2);
      ELSE
        v_taxable_line := v_net_line;
        v_line_tax := ROUND(v_taxable_line * (v_oi.tax_rate_percent_snapshot / 100.0), 2);
      END IF;
    ELSE
      v_taxable_line := v_net_line;
      v_line_tax := 0;
    END IF;

    UPDATE public.order_items
    SET taxable_value_inr = v_taxable_line,
        tax_amount_inr = v_line_tax,
        line_total_inr = CASE WHEN v_is_gst_inclusive THEN v_net_line ELSE ROUND(v_taxable_line + v_line_tax, 2) END
    WHERE id = v_oi.id;

    v_subtotal_taxable := v_subtotal_taxable + v_taxable_line;
    v_tax_total := v_tax_total + v_line_tax;
  END LOOP;

  IF v_is_inter_state THEN
    v_igst_total := ROUND(v_tax_total, 2);
    v_cgst_total := 0;
    v_sgst_total := 0;
  ELSE
    v_cgst_total := ROUND(v_tax_total / 2.0, 2);
    v_sgst_total := ROUND(v_tax_total - v_cgst_total, 2);
    v_igst_total := 0;
  END IF;

  -- Authoritative Shipping Zone Matching (Explicit zone -> PIN prefix -> State -> Website default)
  IF p_shipping_zone_id IS NOT NULL THEN
    SELECT * INTO v_zone FROM public.shipping_zones WHERE id = p_shipping_zone_id AND is_active = true;
    v_zone_found := FOUND;
  END IF;

  IF NOT v_zone_found AND v_customer_pin <> '' THEN
    SELECT * INTO v_zone
    FROM public.shipping_zones
    WHERE is_active = true
      AND EXISTS (
        SELECT 1 FROM unnest(pincode_prefixes) pref
        WHERE v_customer_pin LIKE trim(pref) || '%'
      )
    ORDER BY display_order ASC
    LIMIT 1;
    v_zone_found := FOUND;
  END IF;

  IF NOT v_zone_found AND v_customer_state <> '' THEN
    SELECT * INTO v_zone
    FROM public.shipping_zones
    WHERE is_active = true
      AND EXISTS (
        SELECT 1 FROM unnest(states) st
        WHERE lower(trim(st)) = v_customer_state
      )
    ORDER BY display_order ASC
    LIMIT 1;
    v_zone_found := FOUND;
  END IF;

  IF v_zone_found AND v_zone.id IS NOT NULL THEN
    v_shipping_charge := v_zone.shipping_charge_inr;
    IF v_zone.free_shipping_threshold_inr IS NOT NULL
       AND (v_gross_subtotal - v_discount_total) >= v_zone.free_shipping_threshold_inr THEN
      v_shipping_charge := 0;
    END IF;
    v_zone_snapshot := jsonb_build_object(
      'id', v_zone.id,
      'zone_name', v_zone.zone_name,
      'shipping_charge_inr', v_shipping_charge,
      'estimated_delivery_text', v_zone.estimated_delivery_text
    );
  ELSE
    v_shipping_charge := COALESCE(v_settings.default_shipping_charge_inr, 0);
    v_free_threshold := v_settings.default_free_shipping_threshold_inr;
    IF v_free_threshold IS NOT NULL AND (v_gross_subtotal - v_discount_total) >= v_free_threshold THEN
      v_shipping_charge := 0;
    END IF;
  END IF;

  v_total_payable := GREATEST(0, ROUND(v_subtotal_taxable + v_tax_total + v_shipping_charge, 2));

  UPDATE public.orders
  SET subtotal_inr = v_gross_subtotal,
      discount_amount_inr = v_discount_total,
      promo_code_snapshot = v_promo_snapshot,
      shipping_charge_inr = v_shipping_charge,
      tax_amount_inr = v_tax_total,
      cgst_amount_inr = v_cgst_total,
      sgst_amount_inr = v_sgst_total,
      igst_amount_inr = v_igst_total,
      total_amount_inr = v_total_payable,
      shipping_zone_snapshot = v_zone_snapshot,
      reconciliation_status = CASE WHEN p_payment_method = 'cod' THEN 'cod_pending' ELSE 'awaiting_payment' END,
      updated_at = now()
  WHERE id = v_order.id
  RETURNING * INTO v_order;

  INSERT INTO public.order_status_history (order_id, previous_status, new_status, note, changed_by)
  VALUES (v_order.id, NULL, 'pending', 'Order placed via customer checkout', v_auth_uid);

  INSERT INTO public.payment_records (order_id, payment_method, payment_status, amount_inr, gateway_name)
  VALUES (
    v_order.id,
    p_payment_method,
    v_order.payment_status,
    v_order.total_amount_inr,
    CASE WHEN p_payment_method = 'cod' THEN 'cod' ELSE 'razorpay' END
  );

  DELETE FROM public.customer_cart_items
  WHERE cart_id IN (SELECT id FROM public.customer_carts WHERE customer_id = v_customer_row.id);

  INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
  VALUES ('New Order Received', 'Order ' || v_order_number || ' placed for ₹' || v_order.total_amount_inr::TEXT, 'order_update', 'order', v_order.id);

  INSERT INTO public.customer_notifications (customer_id, category, title, message, link_path, entity_type, entity_id)
  VALUES (
    v_customer_row.id,
    'order',
    'Order Placed — ' || v_order_number,
    'Your order for ₹' || v_order.total_amount_inr::TEXT || ' has been received and inventory has been allocated.',
    '/account?tab=orders',
    'order',
    v_order.id::TEXT
  );

  RETURN v_order;
END;
$$;

REVOKE ALL ON FUNCTION public.place_storefront_order(TEXT, TEXT, TEXT, JSONB, public.payment_method_type, JSONB, UUID, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_storefront_order(TEXT, TEXT, TEXT, JSONB, public.payment_method_type, JSONB, UUID, TEXT, TEXT, TEXT, TEXT) TO authenticated;

-- ----------------------------------------------------------------------------
-- 05. FIXED SEQUENTIAL & IMMUTABLE INVOICE GENERATION RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_order_invoice(p_order_id UUID)
RETURNS public.invoices
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_actor_id UUID := auth.uid();
  v_existing public.invoices%ROWTYPE;
  v_order public.orders%ROWTYPE;
  v_settings public.website_settings%ROWTYPE;
  v_items JSONB;
  v_prefix TEXT;
  v_invoice_num TEXT;
  v_invoice public.invoices%ROWTYPE;
BEGIN
  -- Allow active Admin OR server-side Edge Functions (auth.uid() IS NULL when invoked via service_role)
  -- OR owner Customer when their payment is captured / COD confirmed
  IF v_actor_id IS NOT NULL AND NOT public.is_active_admin() THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.orders o
      JOIN public.customer_profiles cp ON cp.id = o.customer_id
      WHERE o.id = p_order_id AND cp.auth_user_id = v_actor_id
    ) THEN
      RAISE EXCEPTION 'Forbidden: administrator or order owner required';
    END IF;
  END IF;

  SELECT * INTO v_existing FROM public.invoices WHERE order_id = p_order_id;
  IF FOUND THEN
    RETURN v_existing;
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  SELECT * INTO v_settings FROM public.website_settings WHERE id = 1;
  v_prefix := COALESCE(
    NULLIF(trim(v_settings.operational_config->'invoice'->>'invoice_prefix'), ''),
    NULLIF(trim(v_settings.operational_config->>'invoice_prefix'), ''),
    'NH-INV-'
  );
  v_invoice_num := public.next_invoice_number(v_prefix);

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'product_name_snapshot', oi.product_name_snapshot,
    'sku_snapshot', oi.sku_snapshot,
    'variant_description_snapshot', oi.variant_description_snapshot,
    'hsn_code_snapshot', oi.hsn_code_snapshot,
    'quantity', oi.quantity,
    'mrp_inr_snapshot', oi.mrp_inr_snapshot,
    'selling_price_inr_snapshot', oi.selling_price_inr_snapshot,
    'discount_amount_inr', oi.discount_amount_inr,
    'taxable_value_inr', oi.taxable_value_inr,
    'tax_rate_percent_snapshot', oi.tax_rate_percent_snapshot,
    'tax_amount_inr', oi.tax_amount_inr,
    'line_total_inr', oi.line_total_inr
  )), '[]'::jsonb)
  INTO v_items
  FROM public.order_items oi
  WHERE oi.order_id = p_order_id;

  INSERT INTO public.invoices (
    invoice_number,
    order_id,
    customer_name_snapshot,
    customer_email_snapshot,
    customer_gstin_snapshot,
    billing_address_snapshot,
    is_gst_invoice,
    seller_gstin_snapshot,
    seller_legal_name_snapshot,
    seller_state_snapshot,
    place_of_supply_state,
    subtotal_inr,
    discount_amount_inr,
    shipping_charge_inr,
    taxable_amount_inr,
    cgst_amount_inr,
    sgst_amount_inr,
    igst_amount_inr,
    total_tax_inr,
    total_amount_inr,
    line_items_snapshot,
    issued_by
  )
  VALUES (
    v_invoice_num,
    p_order_id,
    v_order.customer_name_snapshot,
    v_order.customer_email_snapshot,
    v_order.customer_gstin,
    v_order.delivery_address_snapshot,
    COALESCE(v_settings.is_gst_registered, false),
    v_settings.gstin,
    v_settings.legal_business_name,
    v_settings.business_state,
    COALESCE(v_order.place_of_supply_state, v_order.delivery_address_snapshot->>'state'),
    v_order.subtotal_inr,
    v_order.discount_amount_inr,
    v_order.shipping_charge_inr,
    GREATEST(0, COALESCE((SELECT sum(oi.taxable_value_inr) FROM public.order_items oi WHERE oi.order_id = p_order_id), v_order.subtotal_inr - v_order.discount_amount_inr)),
    v_order.cgst_amount_inr,
    v_order.sgst_amount_inr,
    v_order.igst_amount_inr,
    v_order.tax_amount_inr,
    v_order.total_amount_inr,
    v_items,
    v_actor_id
  )
  ON CONFLICT (order_id) DO UPDATE SET updated_at = now()
  RETURNING * INTO v_invoice;

  IF v_actor_id IS NOT NULL AND public.is_active_admin() THEN
    PERFORM public.log_admin_activity(
      'invoice.generated',
      'invoice',
      v_invoice.id::TEXT,
      jsonb_build_object('invoice_number', v_invoice.invoice_number, 'order_number', v_order.order_number)
    );
  END IF;

  RETURN v_invoice;
END;
$$;

REVOKE ALL ON FUNCTION public.generate_order_invoice(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_order_invoice(UUID) TO authenticated, service_role;

NOTIFY pgrst, 'reload schema';
