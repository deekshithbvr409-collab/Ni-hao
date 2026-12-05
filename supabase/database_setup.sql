-- ============================================================================
-- 01. FILE HEADER, PREREQUISITES & EXECUTION WARNINGS
-- ============================================================================
-- Project:      Ni Hao E-Commerce (Single-Brand Food Store — India / INR)
-- Phase:        Phase 1 — Complete Admin Panel & Supabase Database Foundation
-- File:         supabase/database_setup.sql
-- Authoritative Contract: All React/Vite frontend services MUST match the exact
--               tables, columns, enums, RPC functions, and buckets defined here.
--
-- EXECUTION INSTRUCTIONS:
--   1. Open your Supabase Dashboard -> SQL Editor -> New Query.
--   2. Paste and execute this entire script once on a clean Supabase database.
--   3. Do NOT hardcode or insert admin passwords in SQL. After running this
--      script, create your first admin user in Authentication -> Users, then
--      insert their UUID into `public.admin_profiles` (see README.md / Phase 1
--      Manual Setup Guide).
-- ============================================================================

-- ============================================================================
-- 02. REQUIRED POSTGRESQL EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 03. CUSTOM ENUMS & LOOKUP STRUCTURES
-- ============================================================================
DO $$ BEGIN
  CREATE TYPE public.admin_role_type AS ENUM ('super_admin', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.record_status AS ENUM ('active', 'inactive', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.product_status AS ENUM ('draft', 'active', 'inactive', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.food_diet_type AS ENUM ('veg', 'non_veg', 'egg', 'vegan', 'not_applicable');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.inventory_movement_type AS ENUM (
    'stock_in',
    'stock_out',
    'adjustment',
    'sale',
    'reservation',
    'release',
    'return_in',
    'damaged',
    'expired'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.discount_type AS ENUM ('percentage', 'fixed_inr');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.promotion_scope AS ENUM ('all_products', 'category', 'product');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.order_status AS ENUM (
    'pending',
    'confirmed',
    'processing',
    'packed',
    'shipped',
    'delivered',
    'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_method_type AS ENUM (
    'razorpay_upi',
    'razorpay_card',
    'razorpay_netbanking',
    'cod'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_status_type AS ENUM (
    'pending',
    'authorized',
    'captured',
    'failed',
    'refunded',
    'partially_refunded',
    'cod_pending',
    'cod_collected'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.tax_type AS ENUM ('gst', 'cgst_sgst', 'igst', 'exempt');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.banner_placement AS ENUM (
    'hero',
    'secondary_campaign',
    'promotional_strip',
    'category_highlight'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.notification_type AS ENUM (
    'low_stock',
    'out_of_stock',
    'order_update',
    'system'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 04. ADMIN PROFILES & AUTHORIZATION TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role public.admin_role_type NOT NULL DEFAULT 'admin',
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  module TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_role_permissions (
  role public.admin_role_type NOT NULL,
  permission_id UUID NOT NULL REFERENCES public.admin_permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role, permission_id)
);

-- ============================================================================
-- 05. BRAND & CATEGORY TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  logo_url TEXT,
  logo_storage_path TEXT,
  country_of_origin TEXT,
  website_url TEXT,
  status public.record_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  parent_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
  description TEXT,
  image_url TEXT,
  image_storage_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  status public.record_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 06. SUPPLIER TABLES (Direct Inventory — Not Multi-Vendor Marketplace)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  gstin TEXT,
  country TEXT,
  notes TEXT,
  status public.record_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 07. PRODUCT TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sku TEXT NOT NULL UNIQUE,
  brand_id UUID REFERENCES public.brands(id) ON DELETE RESTRICT,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  subcategory_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  tax_rate_id UUID,
  short_description TEXT,
  description TEXT,
  ingredients TEXT,
  allergen_info TEXT,
  nutrition_info JSONB,
  country_of_origin TEXT,
  net_weight TEXT,
  pack_size TEXT,
  flavour TEXT,
  spice_level TEXT,
  preparation_instructions TEXT,
  storage_instructions TEXT,
  diet_type public.food_diet_type NOT NULL DEFAULT 'not_applicable',
  manufacturing_info TEXT,
  expiry_info TEXT,
  mrp_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  selling_price_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status public.product_status NOT NULL DEFAULT 'draft',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 08. PRODUCT VARIANTS & IMAGES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL UNIQUE,
  variant_name TEXT NOT NULL,
  pack_size TEXT,
  net_weight TEXT,
  flavour TEXT,
  multipack_quantity INTEGER,
  packaging_format TEXT,
  mrp_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  selling_price_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  is_default BOOLEAN NOT NULL DEFAULT false,
  status public.record_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  alt_text TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  mime_type TEXT,
  file_size_bytes INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 09. INVENTORY & BATCH TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.inventory_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL UNIQUE REFERENCES public.product_variants(id) ON DELETE CASCADE,
  current_stock INTEGER NOT NULL DEFAULT 0,
  reserved_stock INTEGER NOT NULL DEFAULT 0,
  available_stock INTEGER GENERATED ALWAYS AS (current_stock - reserved_stock) STORED,
  low_stock_threshold INTEGER NOT NULL DEFAULT 10,
  allow_negative_stock BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.inventory_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  batch_number TEXT NOT NULL,
  manufactured_date DATE,
  expiry_date DATE,
  initial_quantity INTEGER NOT NULL DEFAULT 0,
  remaining_quantity INTEGER NOT NULL DEFAULT 0,
  damaged_quantity INTEGER NOT NULL DEFAULT 0,
  expired_quantity INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  status public.record_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (variant_id, batch_number)
);

-- ============================================================================
-- 10. INVENTORY MOVEMENTS & ADJUSTMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  batch_id UUID REFERENCES public.inventory_batches(id) ON DELETE RESTRICT,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  movement_type public.inventory_movement_type NOT NULL,
  quantity_change INTEGER NOT NULL,
  previous_quantity INTEGER NOT NULL,
  resulting_quantity INTEGER NOT NULL,
  reason TEXT NOT NULL,
  reference_type TEXT,
  reference_id UUID,
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 11. PRICING & PROMOTIONAL TABLES (No Coupons / No Loyalty)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  banner_id UUID,
  discount_type public.discount_type NOT NULL,
  discount_value NUMERIC(12, 2) NOT NULL,
  scope public.promotion_scope NOT NULL DEFAULT 'product',
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status public.record_status NOT NULL DEFAULT 'active',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.promotion_products (
  promotion_id UUID NOT NULL REFERENCES public.promotions(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  PRIMARY KEY (promotion_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.promotion_categories (
  promotion_id UUID NOT NULL REFERENCES public.promotions(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (promotion_id, category_id)
);

-- ============================================================================
-- 12. GST & TAX CONFIGURATION
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tax_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  tax_type public.tax_type NOT NULL DEFAULT 'gst',
  total_rate_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  cgst_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  sgst_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  igst_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  hsn_code TEXT,
  effective_from DATE,
  effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tax_category_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tax_rate_id UUID NOT NULL REFERENCES public.tax_rates(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  UNIQUE (tax_rate_id, category_id)
);

-- ============================================================================
-- 13. CUSTOMER PROFILES & ADDRESSES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  status public.record_status NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  label TEXT,
  recipient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line_1 TEXT NOT NULL,
  address_line_2 TEXT,
  landmark TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'India',
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 14. ORDER TABLES (Historical Snapshots)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.customer_profiles(id) ON DELETE RESTRICT,
  customer_name_snapshot TEXT NOT NULL,
  customer_email_snapshot TEXT NOT NULL,
  customer_phone_snapshot TEXT,
  delivery_address_snapshot JSONB NOT NULL,
  order_status public.order_status NOT NULL DEFAULT 'pending',
  payment_method public.payment_method_type NOT NULL,
  payment_status public.payment_status_type NOT NULL DEFAULT 'pending',
  subtotal_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  discount_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  shipping_charge_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  tax_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cgst_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  sgst_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  igst_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  tax_registration_snapshot JSONB,
  shipping_zone_snapshot JSONB,
  cancellation_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 15. ORDER ITEM SNAPSHOT TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  product_name_snapshot TEXT NOT NULL,
  sku_snapshot TEXT NOT NULL,
  variant_description_snapshot TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  mrp_inr_snapshot NUMERIC(12, 2) NOT NULL,
  selling_price_inr_snapshot NUMERIC(12, 2) NOT NULL,
  discount_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  tax_rate_percent_snapshot NUMERIC(5, 2) NOT NULL DEFAULT 0,
  tax_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  line_total_inr NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 16. ORDER STATUS HISTORY
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  previous_status public.order_status,
  new_status public.order_status NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 17. PAYMENT RECORD FOUNDATION
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.payment_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  payment_method public.payment_method_type NOT NULL,
  payment_status public.payment_status_type NOT NULL DEFAULT 'pending',
  amount_inr NUMERIC(12, 2) NOT NULL,
  gateway_name TEXT NOT NULL DEFAULT 'manual',
  gateway_order_id TEXT,
  gateway_payment_id TEXT,
  gateway_payload JSONB,
  recorded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 18. SHIPPING CONFIGURATION
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.shipping_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_name TEXT NOT NULL,
  description TEXT,
  states TEXT[] NOT NULL DEFAULT '{}',
  pincode_prefixes TEXT[] NOT NULL DEFAULT '{}',
  shipping_charge_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  free_shipping_threshold_inr NUMERIC(12, 2),
  estimated_delivery_text TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 19. BANNER & HOMEPAGE CONTENT TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  placement public.banner_placement NOT NULL DEFAULT 'hero',
  cta_text TEXT,
  destination_path TEXT,
  desktop_image_url TEXT NOT NULL,
  desktop_storage_path TEXT,
  mobile_image_url TEXT,
  mobile_storage_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 20. WEBSITE SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.website_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  brand_name TEXT NOT NULL DEFAULT 'NI HAO',
  tagline TEXT NOT NULL DEFAULT 'South Indian Chinese',
  logo_url TEXT,
  logo_storage_path TEXT,
  support_email TEXT,
  support_phone TEXT,
  business_address TEXT,
  business_city TEXT,
  business_state TEXT,
  business_pincode TEXT,
  currency_code TEXT NOT NULL DEFAULT 'INR',
  language_code TEXT NOT NULL DEFAULT 'en',
  is_gst_registered BOOLEAN NOT NULL DEFAULT false,
  gstin TEXT,
  legal_business_name TEXT,
  fssai_license TEXT,
  default_shipping_charge_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  default_free_shipping_threshold_inr NUMERIC(12, 2),
  default_theme TEXT NOT NULL DEFAULT 'system',
  announcement_text TEXT,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 21. NOTIFICATION TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type public.notification_type NOT NULL DEFAULT 'system',
  entity_type TEXT,
  entity_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 22. ACTIVITY LOGS (Immutable Audit Trail)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 23. PRIMARY KEYS & FOREIGN KEYS VERIFICATION (Deferred Cross-Table FKs)
-- ============================================================================
DO $$ BEGIN
  ALTER TABLE public.products
    ADD CONSTRAINT fk_products_tax_rate
    FOREIGN KEY (tax_rate_id) REFERENCES public.tax_rates(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.promotions
    ADD CONSTRAINT fk_promotions_banner
    FOREIGN KEY (banner_id) REFERENCES public.banners(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 24. CHECK CONSTRAINTS & UNIQUE CONSTRAINTS
-- ============================================================================
DO $$ BEGIN
  ALTER TABLE public.categories
    ADD CONSTRAINT chk_categories_no_self_parent CHECK (parent_id IS NULL OR parent_id <> id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.products
    ADD CONSTRAINT chk_products_prices CHECK (
      mrp_inr >= 0 AND selling_price_inr >= 0 AND (mrp_inr = 0 OR selling_price_inr <= mrp_inr)
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.product_variants
    ADD CONSTRAINT chk_variants_prices CHECK (
      mrp_inr >= 0 AND selling_price_inr >= 0 AND (mrp_inr = 0 OR selling_price_inr <= mrp_inr)
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.product_variants
    ADD CONSTRAINT chk_variants_multipack CHECK (multipack_quantity IS NULL OR multipack_quantity > 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.inventory_levels
    ADD CONSTRAINT chk_inventory_non_negative CHECK (
      (allow_negative_stock = true OR current_stock >= 0)
      AND reserved_stock >= 0
      AND low_stock_threshold >= 0
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.inventory_batches
    ADD CONSTRAINT chk_batches_quantities CHECK (
      initial_quantity >= 0
      AND remaining_quantity >= 0
      AND damaged_quantity >= 0
      AND expired_quantity >= 0
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.inventory_movements
    ADD CONSTRAINT chk_movement_reason_nonempty CHECK (length(trim(reason)) > 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.promotions
    ADD CONSTRAINT chk_promotions_dates CHECK (ends_at >= starts_at);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.promotions
    ADD CONSTRAINT chk_promotions_value CHECK (
      discount_value > 0 AND (discount_type <> 'percentage' OR discount_value <= 100)
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.tax_rates
    ADD CONSTRAINT chk_tax_rates_percent CHECK (
      total_rate_percent >= 0 AND total_rate_percent <= 100
      AND cgst_percent >= 0 AND sgst_percent >= 0 AND igst_percent >= 0
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.orders
    ADD CONSTRAINT chk_orders_totals CHECK (
      subtotal_inr >= 0 AND discount_amount_inr >= 0 AND shipping_charge_inr >= 0
      AND tax_amount_inr >= 0 AND total_amount_inr >= 0
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.order_items
    ADD CONSTRAINT chk_order_items_qty_price CHECK (
      quantity > 0 AND mrp_inr_snapshot >= 0 AND selling_price_inr_snapshot >= 0 AND line_total_inr >= 0
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.shipping_zones
    ADD CONSTRAINT chk_shipping_zones_charge CHECK (
      shipping_charge_inr >= 0 AND (free_shipping_threshold_inr IS NULL OR free_shipping_threshold_inr >= 0)
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.website_settings
    ADD CONSTRAINT chk_website_settings_singleton CHECK (id = 1);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.website_settings
    ADD CONSTRAINT chk_website_settings_theme CHECK (default_theme IN ('light', 'dark', 'system'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 25. PERFORMANCE INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_admin_profiles_active ON public.admin_profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_parent_order ON public.categories(parent_id, display_order);
CREATE INDEX IF NOT EXISTS idx_products_category_status ON public.products(category_id, status);
CREATE INDEX IF NOT EXISTS idx_products_brand_status ON public.products(brand_id, status);
CREATE INDEX IF NOT EXISTS idx_products_status_created ON public.products(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_variants_product ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id, display_order);
CREATE INDEX IF NOT EXISTS idx_inventory_batches_variant_expiry ON public.inventory_batches(variant_id, expiry_date);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_variant_created ON public.inventory_movements(variant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_promotions_active_window ON public.promotions(status, starts_at, ends_at);
CREATE INDEX IF NOT EXISTS idx_customer_addresses_customer ON public.customer_addresses(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_created ON public.orders(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON public.orders(order_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order ON public.order_status_history(order_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_records_order ON public.payment_records(order_id);
CREATE INDEX IF NOT EXISTS idx_banners_placement_order ON public.banners(placement, is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_read_created ON public.admin_notifications(is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON public.activity_logs(entity_type, entity_id);

-- ============================================================================
-- 26. TIMESTAMP UPDATE FUNCTIONS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 27. BUSINESS-OPERATION FUNCTIONS
-- ============================================================================

-- Trusted Admin Authorization Check (Never relies on editable JWT metadata)
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles ap
    WHERE ap.id = auth.uid()
      AND ap.is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO authenticated, anon;

-- Record an admin activity log entry safely
CREATE OR REPLACE FUNCTION public.log_admin_activity(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_actor_id UUID := auth.uid();
  v_actor_email TEXT;
  v_log_id UUID;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  SELECT email INTO v_actor_email FROM public.admin_profiles WHERE id = v_actor_id;

  INSERT INTO public.activity_logs (actor_id, actor_email, action, entity_type, entity_id, metadata)
  VALUES (v_actor_id, v_actor_email, p_action, p_entity_type, p_entity_id, p_metadata)
  RETURNING id INTO v_log_id;

  RETURN v_log_id;
END;
$$;

REVOKE ALL ON FUNCTION public.log_admin_activity(TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.log_admin_activity(TEXT, TEXT, TEXT, JSONB) TO authenticated;

-- Atomic Inventory Adjustment + Movement Audit + Low-Stock Notification
CREATE OR REPLACE FUNCTION public.adjust_variant_inventory(
  p_variant_id UUID,
  p_movement_type public.inventory_movement_type,
  p_quantity_change INTEGER,
  p_reason TEXT,
  p_batch_id UUID DEFAULT NULL,
  p_supplier_id UUID DEFAULT NULL
)
RETURNS TABLE (
  variant_id UUID,
  previous_quantity INTEGER,
  resulting_quantity INTEGER,
  movement_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_actor_id UUID := auth.uid();
  v_level public.inventory_levels%ROWTYPE;
  v_new_qty INTEGER;
  v_movement_id UUID;
  v_variant_label TEXT;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  IF p_quantity_change = 0 THEN
    RAISE EXCEPTION 'Quantity change cannot be zero';
  END IF;

  IF p_reason IS NULL OR length(trim(p_reason)) = 0 THEN
    RAISE EXCEPTION 'Adjustment reason is required';
  END IF;

  -- Lock inventory row or initialize if missing
  INSERT INTO public.inventory_levels (variant_id, current_stock)
  VALUES (p_variant_id, 0)
  ON CONFLICT (variant_id) DO NOTHING;

  SELECT * INTO v_level
  FROM public.inventory_levels
  WHERE inventory_levels.variant_id = p_variant_id
  FOR UPDATE;

  v_new_qty := v_level.current_stock + p_quantity_change;

  IF NOT v_level.allow_negative_stock AND v_new_qty < 0 THEN
    RAISE EXCEPTION 'Insufficient stock: cannot reduce below zero (current: %, delta: %)', v_level.current_stock, p_quantity_change;
  END IF;

  UPDATE public.inventory_levels
  SET current_stock = v_new_qty,
      updated_at = now()
  WHERE id = v_level.id;

  IF p_batch_id IS NOT NULL THEN
    UPDATE public.inventory_batches
    SET remaining_quantity = GREATEST(0, remaining_quantity + p_quantity_change),
        damaged_quantity = CASE WHEN p_movement_type = 'damaged' THEN damaged_quantity + ABS(p_quantity_change) ELSE damaged_quantity END,
        expired_quantity = CASE WHEN p_movement_type = 'expired' THEN expired_quantity + ABS(p_quantity_change) ELSE expired_quantity END,
        updated_at = now()
    WHERE id = p_batch_id AND inventory_batches.variant_id = p_variant_id;
  END IF;

  INSERT INTO public.inventory_movements (
    variant_id,
    batch_id,
    supplier_id,
    movement_type,
    quantity_change,
    previous_quantity,
    resulting_quantity,
    reason,
    reference_type,
    actor_id
  )
  VALUES (
    p_variant_id,
    p_batch_id,
    p_supplier_id,
    p_movement_type,
    p_quantity_change,
    v_level.current_stock,
    v_new_qty,
    trim(p_reason),
    'admin_adjustment',
    v_actor_id
  )
  RETURNING id INTO v_movement_id;

  SELECT p.name || ' (' || pv.variant_name || ')' INTO v_variant_label
  FROM public.product_variants pv
  JOIN public.products p ON p.id = pv.product_id
  WHERE pv.id = p_variant_id;

  IF v_new_qty = 0 THEN
    INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
    VALUES (
      'Out of Stock Alert',
      COALESCE(v_variant_label, 'Variant') || ' has reached 0 units.',
      'out_of_stock',
      'product_variant',
      p_variant_id
    );
  ELSIF v_new_qty <= v_level.low_stock_threshold THEN
    INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
    VALUES (
      'Low Stock Alert',
      COALESCE(v_variant_label, 'Variant') || ' is low on stock (' || v_new_qty || ' remaining).',
      'low_stock',
      'product_variant',
      p_variant_id
    );
  END IF;

  PERFORM public.log_admin_activity(
    'inventory.adjusted',
    'product_variant',
    p_variant_id::TEXT,
    jsonb_build_object(
      'movement_type', p_movement_type,
      'previous_quantity', v_level.current_stock,
      'quantity_change', p_quantity_change,
      'resulting_quantity', v_new_qty,
      'reason', trim(p_reason)
    )
  );

  RETURN QUERY SELECT p_variant_id, v_level.current_stock, v_new_qty, v_movement_id;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_variant_inventory(UUID, public.inventory_movement_type, INTEGER, TEXT, UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.adjust_variant_inventory(UUID, public.inventory_movement_type, INTEGER, TEXT, UUID, UUID) TO authenticated;

-- Validated Order Status Update + History + Audit Log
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

REVOKE ALL ON FUNCTION public.update_order_status_admin(UUID, public.order_status, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_order_status_admin(UUID, public.order_status, TEXT, TEXT) TO authenticated;

-- Immutable Audit & Ledger Guard
CREATE OR REPLACE FUNCTION public.prevent_audit_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Audit and inventory ledger records are immutable and cannot be updated or deleted';
END;
$$;

-- ============================================================================
-- 28. DATABASE TRIGGERS
-- ============================================================================
DO $$ DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'admin_profiles', 'brands', 'categories', 'suppliers', 'products',
    'product_variants', 'inventory_levels', 'inventory_batches', 'promotions',
    'tax_rates', 'customer_profiles', 'customer_addresses', 'orders',
    'payment_records', 'shipping_zones', 'banners', 'website_settings'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END $$;

DROP TRIGGER IF EXISTS trg_activity_logs_immutable ON public.activity_logs;
CREATE TRIGGER trg_activity_logs_immutable
  BEFORE UPDATE OR DELETE ON public.activity_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_mutation();

DROP TRIGGER IF EXISTS trg_inventory_movements_immutable ON public.inventory_movements;
CREATE TRIGGER trg_inventory_movements_immutable
  BEFORE UPDATE OR DELETE ON public.inventory_movements
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_mutation();

-- ============================================================================
-- 29. ENABLE ROW LEVEL SECURITY
-- ============================================================================
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotion_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotion_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_category_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 30. RLS POLICIES
-- ============================================================================
-- Note: Only active rows in `public.admin_profiles` pass `public.is_active_admin()`.
-- Authenticated users without an active `admin_profiles` row receive zero admin access.

-- Admin self-read + active admin management
CREATE POLICY "Admins read own or all admin profiles"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_active_admin());

CREATE POLICY "Active admins update own profile"
  ON public.admin_profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND public.is_active_admin())
  WITH CHECK (id = auth.uid() AND public.is_active_admin());

CREATE POLICY "Active admins manage permissions"
  ON public.admin_permissions FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Active admins manage role permissions"
  ON public.admin_role_permissions FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Public catalogue read (only active records) + Admin full access
CREATE POLICY "Public read active brands"
  ON public.brands FOR SELECT
  TO anon, authenticated
  USING (status = 'active' OR public.is_active_admin());

CREATE POLICY "Admins manage brands"
  ON public.brands FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Public read active categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (status = 'active' OR public.is_active_admin());

CREATE POLICY "Admins manage categories"
  ON public.categories FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage suppliers"
  ON public.suppliers FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Public read active products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (status = 'active' OR public.is_active_admin());

CREATE POLICY "Admins manage products"
  ON public.products FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Public read active variants"
  ON public.product_variants FOR SELECT
  TO anon, authenticated
  USING (
    public.is_active_admin()
    OR (
      status = 'active'
      AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'active')
    )
  );

CREATE POLICY "Admins manage variants"
  ON public.product_variants FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Public read product images for active products"
  ON public.product_images FOR SELECT
  TO anon, authenticated
  USING (
    public.is_active_admin()
    OR EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'active')
  );

CREATE POLICY "Admins manage product images"
  ON public.product_images FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Inventory, Batches, Movements (Admin Only)
CREATE POLICY "Admins manage inventory levels"
  ON public.inventory_levels FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage inventory batches"
  ON public.inventory_batches FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins read and insert inventory movements"
  ON public.inventory_movements FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "Admins insert inventory movements"
  ON public.inventory_movements FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

-- Promotions & Banners
CREATE POLICY "Public read active promotions"
  ON public.promotions FOR SELECT
  TO anon, authenticated
  USING (status = 'active' OR public.is_active_admin());

CREATE POLICY "Admins manage promotions"
  ON public.promotions FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage promotion products"
  ON public.promotion_products FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage promotion categories"
  ON public.promotion_categories FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Public read active banners"
  ON public.banners FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_active_admin());

CREATE POLICY "Admins manage banners"
  ON public.banners FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Tax & Shipping Settings
CREATE POLICY "Admins manage tax rates"
  ON public.tax_rates FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage tax category rules"
  ON public.tax_category_rules FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage shipping zones"
  ON public.shipping_zones FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Customers, Addresses, Orders, Payments (Strict PII & Financial Protection)
CREATE POLICY "Admins or owner read customer profile"
  ON public.customer_profiles FOR SELECT
  TO authenticated
  USING (public.is_active_admin() OR auth_user_id = auth.uid());

CREATE POLICY "Admins manage customer profiles"
  ON public.customer_profiles FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins or owner read customer addresses"
  ON public.customer_addresses FOR SELECT
  TO authenticated
  USING (
    public.is_active_admin()
    OR EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  );

CREATE POLICY "Admins manage customer addresses"
  ON public.customer_addresses FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins or owner read orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (
    public.is_active_admin()
    OR EXISTS (
      SELECT 1 FROM public.customer_profiles cp
      WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()
    )
  );

CREATE POLICY "Admins manage orders"
  ON public.orders FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins or owner read order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    public.is_active_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      JOIN public.customer_profiles cp ON cp.id = o.customer_id
      WHERE o.id = order_id AND cp.auth_user_id = auth.uid()
    )
  );

CREATE POLICY "Admins manage order items"
  ON public.order_items FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage order status history"
  ON public.order_status_history FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage payment records"
  ON public.payment_records FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Website Settings, Notifications & Activity Logs (Admin Only)
CREATE POLICY "Admins manage website settings"
  ON public.website_settings FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage notifications"
  ON public.admin_notifications FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins read activity logs"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "Admins insert activity logs"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

-- ============================================================================
-- 31. STORAGE BUCKET CONFIGURATION
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('brand-assets', 'brand-assets', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('category-images', 'category-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('campaign-banners', 'campaign-banners', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ============================================================================
-- 32. STORAGE ACCESS POLICIES
-- ============================================================================
DO $$ BEGIN
  CREATE POLICY "Public read Ni Hao media buckets"
    ON storage.objects FOR SELECT
    TO anon, authenticated
    USING (bucket_id IN ('product-images', 'brand-assets', 'category-images', 'campaign-banners'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Active admins upload Ni Hao media"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
      bucket_id IN ('product-images', 'brand-assets', 'category-images', 'campaign-banners')
      AND public.is_active_admin()
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Active admins update Ni Hao media"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
      bucket_id IN ('product-images', 'brand-assets', 'category-images', 'campaign-banners')
      AND public.is_active_admin()
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Active admins delete Ni Hao media"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
      bucket_id IN ('product-images', 'brand-assets', 'category-images', 'campaign-banners')
      AND public.is_active_admin()
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 33. ESSENTIAL INITIAL CONFIGURATION RECORDS
-- ============================================================================
INSERT INTO public.website_settings (
  id,
  brand_name,
  tagline,
  currency_code,
  language_code,
  is_gst_registered,
  default_shipping_charge_inr,
  default_theme,
  announcement_text
)
VALUES (
  1,
  'NI HAO',
  'South Indian Chinese',
  'INR',
  'en',
  false,
  0,
  'system',
  'NI HAO — INSTANT FOOD, RAMEN & IMPORTED SNACKS ACROSS INDIA'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.admin_permissions (code, module, description)
VALUES
  ('dashboard.view', 'dashboard', 'View business dashboard and sales analytics'),
  ('products.manage', 'products', 'Create, edit, archive products, variants, and images'),
  ('categories.manage', 'categories', 'Manage dynamic categories and subcategories'),
  ('brands.manage', 'brands', 'Manage food brands and manufacturers'),
  ('suppliers.manage', 'suppliers', 'Manage direct inventory suppliers'),
  ('inventory.manage', 'inventory', 'Adjust stock, batches, expiry, and movement logs'),
  ('orders.manage', 'orders', 'View orders and update order statuses'),
  ('customers.manage', 'customers', 'View customer profiles and order history'),
  ('promotions.manage', 'promotions', 'Manage discount campaigns and promotional scopes'),
  ('banners.manage', 'banners', 'Manage homepage banners and editorial content'),
  ('shipping.manage', 'shipping', 'Configure shipping zones and delivery rules'),
  ('tax.manage', 'tax', 'Configure GST and tax rules'),
  ('notifications.manage', 'notifications', 'View and acknowledge administrative notifications'),
  ('activity_logs.view', 'activity_logs', 'Inspect immutable audit activity logs'),
  ('settings.manage', 'settings', 'Manage website and business configuration')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.admin_role_permissions (role, permission_id)
SELECT 'super_admin'::public.admin_role_type, id FROM public.admin_permissions
ON CONFLICT DO NOTHING;

INSERT INTO public.admin_role_permissions (role, permission_id)
SELECT 'admin'::public.admin_role_type, id FROM public.admin_permissions
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 34. FINAL VERIFICATION QUERIES
-- ============================================================================
-- Run these queries after execution to verify database setup:
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

SELECT id, name, public, file_size_limit
FROM storage.buckets
WHERE id IN ('product-images', 'brand-assets', 'category-images', 'campaign-banners')
ORDER BY id;

SELECT routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN ('is_active_admin', 'adjust_variant_inventory', 'update_order_status_admin', 'log_admin_activity', 'set_updated_at', 'prevent_audit_mutation')
ORDER BY routine_name;
