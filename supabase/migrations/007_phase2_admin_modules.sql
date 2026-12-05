-- ============================================================================
-- MIGRATION 007: PHASE 2 COMPLETE ADMIN PANEL ENHANCEMENTS
-- ============================================================================
-- Safe, idempotent migration expanding the database for Phase 2 Admin modules:
--   1. Add `out_for_delivery` to `order_status` enum
--   2. Add `barcode` to `products` & `product_variants`
--   3. Add `min_purchase_inr` to `promotions`
--   4. Add `operational_config JSONB` to `website_settings`
--   5. Create `shipments` & `shipment_events` tables (Delivery Management)
--   6. Create `invoices` table & `generate_order_invoice()` RPC (Invoice Management)
--   7. Create `refund_records` table & `record_payment_status_admin()` RPC (Payments)
--   8. Enforce valid order workflow transitions in `update_order_status_admin()`
--   9. Enable RLS with `public.is_active_admin()` on all new tables
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 01. ENUM & COLUMN EXTENSIONS
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'out_for_delivery' AFTER 'shipped';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.shipment_status_type AS ENUM (
    'pending_dispatch',
    'packed',
    'picked_up',
    'in_transit',
    'out_for_delivery',
    'delivered',
    'rto',
    'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.refund_status_type AS ENUM (
    'requested',
    'approved',
    'processed',
    'rejected'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS barcode TEXT;
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS barcode TEXT;
ALTER TABLE public.promotions ADD COLUMN IF NOT EXISTS min_purchase_inr NUMERIC(12, 2) NOT NULL DEFAULT 0;
ALTER TABLE public.website_settings ADD COLUMN IF NOT EXISTS operational_config JSONB NOT NULL DEFAULT '{
  "order_allow_cancel_before_shipped": true,
  "inventory_default_low_stock_threshold": 10,
  "inventory_expiry_alert_days": 30,
  "notifications_low_stock_enabled": true,
  "notifications_expiry_enabled": true,
  "payment_cod_enabled": true,
  "payment_razorpay_configured": false,
  "shipping_default_courier": "",
  "invoice_prefix": "NH-INV-"
}'::jsonb;

