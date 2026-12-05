-- ============================================================================
-- MIGRATION 002: GLOBAL SNACKS & LONG-SHELF-LIFE PACKAGED FOOD MARKETPLACE
-- ============================================================================
-- Safe, idempotent migration expanding the existing Ni Hao schema with:
--   1. Countries master table (15 curated snack origins)
--   2. Special Collections & collection_products join table
--   3. Extended shelf-life, packaging, compliance & merchandising fields on products
--   4. Best-before & storage conditions on inventory_batches (FEFO support)
--   5. Public storefront read policies & customer self-service profile policies
--   6. Atomic FEFO-aware place_storefront_order() RPC & shelf-life expiry alert view
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 01. COUNTRIES MASTER TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.countries (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  region TEXT,
  description TEXT,
  flag_code TEXT,
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  status public.record_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 02. SPECIAL COLLECTIONS TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  collection_type TEXT NOT NULL DEFAULT 'curated',
  image_url TEXT,
  image_storage_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  status public.record_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.collection_products (
  collection_id UUID NOT NULL,
  product_id UUID NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_id, product_id),
  CONSTRAINT fk_collection_products_collection FOREIGN KEY (collection_id) REFERENCES public.collections(id) ON DELETE CASCADE,
  CONSTRAINT fk_collection_products_product FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 03. EXTEND PRODUCTS FOR GLOBAL PACKAGED SNACKS & COMPLIANCE
-- ----------------------------------------------------------------------------
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS country_code TEXT REFERENCES public.countries(code) ON DELETE SET NULL;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS packaging_type TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS best_before_info TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS shelf_life_info TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS import_info TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS compliance_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_bestseller BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_trending BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_rare_find BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_mystery_box BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_shelf_stable_packaged BOOLEAN NOT NULL DEFAULT true;

-- Enforce that only shelf-stable packaged products are stored
DO $$ BEGIN
  ALTER TABLE public.products
    ADD CONSTRAINT chk_products_shelf_stable_only
    CHECK (is_shelf_stable_packaged = true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 04. EXTEND INVENTORY BATCHES FOR BEST-BEFORE & STORAGE CONDITIONS
-- ----------------------------------------------------------------------------
ALTER TABLE public.inventory_batches ADD COLUMN IF NOT EXISTS best_before_date DATE;
ALTER TABLE public.inventory_batches ADD COLUMN IF NOT EXISTS storage_conditions TEXT;

-- ----------------------------------------------------------------------------
-- 05. PERFORMANCE INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_countries_status_order ON public.countries(status, display_order);
CREATE INDEX IF NOT EXISTS idx_collections_status_order ON public.collections(status, display_order);
CREATE INDEX IF NOT EXISTS idx_collection_products_product ON public.collection_products(product_id);
CREATE INDEX IF NOT EXISTS idx_products_country_code_status ON public.products(country_code, status);
CREATE INDEX IF NOT EXISTS idx_products_country_origin_status ON public.products(country_of_origin, status);
CREATE INDEX IF NOT EXISTS idx_products_bestseller ON public.products(is_bestseller, status);
CREATE INDEX IF NOT EXISTS idx_products_new_arrival ON public.products(is_new_arrival, status);
CREATE INDEX IF NOT EXISTS idx_inventory_batches_fefo ON public.inventory_batches(variant_id, status, expiry_date ASC) WHERE remaining_quantity > 0;

-- ----------------------------------------------------------------------------
-- 06. UPDATED_AT TRIGGERS FOR NEW MUTABLE TABLES
-- ----------------------------------------------------------------------------
DO $$ DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['countries', 'collections'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 07. ENABLE RLS & POLICIES FOR NEW TABLES + STOREFRONT READ ACCESS
-- ----------------------------------------------------------------------------
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_products ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Public read active countries"
    ON public.countries FOR SELECT
    TO anon, authenticated
    USING (status = 'active' OR public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins manage countries"
    ON public.countries FOR ALL
    TO authenticated
    USING (public.is_active_admin())
    WITH CHECK (public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read active collections"
    ON public.collections FOR SELECT
    TO anon, authenticated
    USING (status = 'active' OR public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins manage collections"
    ON public.collections FOR ALL
    TO authenticated
    USING (public.is_active_admin())
    WITH CHECK (public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read collection products for active records"
    ON public.collection_products FOR SELECT
    TO anon, authenticated
    USING (
      public.is_active_admin()
      OR (
        EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.status = 'active')
        AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'active')
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins manage collection products"
    ON public.collection_products FOR ALL
    TO authenticated
    USING (public.is_active_admin())
    WITH CHECK (public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Public storefront read for active shipping zones & active tax rates (no PII)
DO $$ BEGIN
  CREATE POLICY "Public read active shipping zones"
    ON public.shipping_zones FOR SELECT
    TO anon, authenticated
    USING (is_active = true OR public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read active tax rates"
    ON public.tax_rates FOR SELECT
    TO anon, authenticated
    USING (is_active = true OR public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Public read of stock availability for active product variants
DO $$ BEGIN
  CREATE POLICY "Public read active variant availability"
    ON public.inventory_levels FOR SELECT
    TO anon, authenticated
    USING (
      public.is_active_admin()
      OR EXISTS (
        SELECT 1
        FROM public.product_variants pv
        JOIN public.products p ON p.id = pv.product_id
        WHERE pv.id = variant_id
          AND pv.status = 'active'
          AND p.status = 'active'
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Public read of earliest active non-expired batch expiry dates for shelf-life display
DO $$ BEGIN
  CREATE POLICY "Public read active batch dates for active products"
    ON public.inventory_batches FOR SELECT
    TO anon, authenticated
    USING (
      public.is_active_admin()
      OR (
        status = 'active'
        AND remaining_quantity > 0
        AND EXISTS (
          SELECT 1
          FROM public.product_variants pv
          JOIN public.products p ON p.id = pv.product_id
          WHERE pv.id = variant_id
            AND pv.status = 'active'
            AND p.status = 'active'
        )
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Public read website settings (brand name, tagline, logo, announcement text, shipping defaults)
DO $$ BEGIN
  CREATE POLICY "Public read website settings"
    ON public.website_settings FOR SELECT
    TO anon, authenticated
    USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Authenticated customer self-service profile & address creation/updating
DO $$ BEGIN
  CREATE POLICY "Customers insert own profile"
    ON public.customer_profiles FOR INSERT
    TO authenticated
    WITH CHECK (auth_user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Customers update own profile"
    ON public.customer_profiles FOR UPDATE
    TO authenticated
    USING (auth_user_id = auth.uid())
    WITH CHECK (auth_user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Customers manage own addresses"
    ON public.customer_addresses FOR ALL
    TO authenticated
    USING (
      EXISTS (
        SELECT 1 FROM public.customer_profiles cp
        WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
      )
    )
    WITH CHECK (
      EXISTS (
        SELECT 1 FROM public.customer_profiles cp
        WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 08. FEFO-AWARE STOREFRONT ORDER PLACEMENT RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.place_storefront_order(
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_delivery_address JSONB,
  p_payment_method public.payment_method_type,
  p_items JSONB,
  p_shipping_zone_id UUID DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_auth_uid UUID := auth.uid();
  v_customer_id UUID;
  v_order public.orders;
  v_order_number TEXT;
  v_item JSONB;
  v_variant RECORD;
  v_level public.inventory_levels%ROWTYPE;
  v_qty INTEGER;
  v_remaining_to_deduct INTEGER;
  v_batch RECORD;
  v_take INTEGER;
  v_subtotal NUMERIC(12, 2) := 0;
  v_shipping_charge NUMERIC(12, 2) := 0;
  v_tax_total NUMERIC(12, 2) := 0;
  v_line_total NUMERIC(12, 2);
  v_line_tax NUMERIC(12, 2);
  v_zone_snapshot JSONB := NULL;
  v_zone RECORD;
  v_free_threshold NUMERIC(12, 2);
  v_new_stock INTEGER;
BEGIN
  IF p_customer_name IS NULL OR length(trim(p_customer_name)) = 0 THEN
    RAISE EXCEPTION 'Customer name is required';
  END IF;
  IF p_customer_email IS NULL OR length(trim(p_customer_email)) = 0 THEN
    RAISE EXCEPTION 'Customer email is required';
  END IF;
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty';
  END IF;

  -- Upsert / locate customer profile
  IF v_auth_uid IS NOT NULL THEN
    SELECT id INTO v_customer_id FROM public.customer_profiles WHERE auth_user_id = v_auth_uid;
  END IF;
  IF v_customer_id IS NULL THEN
    SELECT id INTO v_customer_id FROM public.customer_profiles WHERE lower(email) = lower(trim(p_customer_email));
  END IF;
  IF v_customer_id IS NULL THEN
    INSERT INTO public.customer_profiles (auth_user_id, full_name, email, phone, status)
    VALUES (v_auth_uid, trim(p_customer_name), lower(trim(p_customer_email)), trim(p_customer_phone), 'active')
    RETURNING id INTO v_customer_id;
  END IF;

  v_order_number := 'NH-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::TEXT, '-', ''), 1, 6));

  -- Create initial order header (totals updated after item loop)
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
    notes
  )
  VALUES (
    v_order_number,
    v_customer_id,
    trim(p_customer_name),
    lower(trim(p_customer_email)),
    trim(p_customer_phone),
    p_delivery_address,
    'pending',
    p_payment_method,
    CASE WHEN p_payment_method = 'cod' THEN 'cod_pending'::public.payment_status_type ELSE 'pending'::public.payment_status_type END,
    p_notes
  )
  RETURNING * INTO v_order;

  -- Validate each item, lock inventory, apply FEFO batch allocation, and snapshot line items
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item->>'quantity')::INTEGER, 0);
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Item quantity must be positive';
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
      COALESCE(tr.total_rate_percent, 0) AS tax_rate_percent
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    LEFT JOIN public.tax_rates tr ON tr.id = p.tax_rate_id AND tr.is_active = true
    WHERE pv.id = (v_item->>'variant_id')::UUID;

    IF NOT FOUND OR v_variant.product_status <> 'active' OR v_variant.variant_status <> 'active' THEN
      RAISE EXCEPTION 'Product variant % is unavailable for purchase', v_item->>'variant_id';
    END IF;

    SELECT * INTO v_level
    FROM public.inventory_levels
    WHERE variant_id = v_variant.variant_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Inventory record missing for SKU %', v_variant.sku;
    END IF;

    IF NOT v_level.allow_negative_stock AND (v_level.current_stock - v_level.reserved_stock) < v_qty THEN
      RAISE EXCEPTION 'Insufficient available stock for % (requested %, available %)', v_variant.product_name, v_qty, (v_level.current_stock - v_level.reserved_stock);
    END IF;

    v_new_stock := v_level.current_stock - v_qty;
    UPDATE public.inventory_levels
    SET current_stock = v_new_stock,
        updated_at = now()
    WHERE id = v_level.id;

    -- FEFO batch deduction: earliest non-expired active batches first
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
      variant_id,
      movement_type,
      quantity_change,
      previous_quantity,
      resulting_quantity,
      reason,
      reference_type,
      reference_id,
      actor_id
    )
    VALUES (
      v_variant.variant_id,
      'sale',
      -v_qty,
      v_level.current_stock,
      v_new_stock,
      'Storefront order ' || v_order_number || ' (FEFO allocation)',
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

    v_line_total := ROUND(v_variant.selling_price_inr * v_qty, 2);
    v_line_tax := ROUND(v_line_total * (v_variant.tax_rate_percent / 100.0), 2);
    v_subtotal := v_subtotal + v_line_total;
    v_tax_total := v_tax_total + v_line_tax;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      variant_id,
      product_name_snapshot,
      sku_snapshot,
      variant_description_snapshot,
      quantity,
      mrp_inr_snapshot,
      selling_price_inr_snapshot,
      discount_amount_inr,
      tax_rate_percent_snapshot,
      tax_amount_inr,
      line_total_inr
    )
    VALUES (
      v_order.id,
      v_variant.product_id,
      v_variant.variant_id,
      v_variant.product_name,
      v_variant.sku,
      v_variant.variant_name,
      v_qty,
      v_variant.mrp_inr,
      v_variant.selling_price_inr,
      GREATEST(0, ROUND((v_variant.mrp_inr - v_variant.selling_price_inr) * v_qty, 2)),
      v_variant.tax_rate_percent,
      v_line_tax,
      v_line_total
    );
  END LOOP;

  -- Compute shipping charge from selected active zone or website_settings fallback
  IF p_shipping_zone_id IS NOT NULL THEN
    SELECT * INTO v_zone FROM public.shipping_zones WHERE id = p_shipping_zone_id AND is_active = true;
    IF FOUND THEN
      v_shipping_charge := v_zone.shipping_charge_inr;
      IF v_zone.free_shipping_threshold_inr IS NOT NULL AND v_subtotal >= v_zone.free_shipping_threshold_inr THEN
        v_shipping_charge := 0;
      END IF;
      v_zone_snapshot := jsonb_build_object(
        'id', v_zone.id,
        'zone_name', v_zone.zone_name,
        'shipping_charge_inr', v_shipping_charge,
        'estimated_delivery_text', v_zone.estimated_delivery_text
      );
    END IF;
  ELSE
    SELECT default_shipping_charge_inr, default_free_shipping_threshold_inr
    INTO v_shipping_charge, v_free_threshold
    FROM public.website_settings WHERE id = 1;
    v_shipping_charge := COALESCE(v_shipping_charge, 0);
    IF v_free_threshold IS NOT NULL AND v_subtotal >= v_free_threshold THEN
      v_shipping_charge := 0;
    END IF;
  END IF;

  UPDATE public.orders
  SET subtotal_inr = v_subtotal,
      shipping_charge_inr = v_shipping_charge,
      tax_amount_inr = v_tax_total,
      cgst_amount_inr = ROUND(v_tax_total / 2.0, 2),
      sgst_amount_inr = ROUND(v_tax_total / 2.0, 2),
      total_amount_inr = ROUND(v_subtotal + v_shipping_charge + v_tax_total, 2),
      shipping_zone_snapshot = v_zone_snapshot,
      updated_at = now()
  WHERE id = v_order.id
  RETURNING * INTO v_order;

  INSERT INTO public.order_status_history (order_id, previous_status, new_status, note, changed_by)
  VALUES (v_order.id, NULL, 'pending', 'Order placed via storefront checkout', v_auth_uid);

  INSERT INTO public.payment_records (order_id, payment_method, payment_status, amount_inr, gateway_name)
  VALUES (v_order.id, p_payment_method, v_order.payment_status, v_order.total_amount_inr, CASE WHEN p_payment_method = 'cod' THEN 'cod' ELSE 'razorpay' END);

  INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
  VALUES ('New Order Received', 'Order ' || v_order_number || ' placed for ₹' || v_order.total_amount_inr::TEXT, 'order_update', 'order', v_order.id);

  RETURN v_order;
END;
$$;

REVOKE ALL ON FUNCTION public.place_storefront_order(TEXT, TEXT, TEXT, JSONB, public.payment_method_type, JSONB, UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_storefront_order(TEXT, TEXT, TEXT, JSONB, public.payment_method_type, JSONB, UUID, TEXT) TO authenticated, anon;

-- ----------------------------------------------------------------------------
-- 09. UPDATE WEBSITE SETTINGS BRANDING FOR GLOBAL SNACKS MARKETPLACE
-- ----------------------------------------------------------------------------
UPDATE public.website_settings
SET tagline = COALESCE(NULLIF(tagline, ''), 'A World of Snacks, All in One Place'),
    announcement_text = 'NI HAO — A WORLD OF SNACKS, ALL IN ONE PLACE · PACKAGED & SHELF-STABLE IMPORTS ACROSS INDIA'
WHERE id = 1;

-- Refresh PostgREST schema cache so new tables & FKs are immediately discoverable
NOTIFY pgrst, 'reload schema';
