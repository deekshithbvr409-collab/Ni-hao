-- ============================================================================
-- MIGRATION 011: CUSTOMER MODULE, PERSISTENT CARTS, UNIFIED AUTH & SHOPPING RESTRICTIONS
-- ============================================================================
-- Safe, idempotent migration integrating:
--   1. Unified trusted role resolution (`get_my_authenticated_role_context()`)
--      across admin_profiles -> staff_profiles -> customer_profiles
--   2. Strict Customer account verification (`is_active_customer()`) excluding
--      Admin & Staff accounts at PostgreSQL RPC and RLS layers
--   3. Persistent database-backed Customer Cart (`customer_carts`, `customer_cart_items`)
--   4. Checkout hardening: authenticated Customer-only `place_storefront_order()`,
--      idempotency keys, server-side promo discount calculation, and FEFO stock safety
--   5. Customer self-service order cancellation (`customer_cancel_order()`) with
--      stock restoration & audit history
--   6. Persistent `customer_notifications` table & automatic triggers for
--      registration, order placement, order status changes, payment updates, and shipments
--   7. Customer read RLS on `shipments`, `shipment_events`, `order_status_history`,
--      and `payment_records` for own orders only
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 01. ADDITIVE SCHEMA COLUMNS
-- ----------------------------------------------------------------------------
ALTER TABLE public.customer_profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ;

ALTER TABLE public.customer_addresses
  ADD COLUMN IF NOT EXISTS address_type TEXT NOT NULL DEFAULT 'Home',
  ADD COLUMN IF NOT EXISTS house_building TEXT,
  ADD COLUMN IF NOT EXISTS street TEXT,
  ADD COLUMN IF NOT EXISTS area TEXT;

ALTER TABLE public.promotions
  ADD COLUMN IF NOT EXISTS promo_code TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS uq_promotions_promo_code_lower
  ON public.promotions (lower(promo_code))
  WHERE promo_code IS NOT NULL AND length(trim(promo_code)) > 0;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT,
  ADD COLUMN IF NOT EXISTS promo_code_snapshot TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_customer_idempotency
  ON public.orders (customer_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL AND length(trim(idempotency_key)) > 0;

-- ----------------------------------------------------------------------------
-- 02. PERSISTENT CUSTOMER SHOPPING CART & NOTIFICATIONS TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL UNIQUE REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES public.customer_carts(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cart_id, variant_id)
);

CREATE TABLE IF NOT EXISTS public.customer_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL DEFAULT 'order',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link_path TEXT,
  entity_type TEXT,
  entity_id TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customer_notifications_cust_created
  ON public.customer_notifications (customer_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_customer_cart_items_cart
  ON public.customer_cart_items (cart_id);

-- ----------------------------------------------------------------------------
-- 03. TRUSTED ROLE & CUSTOMER AUTHORIZATION FUNCTIONS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_active_customer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM public.admin_profiles ap WHERE ap.id = auth.uid())
    AND NOT EXISTS (SELECT 1 FROM public.staff_profiles sp WHERE sp.id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.auth_user_id = auth.uid()
        AND cp.status = 'active'
    );
$$;

REVOKE ALL ON FUNCTION public.is_active_customer() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_customer() TO authenticated, anon;

-- Prevent customers from escalating status or altering email/auth_user_id directly
CREATE OR REPLACE FUNCTION public.guard_customer_profile_self_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF public.is_active_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status
     OR NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id
     OR lower(NEW.email) IS DISTINCT FROM lower(OLD.email) THEN
    RAISE EXCEPTION 'Forbidden: customers cannot modify account status, ownership, or email directly';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_customer_profile_self_update ON public.customer_profiles;
CREATE TRIGGER trg_guard_customer_profile_self_update
  BEFORE UPDATE ON public.customer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_customer_profile_self_update();

