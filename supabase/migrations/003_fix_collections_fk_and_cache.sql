-- ============================================================================
-- MIGRATION 003: VERIFY & REPAIR COLLECTIONS / COLLECTION_PRODUCTS FOREIGN KEYS
--                AND REFRESH SUPABASE / POSTGREST SCHEMA CACHE
-- ============================================================================
-- Safe, idempotent migration:
--   1. Preserves all existing tables and data (never drops/recreates tables).
--   2. Ensures `public.collections` and `public.collection_products` exist.
--   3. Removes any orphaned `collection_products` rows before adding FKs.
--   4. Inspects `pg_constraint` and adds missing FKs without creating duplicates:
--        - `collection_products.product_id` -> `public.products(id)` ON DELETE CASCADE
--        - `collection_products.collection_id` -> `public.collections(id)` ON DELETE CASCADE
--   5. Preserves & ensures RLS policies for public active read & active admin write.
--   6. Refreshes PostgREST schema cache (`NOTIFY pgrst, 'reload schema'`).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 01. ENSURE TABLES EXIST (NON-DESTRUCTIVE)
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
  PRIMARY KEY (collection_id, product_id)
);

-- ----------------------------------------------------------------------------
-- 02. REMOVE ORPHANED RECORDS BEFORE ADDING FOREIGN KEYS
-- ----------------------------------------------------------------------------
DELETE FROM public.collection_products cp
WHERE NOT EXISTS (
  SELECT 1 FROM public.products p WHERE p.id = cp.product_id
)
OR NOT EXISTS (
  SELECT 1 FROM public.collections c WHERE c.id = cp.collection_id
);

-- ----------------------------------------------------------------------------
-- 03. ADD MISSING FOREIGN KEY CONSTRAINTS WITHOUT DUPLICATES
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    JOIN pg_attribute att ON att.attrelid = rel.oid AND att.attnum = ANY(con.conkey)
    WHERE nsp.nspname = 'public'
      AND rel.relname = 'collection_products'
      AND con.contype = 'f'
      AND att.attname = 'product_id'
      AND con.confrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.collection_products
      ADD CONSTRAINT fk_collection_products_product
      FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    JOIN pg_attribute att ON att.attrelid = rel.oid AND att.attnum = ANY(con.conkey)
    WHERE nsp.nspname = 'public'
      AND rel.relname = 'collection_products'
      AND con.contype = 'f'
      AND att.attname = 'collection_id'
      AND con.confrelid = 'public.collections'::regclass
  ) THEN
    ALTER TABLE public.collection_products
      ADD CONSTRAINT fk_collection_products_collection
      FOREIGN KEY (collection_id) REFERENCES public.collections(id) ON DELETE CASCADE;
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 04. ENSURE PERFORMANCE INDEXES & UPDATED_AT TRIGGER
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_collections_status_order
  ON public.collections(status, display_order);

CREATE INDEX IF NOT EXISTS idx_collection_products_product
  ON public.collection_products(product_id);

CREATE INDEX IF NOT EXISTS idx_collection_products_collection
  ON public.collection_products(collection_id);

DROP TRIGGER IF EXISTS trg_collections_updated_at ON public.collections;
CREATE TRIGGER trg_collections_updated_at
  BEFORE UPDATE ON public.collections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 05. PRESERVE & ENSURE ROW LEVEL SECURITY POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_products ENABLE ROW LEVEL SECURITY;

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

-- ----------------------------------------------------------------------------
-- 06. REFRESH SUPABASE / POSTGREST SCHEMA CACHE
-- ----------------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';

-- ----------------------------------------------------------------------------
-- 07. VERIFICATION QUERIES (READ-ONLY)
-- ----------------------------------------------------------------------------
SELECT
  tc.constraint_name,
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
  AND tc.table_name = 'collection_products'
ORDER BY tc.constraint_name;