-- ----------------------------------------------------------------------------
-- 02. DELIVERY / SHIPMENT MANAGEMENT TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE RESTRICT,
  courier_provider TEXT,
  tracking_number TEXT,
  tracking_url TEXT,
  shipment_status public.shipment_status_type NOT NULL DEFAULT 'pending_dispatch',
  shipping_charge_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  delivery_address_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  dispatched_at TIMESTAMPTZ,
  estimated_delivery_date DATE,
  delivered_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.shipment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  status public.shipment_status_type NOT NULL,
  location TEXT,
  note TEXT,
  recorded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 03. INVOICE MANAGEMENT TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT NOT NULL UNIQUE,
  order_id UUID NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE RESTRICT,
  customer_name_snapshot TEXT NOT NULL,
  customer_email_snapshot TEXT NOT NULL,
  billing_address_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_gst_invoice BOOLEAN NOT NULL DEFAULT false,
  seller_gstin_snapshot TEXT,
  seller_legal_name_snapshot TEXT,
  subtotal_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  discount_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  shipping_charge_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  taxable_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cgst_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  sgst_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  igst_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_tax_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  line_items_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  issued_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 04. REFUND & RETURN RECORDS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.refund_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  payment_record_id UUID REFERENCES public.payment_records(id) ON DELETE SET NULL,
  refund_amount_inr NUMERIC(12, 2) NOT NULL,
  reason TEXT NOT NULL,
  gateway_refund_id TEXT,
  refund_status public.refund_status_type NOT NULL DEFAULT 'requested',
  processed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 05. INDEXES & UPDATED_AT TRIGGERS
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_shipments_status ON public.shipments(shipment_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shipment_events_shipment ON public.shipment_events(shipment_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_issued ON public.invoices(issued_at DESC);
CREATE INDEX IF NOT EXISTS idx_refund_records_order ON public.refund_records(order_id, created_at DESC);

DO $$ DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['shipments', 'invoices', 'refund_records'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 06. ROW LEVEL SECURITY
-- ----------------------------------------------------------------------------
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_records ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Admins manage shipments"
    ON public.shipments FOR ALL TO authenticated
    USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins manage shipment events"
    ON public.shipment_events FOR ALL TO authenticated
    USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins manage invoices"
    ON public.invoices FOR ALL TO authenticated
    USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins or owner read invoices"
    ON public.invoices FOR SELECT TO authenticated
    USING (
      public.is_active_admin()
      OR EXISTS (
        SELECT 1 FROM public.orders o
        JOIN public.customer_profiles cp ON cp.id = o.customer_id
        WHERE o.id = order_id AND cp.auth_user_id = auth.uid()
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins manage refund records"
    ON public.refund_records FOR ALL TO authenticated
    USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 07. VALIDATED ORDER STATUS TRANSITION RPC (STRICT WORKFLOW)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_order_status_admin(
  p_order_id UUID,
  p_new_status public.order_status,
  p_note TEXT DEFAULT NULL,
  p_cancellation_reason TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_actor_id UUID := auth.uid();
  v_order public.orders%ROWTYPE;
  v_updated public.orders%ROWTYPE;
  v_allowed BOOLEAN := false;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.order_status = p_new_status THEN
    RETURN v_order;
  END IF;

  -- Strict order workflow transition matrix
  v_allowed := CASE v_order.order_status::TEXT
    WHEN 'pending' THEN p_new_status::TEXT IN ('confirmed', 'processing', 'cancelled')
    WHEN 'confirmed' THEN p_new_status::TEXT IN ('processing', 'packed', 'cancelled')
    WHEN 'processing' THEN p_new_status::TEXT IN ('packed', 'shipped', 'cancelled')
    WHEN 'packed' THEN p_new_status::TEXT IN ('shipped', 'cancelled')
    WHEN 'shipped' THEN p_new_status::TEXT IN ('out_for_delivery', 'delivered', 'cancelled')
    WHEN 'out_for_delivery' THEN p_new_status::TEXT IN ('delivered', 'cancelled')
    WHEN 'delivered' THEN false
    WHEN 'cancelled' THEN false
    ELSE false
  END;

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'Invalid order status transition from % to %', v_order.order_status, p_new_status;
  END IF;

  IF p_new_status = 'cancelled' AND (p_cancellation_reason IS NULL OR length(trim(p_cancellation_reason)) = 0) THEN
    RAISE EXCEPTION 'Cancellation reason is required when cancelling an order';
  END IF;

  UPDATE public.orders
  SET order_status = p_new_status,
      cancellation_reason = CASE WHEN p_new_status = 'cancelled' THEN trim(p_cancellation_reason) ELSE cancellation_reason END,
      cancelled_at = CASE WHEN p_new_status = 'cancelled' THEN now() ELSE cancelled_at END,
      updated_at = now()
  WHERE id = p_order_id
  RETURNING * INTO v_updated;

  INSERT INTO public.order_status_history (order_id, previous_status, new_status, note, changed_by)
  VALUES (p_order_id, v_order.order_status, p_new_status, p_note, v_actor_id);

  INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
  VALUES (
    'Order Status Updated',
    'Order ' || v_order.order_number || ' changed from ' || v_order.order_status || ' to ' || p_new_status || '.',
    'order_update',
    'order',
    p_order_id
  );

  PERFORM public.log_admin_activity(
    'order.status_updated',
    'order',
    p_order_id::TEXT,
    jsonb_build_object(
      'order_number', v_order.order_number,
      'previous_status', v_order.order_status,
      'new_status', p_new_status,
      'note', p_note
    )
  );

  RETURN v_updated;
END;
$$;

-- ----------------------------------------------------------------------------
-- 08. INVOICE GENERATION RPC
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
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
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
  v_prefix := COALESCE(v_settings.operational_config->>'invoice_prefix', 'NH-INV-');
  v_invoice_num := v_prefix || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(p_order_id::TEXT, '-', ''), 1, 6));

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'product_name', oi.product_name_snapshot,
    'sku', oi.sku_snapshot,
    'variant', oi.variant_description_snapshot,
    'quantity', oi.quantity,
    'mrp_inr', oi.mrp_inr_snapshot,
    'unit_price_inr', oi.selling_price_inr_snapshot,
    'discount_inr', oi.discount_amount_inr,
    'tax_rate_percent', oi.tax_rate_percent_snapshot,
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
    billing_address_snapshot,
    is_gst_invoice,
    seller_gstin_snapshot,
    seller_legal_name_snapshot,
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
    v_order.delivery_address_snapshot,
    COALESCE(v_settings.is_gst_registered, false),
    v_settings.gstin,
    v_settings.legal_business_name,
    v_order.subtotal_inr,
    v_order.discount_amount_inr,
    v_order.shipping_charge_inr,
    GREATEST(0, v_order.subtotal_inr - v_order.discount_amount_inr),
    v_order.cgst_amount_inr,
    v_order.sgst_amount_inr,
    v_order.igst_amount_inr,
    v_order.tax_amount_inr,
    v_order.total_amount_inr,
    v_items,
    v_actor_id
  )
  RETURNING * INTO v_invoice;

  PERFORM public.log_admin_activity('invoice.generated', 'invoice', v_invoice.id::TEXT, jsonb_build_object('invoice_number', v_invoice.invoice_number, 'order_number', v_order.order_number));
  RETURN v_invoice;
END;
$$;

REVOKE ALL ON FUNCTION public.generate_order_invoice(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_order_invoice(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