-- Update sync_my_customer_profile (009) so Admin/Staff are strictly blocked
DROP FUNCTION IF EXISTS public.sync_my_customer_profile(TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.sync_my_customer_profile(
  p_full_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_terms_accepted BOOLEAN DEFAULT false
)
RETURNS public.customer_profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_meta_name TEXT;
  v_meta_phone TEXT;
  v_confirmed_at TIMESTAMPTZ;
  v_name TEXT;
  v_profile public.customer_profiles%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE id = v_uid)
     OR EXISTS (SELECT 1 FROM public.staff_profiles WHERE id = v_uid) THEN
    RAISE EXCEPTION 'Forbidden: Administrator and Staff accounts cannot hold Customer shopping profiles.';
  END IF;

  SELECT
    lower(trim(u.email)),
    u.raw_user_meta_data ->> 'full_name',
    u.raw_user_meta_data ->> 'phone',
    u.email_confirmed_at
  INTO v_email, v_meta_name, v_meta_phone, v_confirmed_at
  FROM auth.users u
  WHERE u.id = v_uid;

  IF v_email IS NULL OR length(v_email) = 0 THEN
    RAISE EXCEPTION 'Authenticated account does not have a valid email address';
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE lower(email) = v_email)
     OR EXISTS (SELECT 1 FROM public.staff_profiles WHERE lower(email) = v_email) THEN
    RAISE EXCEPTION 'Forbidden: This email belongs to an internal operational account.';
  END IF;

  v_name := COALESCE(
    NULLIF(trim(COALESCE(p_full_name, '')), ''),
    NULLIF(trim(COALESCE(v_meta_name, '')), ''),
    split_part(v_email, '@', 1)
  );

  SELECT * INTO v_profile
  FROM public.customer_profiles
  WHERE auth_user_id = v_uid;

  IF FOUND THEN
    UPDATE public.customer_profiles
    SET full_name = COALESCE(NULLIF(trim(COALESCE(p_full_name, '')), ''), full_name),
        phone = COALESCE(NULLIF(trim(COALESCE(p_phone, '')), ''), phone),
        terms_accepted_at = COALESCE(terms_accepted_at, CASE WHEN p_terms_accepted THEN now() ELSE NULL END),
        updated_at = now()
    WHERE id = v_profile.id
    RETURNING * INTO v_profile;
    RETURN v_profile;
  END IF;

  IF v_confirmed_at IS NOT NULL THEN
    SELECT * INTO v_profile
    FROM public.customer_profiles
    WHERE lower(email) = v_email
      AND auth_user_id IS NULL
    FOR UPDATE;

    IF FOUND THEN
      UPDATE public.customer_profiles
      SET auth_user_id = v_uid,
          full_name = CASE WHEN length(trim(COALESCE(p_full_name, ''))) > 0 THEN trim(p_full_name) ELSE full_name END,
          phone = COALESCE(NULLIF(trim(COALESCE(p_phone, '')), ''), NULLIF(trim(COALESCE(v_meta_phone, '')), ''), phone),
          terms_accepted_at = COALESCE(terms_accepted_at, CASE WHEN p_terms_accepted THEN now() ELSE now() END),
          updated_at = now()
      WHERE id = v_profile.id
      RETURNING * INTO v_profile;

      INSERT INTO public.customer_notifications (customer_id, category, title, message, link_path, entity_type, entity_id)
      VALUES (
        v_profile.id,
        'account',
        'Welcome Back to Ni Hao',
        'Your customer account (' || v_profile.email || ') is now active and linked.',
        '/account',
        'customer_profile',
        v_profile.id::TEXT
      );

      RETURN v_profile;
    END IF;
  END IF;

  DECLARE
    v_existing_count INTEGER;
  BEGIN
    SELECT count(*) INTO v_existing_count FROM public.customer_profiles WHERE lower(email) = v_email;

    INSERT INTO public.customer_profiles (
      auth_user_id, full_name, email, phone, status, terms_accepted_at
    )
    VALUES (
      v_uid,
      v_name,
      v_email,
      COALESCE(NULLIF(trim(COALESCE(p_phone, '')), ''), NULLIF(trim(COALESCE(v_meta_phone, '')), '')),
      'active',
      CASE WHEN p_terms_accepted THEN now() ELSE now() END
    )
    ON CONFLICT (email) DO UPDATE
      SET updated_at = now()
    RETURNING * INTO v_profile;

    IF v_existing_count = 0 THEN
      INSERT INTO public.customer_notifications (customer_id, category, title, message, link_path, entity_type, entity_id)
      VALUES (
        v_profile.id,
        'account',
        'Welcome to Ni Hao',
        'Your customer account is active. Explore authentic international snacks across India.',
        '/shop',
        'customer_profile',
        v_profile.id::TEXT
      );
    END IF;
  END;

  RETURN v_profile;
END;
$$;

REVOKE ALL ON FUNCTION public.sync_my_customer_profile(TEXT, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sync_my_customer_profile(TEXT, TEXT, BOOLEAN) TO authenticated;

-- Unified backend role discovery (never trusts client-supplied role)
CREATE OR REPLACE FUNCTION public.get_my_authenticated_role_context()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_admin public.admin_profiles%ROWTYPE;
  v_staff_ctx JSONB;
  v_staff_row public.staff_profiles%ROWTYPE;
  v_cust public.customer_profiles%ROWTYPE;
  v_email TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object(
      'authenticated', false,
      'role', NULL,
      'authorized', false,
      'status', NULL
    );
  END IF;

  -- 1. Administrator check
  SELECT * INTO v_admin FROM public.admin_profiles WHERE id = v_uid;
  IF FOUND THEN
    RETURN jsonb_build_object(
      'authenticated', true,
      'role', 'admin',
      'authorized', v_admin.is_active,
      'status', CASE WHEN v_admin.is_active THEN 'active' ELSE 'inactive' END,
      'profile', row_to_json(v_admin)::jsonb,
      'reason', CASE WHEN v_admin.is_active THEN NULL ELSE 'Administrator account is deactivated.' END
    );
  END IF;

  -- 2. Staff check
  SELECT * INTO v_staff_row FROM public.staff_profiles WHERE id = v_uid;
  IF FOUND THEN
    v_staff_ctx := public.get_my_staff_context();
    RETURN jsonb_build_object(
      'authenticated', true,
      'role', 'staff',
      'authorized', (
        v_staff_row.status = 'active'
        AND COALESCE((v_staff_ctx->'role'->>'is_active')::BOOLEAN, true)
      ),
      'status', v_staff_row.status::TEXT,
      'staff_context', v_staff_ctx,
      'reason', CASE
        WHEN v_staff_row.status <> 'active' THEN 'Your staff account is ' || v_staff_row.status::TEXT || '. Contact an administrator.'
        WHEN COALESCE((v_staff_ctx->'role'->>'is_active')::BOOLEAN, true) = false THEN 'Your assigned staff role is currently inactive.'
        ELSE NULL
      END
    );
  END IF;

  -- 3. Customer check
  SELECT * INTO v_cust FROM public.customer_profiles WHERE auth_user_id = v_uid;
  IF FOUND THEN
    RETURN jsonb_build_object(
      'authenticated', true,
      'role', 'customer',
      'authorized', (v_cust.status = 'active'),
      'status', v_cust.status::TEXT,
      'profile', row_to_json(v_cust)::jsonb,
      'reason', CASE WHEN v_cust.status <> 'active' THEN 'Your customer account is inactive. Contact Ni Hao support.' ELSE NULL END
    );
  END IF;

  -- 4. First-time Customer Auth account (ensure email does not conflict with internal accounts)
  SELECT lower(trim(u.email)) INTO v_email FROM auth.users u WHERE u.id = v_uid;
  IF v_email IS NULL THEN
    RETURN jsonb_build_object(
      'authenticated', true,
      'role', NULL,
      'authorized', false,
      'status', 'invalid',
      'reason', 'No valid role or email assignment exists for this account.'
    );
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE lower(email) = v_email)
     OR EXISTS (SELECT 1 FROM public.staff_profiles WHERE lower(email) = v_email) THEN
    RETURN jsonb_build_object(
      'authenticated', true,
      'role', NULL,
      'authorized', false,
      'status', 'mismatch',
      'reason', 'Account configuration mismatch. Contact an administrator.'
    );
  END IF;

  v_cust := public.sync_my_customer_profile(NULL, NULL, false);
  RETURN jsonb_build_object(
    'authenticated', true,
    'role', 'customer',
    'authorized', (v_cust.status = 'active'),
    'status', v_cust.status::TEXT,
    'profile', row_to_json(v_cust)::jsonb,
    'reason', CASE WHEN v_cust.status <> 'active' THEN 'Your customer account is inactive.' ELSE NULL END
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_authenticated_role_context() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_authenticated_role_context() TO authenticated;

-- Duplicate email check for customer registration
CREATE OR REPLACE FUNCTION public.check_registration_email_available(p_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_email TEXT := lower(trim(COALESCE(p_email, '')));
BEGIN
  IF v_email = '' OR v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RETURN jsonb_build_object('available', false, 'message', 'Enter a valid email address.');
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE lower(email) = v_email)
     OR EXISTS (SELECT 1 FROM public.staff_profiles WHERE lower(email) = v_email) THEN
    RETURN jsonb_build_object(
      'available', false,
      'message', 'An account with this email is already registered. Please sign in or use a different email.'
    );
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = v_email AND deleted_at IS NULL) THEN
    RETURN jsonb_build_object(
      'available', false,
      'message', 'An account with this email already exists. Please sign in instead.'
    );
  END IF;

  RETURN jsonb_build_object('available', true, 'message', NULL);
END;
$$;

REVOKE ALL ON FUNCTION public.check_registration_email_available(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_registration_email_available(TEXT) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 04. STRICT ROW LEVEL SECURITY FOR CUSTOMER SELF-SERVICE & RESTRICTIONS
-- ----------------------------------------------------------------------------
ALTER TABLE public.customer_carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_notifications ENABLE ROW LEVEL SECURITY;

-- Tighten customer_profiles policies so Admin/Staff cannot create/update customer shopping profiles
DROP POLICY IF EXISTS "Customers insert own profile" ON public.customer_profiles;
CREATE POLICY "Customers insert own profile"
  ON public.customer_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    auth_user_id = auth.uid()
    AND NOT EXISTS (SELECT 1 FROM public.admin_profiles ap WHERE ap.id = auth.uid())
    AND NOT EXISTS (SELECT 1 FROM public.staff_profiles sp WHERE sp.id = auth.uid())
  );

DROP POLICY IF EXISTS "Customers update own profile" ON public.customer_profiles;
CREATE POLICY "Customers update own profile"
  ON public.customer_profiles FOR UPDATE
  TO authenticated
  USING (public.is_active_customer() AND auth_user_id = auth.uid())
  WITH CHECK (public.is_active_customer() AND auth_user_id = auth.uid());

DROP POLICY IF EXISTS "Customers manage own addresses" ON public.customer_addresses;
CREATE POLICY "Customers manage own addresses"
  ON public.customer_addresses FOR ALL
  TO authenticated
  USING (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  );

-- Customer Carts: strictly active Customers ONLY (Admin & Staff blocked cleanly)
DROP POLICY IF EXISTS "Customers manage own cart" ON public.customer_carts;
CREATE POLICY "Customers manage own cart"
  ON public.customer_carts FOR ALL
  TO authenticated
  USING (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Customers manage own cart items" ON public.customer_cart_items;
CREATE POLICY "Customers manage own cart items"
  ON public.customer_cart_items FOR ALL
  TO authenticated
  USING (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1
      FROM public.customer_carts cc
      JOIN public.customer_profiles cp ON cp.id = cc.customer_id
      WHERE cc.id = cart_id AND cp.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1
      FROM public.customer_carts cc
      JOIN public.customer_profiles cp ON cp.id = cc.customer_id
      WHERE cc.id = cart_id AND cp.auth_user_id = auth.uid()
    )
  );

-- Customer Notifications: own read & mark-read + Admin full access
DROP POLICY IF EXISTS "Admins manage customer notifications" ON public.customer_notifications;
CREATE POLICY "Admins manage customer notifications"
  ON public.customer_notifications FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Customers read own notifications" ON public.customer_notifications;
CREATE POLICY "Customers read own notifications"
  ON public.customer_notifications FOR SELECT
  TO authenticated
  USING (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Customers mark own notifications read" ON public.customer_notifications;
CREATE POLICY "Customers mark own notifications read"
  ON public.customer_notifications FOR UPDATE
  TO authenticated
  USING (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_active_customer()
    AND EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  );

-- Customer Read Access to Own Shipments, Shipment Events, Order History & Payment Records
DROP POLICY IF EXISTS "Customers read own order status history" ON public.order_status_history;
CREATE POLICY "Customers read own order status history"
  ON public.order_status_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      JOIN public.customer_profiles cp ON cp.id = o.customer_id
      WHERE o.id = order_id AND cp.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Customers read own payment records" ON public.payment_records;
CREATE POLICY "Customers read own payment records"
  ON public.payment_records FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      JOIN public.customer_profiles cp ON cp.id = o.customer_id
      WHERE o.id = order_id AND cp.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Customers read own shipments" ON public.shipments;
CREATE POLICY "Customers read own shipments"
  ON public.shipments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      JOIN public.customer_profiles cp ON cp.id = o.customer_id
      WHERE o.id = order_id AND cp.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Customers read own shipment events" ON public.shipment_events;
CREATE POLICY "Customers read own shipment events"
  ON public.shipment_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.shipments s
      JOIN public.orders o ON o.id = s.order_id
      JOIN public.customer_profiles cp ON cp.id = o.customer_id
      WHERE s.id = shipment_id AND cp.auth_user_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 05. HARDENED STOREFRONT CHECKOUT & ORDER PLACEMENT RPC
-- ----------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.place_storefront_order(TEXT, TEXT, TEXT, JSONB, public.payment_method_type, JSONB, UUID, TEXT);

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
  p_idempotency_key TEXT DEFAULT NULL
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
  v_item JSONB;
  v_variant RECORD;
  v_level public.inventory_levels%ROWTYPE;
  v_qty INTEGER;
  v_remaining_to_deduct INTEGER;
  v_batch RECORD;
  v_take INTEGER;
  v_subtotal NUMERIC(12, 2) := 0;
  v_promo public.promotions%ROWTYPE;
  v_discount_total NUMERIC(12, 2) := 0;
  v_promo_snapshot TEXT := NULL;
  v_shipping_charge NUMERIC(12, 2) := 0;
  v_tax_total NUMERIC(12, 2) := 0;
  v_line_total NUMERIC(12, 2);
  v_line_tax NUMERIC(12, 2);
  v_zone_snapshot JSONB := NULL;
  v_zone RECORD;
  v_free_threshold NUMERIC(12, 2);
  v_new_stock INTEGER;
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

  v_customer_row := public.sync_my_customer_profile(p_customer_name, p_customer_phone, true);
  IF v_customer_row.status <> 'active' THEN
    RAISE EXCEPTION 'Customer account is inactive and cannot place orders.';
  END IF;

  -- Idempotency protection against accidental double submissions
  IF p_idempotency_key IS NOT NULL AND length(trim(p_idempotency_key)) > 0 THEN
    SELECT * INTO v_existing_order
    FROM public.orders
    WHERE customer_id = v_customer_row.id
      AND idempotency_key = trim(p_idempotency_key);
    IF FOUND THEN
      RETURN v_existing_order;
    END IF;
  END IF;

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
    p_notes,
    NULLIF(trim(COALESCE(p_idempotency_key, '')), '')
  )
  RETURNING * INTO v_order;

  -- Validate each item strictly from database tables, lock inventory, allocate FEFO batches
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
      COALESCE(tr.total_rate_percent, 0) AS tax_rate_percent
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    LEFT JOIN public.tax_rates tr ON tr.id = p.tax_rate_id AND tr.is_active = true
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

    v_line_total := ROUND(v_variant.selling_price_inr * v_qty, 2);
    v_line_tax := ROUND(v_line_total * (v_variant.tax_rate_percent / 100.0), 2);
    v_subtotal := v_subtotal + v_line_total;
    v_tax_total := v_tax_total + v_line_tax;

    INSERT INTO public.order_items (
      order_id, product_id, variant_id, product_name_snapshot, sku_snapshot,
      variant_description_snapshot, quantity, mrp_inr_snapshot, selling_price_inr_snapshot,
      discount_amount_inr, tax_rate_percent_snapshot, tax_amount_inr, line_total_inr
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

  -- Server-side promo code validation (if provided)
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

    IF v_subtotal < COALESCE(v_promo.min_purchase_inr, 0) THEN
      RAISE EXCEPTION 'Minimum order subtotal of ₹% is required for this promotion.', v_promo.min_purchase_inr;
    END IF;

    IF v_promo.discount_type = 'percentage' THEN
      v_discount_total := LEAST(v_subtotal, ROUND(v_subtotal * (v_promo.discount_value / 100.0), 2));
    ELSE
      v_discount_total := LEAST(v_subtotal, ROUND(v_promo.discount_value, 2));
    END IF;
    v_promo_snapshot := COALESCE(NULLIF(trim(v_promo.promo_code), ''), v_promo.name);
  END IF;

  -- Authoritative shipping calculation
  IF p_shipping_zone_id IS NOT NULL THEN
    SELECT * INTO v_zone FROM public.shipping_zones WHERE id = p_shipping_zone_id AND is_active = true;
    IF FOUND THEN
      v_shipping_charge := v_zone.shipping_charge_inr;
      IF v_zone.free_shipping_threshold_inr IS NOT NULL AND (v_subtotal - v_discount_total) >= v_zone.free_shipping_threshold_inr THEN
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
    IF v_free_threshold IS NOT NULL AND (v_subtotal - v_discount_total) >= v_free_threshold THEN
      v_shipping_charge := 0;
    END IF;
  END IF;

  UPDATE public.orders
  SET subtotal_inr = v_subtotal,
      discount_amount_inr = v_discount_total,
      promo_code_snapshot = v_promo_snapshot,
      shipping_charge_inr = v_shipping_charge,
      tax_amount_inr = v_tax_total,
      cgst_amount_inr = ROUND(v_tax_total / 2.0, 2),
      sgst_amount_inr = ROUND(v_tax_total / 2.0, 2),
      total_amount_inr = GREATEST(0, ROUND(v_subtotal - v_discount_total + v_shipping_charge + v_tax_total, 2)),
      shipping_zone_snapshot = v_zone_snapshot,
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

  -- Clear customer persistent cart atomically after successful order creation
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

REVOKE ALL ON FUNCTION public.place_storefront_order(TEXT, TEXT, TEXT, JSONB, public.payment_method_type, JSONB, UUID, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_storefront_order(TEXT, TEXT, TEXT, JSONB, public.payment_method_type, JSONB, UUID, TEXT, TEXT, TEXT) TO authenticated;

-- ----------------------------------------------------------------------------
-- 06. CUSTOMER SELF-SERVICE ORDER CANCELLATION RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.customer_cancel_order(
  p_order_id UUID,
  p_reason TEXT
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_customer_id UUID;
  v_order public.orders%ROWTYPE;
  v_updated public.orders%ROWTYPE;
  v_item RECORD;
  v_level public.inventory_levels%ROWTYPE;
  v_new_stock INTEGER;
  v_reason TEXT := trim(COALESCE(p_reason, ''));
BEGIN
  IF NOT public.is_active_customer() THEN
    RAISE EXCEPTION 'Forbidden: active customer account required';
  END IF;

  IF length(v_reason) < 3 THEN
    RAISE EXCEPTION 'Please provide a cancellation reason (at least 3 characters).';
  END IF;

  SELECT id INTO v_customer_id
  FROM public.customer_profiles
  WHERE auth_user_id = v_uid;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
    AND customer_id = v_customer_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found or does not belong to your account.';
  END IF;

  IF v_order.order_status::TEXT NOT IN ('pending', 'confirmed', 'processing') THEN
    RAISE EXCEPTION 'Order % can no longer be cancelled once packed or dispatched.', v_order.order_number;
  END IF;

  -- Restore item quantities to stock & log inventory movement
  FOR v_item IN SELECT * FROM public.order_items WHERE order_id = v_order.id LOOP
    SELECT * INTO v_level
    FROM public.inventory_levels
    WHERE variant_id = v_item.variant_id
    FOR UPDATE;

    IF FOUND THEN
      v_new_stock := v_level.current_stock + v_item.quantity;
      UPDATE public.inventory_levels
      SET current_stock = v_new_stock,
          updated_at = now()
      WHERE id = v_level.id;

      UPDATE public.inventory_batches
      SET remaining_quantity = remaining_quantity + v_item.quantity,
          updated_at = now()
      WHERE id = (
        SELECT id FROM public.inventory_batches
        WHERE variant_id = v_item.variant_id AND status = 'active'
        ORDER BY expiry_date DESC NULLS LAST, created_at DESC
        LIMIT 1
      );

      INSERT INTO public.inventory_movements (
        variant_id, movement_type, quantity_change, previous_quantity, resulting_quantity,
        reason, reference_type, reference_id, actor_id
      )
      VALUES (
        v_item.variant_id,
        'return_in',
        v_item.quantity,
        v_level.current_stock,
        v_new_stock,
        'Customer cancelled order ' || v_order.order_number || ': ' || v_reason,
        'order',
        v_order.id,
        v_uid
      );
    END IF;
  END LOOP;

  UPDATE public.orders
  SET order_status = 'cancelled',
      cancellation_reason = v_reason,
      cancelled_at = now(),
      updated_at = now()
  WHERE id = v_order.id
  RETURNING * INTO v_updated;

  INSERT INTO public.order_status_history (order_id, previous_status, new_status, note, changed_by)
  VALUES (v_order.id, v_order.order_status, 'cancelled', 'Cancelled by customer: ' || v_reason, v_uid);

  INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
  VALUES (
    'Customer Cancelled Order',
    'Order ' || v_order.order_number || ' was cancelled by the customer (' || v_reason || ').',
    'order_update',
    'order',
    v_order.id
  );

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.customer_cancel_order(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.customer_cancel_order(UUID, TEXT) TO authenticated;

-- ----------------------------------------------------------------------------
-- 07. AUTOMATIC CUSTOMER NOTIFICATION TRIGGERS (ORDER / PAYMENT / SHIPMENT)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.notify_customer_on_order_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.order_status IS DISTINCT FROM OLD.order_status THEN
    INSERT INTO public.customer_notifications (
      customer_id, category, title, message, link_path, entity_type, entity_id
    )
    VALUES (
      NEW.customer_id,
      'order',
      'Order ' || NEW.order_number || ' — ' || replace(initcap(NEW.order_status::TEXT), '_', ' '),
      'Your order status updated from ' || replace(OLD.order_status::TEXT, '_', ' ') || ' to ' || replace(NEW.order_status::TEXT, '_', ' ') || '.',
      '/account?tab=orders',
      'order',
      NEW.id::TEXT
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_customer_order_status ON public.orders;
CREATE TRIGGER trg_notify_customer_order_status
  AFTER UPDATE OF order_status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.notify_customer_on_order_status();

CREATE OR REPLACE FUNCTION public.notify_customer_on_payment_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
BEGIN
  IF NEW.payment_status IS DISTINCT FROM OLD.payment_status THEN
    SELECT * INTO v_order FROM public.orders WHERE id = NEW.order_id;
    IF FOUND THEN
      INSERT INTO public.customer_notifications (
        customer_id, category, title, message, link_path, entity_type, entity_id
      )
      VALUES (
        v_order.customer_id,
        'payment',
        'Payment Update — ' || v_order.order_number,
        'Payment status is now ' || replace(NEW.payment_status::TEXT, '_', ' ') || ' (₹' || NEW.amount_inr::TEXT || ').',
        '/account?tab=orders',
        'order',
        v_order.id::TEXT
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_customer_payment_update ON public.payment_records;
CREATE TRIGGER trg_notify_customer_payment_update
  AFTER UPDATE OF payment_status ON public.payment_records
  FOR EACH ROW EXECUTE FUNCTION public.notify_customer_on_payment_update();

CREATE OR REPLACE FUNCTION public.notify_customer_on_shipment_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
BEGIN
  IF TG_OP = 'INSERT'
     OR NEW.shipment_status IS DISTINCT FROM OLD.shipment_status
     OR NEW.tracking_number IS DISTINCT FROM OLD.tracking_number THEN
    SELECT * INTO v_order FROM public.orders WHERE id = NEW.order_id;
    IF FOUND THEN
      INSERT INTO public.customer_notifications (
        customer_id, category, title, message, link_path, entity_type, entity_id
      )
      VALUES (
        v_order.customer_id,
        'delivery',
        'Shipment Update — ' || v_order.order_number,
        'Shipment status: ' || replace(NEW.shipment_status::TEXT, '_', ' ') ||
        CASE WHEN NEW.tracking_number IS NOT NULL THEN ' · Tracking: ' || NEW.tracking_number ELSE '' END,
        '/account?tab=orders',
        'shipment',
        NEW.id::TEXT
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_customer_shipment_update ON public.shipments;
CREATE TRIGGER trg_notify_customer_shipment_update
  AFTER INSERT OR UPDATE OF shipment_status, tracking_number ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public.notify_customer_on_shipment_update();

NOTIFY pgrst, 'reload schema';
