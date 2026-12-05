-- ============================================================================
-- MIGRATION 008: PHASE 3 — STAFF PANEL, RBAC & STAFF MANAGEMENT SYSTEM
-- ============================================================================
-- Safe, idempotent migration integrating the Staff Panel with Ni Hao's shared
-- Supabase database, Auth, RLS, Storage, and existing Admin/Storefront tables.
--
-- Features:
--   1. Staff enums (`staff_account_status`, `staff_task_priority`,
--      `staff_task_status`, `support_ticket_status`, `staff_notification_category`)
--   2. Configurable Staff Roles (`staff_roles`), Permissions (`staff_permissions`),
--      Role-Permission mappings (`staff_role_permissions`), Staff Profiles
--      (`staff_profiles`), Individual Overrides (`staff_permission_overrides`),
--      and Permission Audit Logs (`staff_permission_audit_logs`)
--   3. Staff Tasks (`staff_tasks`, `staff_task_comments`), Customer Support
--      (`support_tickets`, `support_ticket_messages`), Staff Notifications
--      (`staff_notifications`), and Immutable Staff Activity Logs (`staff_activity_logs`)
--   4. PostgreSQL Permission Engine (`is_active_staff()`, `staff_has_permission()`,
--      `get_my_staff_context()`) enforcing: REVOKE > GRANT > ROLE
--   5. Anti-privilege-escalation trigger preventing staff from editing own role/status
--   6. Permission-aware updates to `adjust_variant_inventory()` and
--      `update_order_status_admin()` (preserving strict order transitions & immutability)
--   7. Additive RLS policies on operational tables (strictly read-only Finance/Payment)
--   8. `staff-avatars` Storage bucket & policies
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 01. PHASE 3 ENUMS
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.staff_account_status AS ENUM ('active', 'suspended', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.staff_task_priority AS ENUM ('low', 'medium', 'high', 'urgent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.staff_task_status AS ENUM (
    'pending',
    'accepted',
    'in_progress',
    'under_review',
    'completed',
    'rejected',
    'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.support_ticket_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.staff_notification_category AS ENUM (
    'task',
    'order',
    'inventory',
    'expiry',
    'delivery',
    'permission',
    'announcement',
    'system'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 02. STAFF ROLES, PERMISSIONS, PROFILES & OVERRIDES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.staff_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  is_system_role BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.staff_permissions (
  code TEXT PRIMARY KEY,
  module TEXT NOT NULL,
  label TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.staff_role_permissions (
  role_id UUID NOT NULL REFERENCES public.staff_roles(id) ON DELETE CASCADE,
  permission_code TEXT NOT NULL REFERENCES public.staff_permissions(code) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_code)
);

CREATE TABLE IF NOT EXISTS public.staff_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  staff_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  avatar_url TEXT,
  avatar_storage_path TEXT,
  role_id UUID NOT NULL REFERENCES public.staff_roles(id) ON DELETE RESTRICT,
  status public.staff_account_status NOT NULL DEFAULT 'active',
  responsibilities TEXT,
  joined_at DATE NOT NULL DEFAULT CURRENT_DATE,
  last_login_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.staff_permission_overrides (
  staff_id UUID NOT NULL REFERENCES public.staff_profiles(id) ON DELETE CASCADE,
  permission_code TEXT NOT NULL REFERENCES public.staff_permissions(code) ON DELETE CASCADE,
  effect TEXT NOT NULL CHECK (effect IN ('grant', 'revoke')),
  reason TEXT,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (staff_id, permission_code)
);

CREATE TABLE IF NOT EXISTS public.staff_permission_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES public.staff_profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  previous_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  new_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  reason TEXT,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 03. STAFF TASKS & TASK COMMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.staff_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID NOT NULL REFERENCES public.staff_profiles(id) ON DELETE RESTRICT,
  assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  priority public.staff_task_priority NOT NULL DEFAULT 'medium',
  status public.staff_task_status NOT NULL DEFAULT 'pending',
  due_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.staff_task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.staff_tasks(id) ON DELETE CASCADE,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 04. MINIMAL CUSTOMER SUPPORT TICKETS (Reuses customer_profiles & orders)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.customer_profiles(id) ON DELETE RESTRICT,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'order_issue',
  priority public.staff_task_priority NOT NULL DEFAULT 'medium',
  status public.support_ticket_status NOT NULL DEFAULT 'open',
  assigned_to UUID REFERENCES public.staff_profiles(id) ON DELETE SET NULL,
  internal_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('customer', 'staff', 'admin')),
  sender_name TEXT NOT NULL,
  message TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 05. STAFF NOTIFICATIONS & IMMUTABLE STAFF ACTIVITY LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.staff_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_staff_id UUID REFERENCES public.staff_profiles(id) ON DELETE CASCADE,
  required_permission TEXT,
  category public.staff_notification_category NOT NULL DEFAULT 'system',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link_path TEXT,
  entity_type TEXT,
  entity_id TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.staff_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID REFERENCES public.staff_profiles(id) ON DELETE RESTRICT,
  staff_name TEXT NOT NULL,
  staff_email TEXT NOT NULL,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  previous_value JSONB,
  new_value JSONB,
  context JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 06. INDEXES & SEQUENCES
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.staff_code_seq START 1001;
CREATE SEQUENCE IF NOT EXISTS public.staff_task_seq START 1001;
CREATE SEQUENCE IF NOT EXISTS public.support_ticket_seq START 1001;

CREATE INDEX IF NOT EXISTS idx_staff_profiles_role ON public.staff_profiles(role_id);
CREATE INDEX IF NOT EXISTS idx_staff_profiles_status ON public.staff_profiles(status);
CREATE INDEX IF NOT EXISTS idx_staff_tasks_assigned_to ON public.staff_tasks(assigned_to, status);
CREATE INDEX IF NOT EXISTS idx_staff_tasks_due ON public.staff_tasks(due_at);
CREATE INDEX IF NOT EXISTS idx_support_tickets_customer ON public.support_tickets(customer_id, status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_assigned ON public.support_tickets(assigned_to, status);
CREATE INDEX IF NOT EXISTS idx_staff_notifications_recipient ON public.staff_notifications(recipient_staff_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_staff_activity_logs_staff_created ON public.staff_activity_logs(staff_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_staff_activity_logs_module ON public.staff_activity_logs(module, created_at DESC);

-- ----------------------------------------------------------------------------
-- 07. UPDATED_AT & IMMUTABILITY TRIGGERS
-- ----------------------------------------------------------------------------
DO $$ DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'staff_roles', 'staff_profiles', 'staff_tasks', 'support_tickets'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END $$;

DROP TRIGGER IF EXISTS trg_staff_activity_logs_immutable ON public.staff_activity_logs;
CREATE TRIGGER trg_staff_activity_logs_immutable
  BEFORE UPDATE OR DELETE ON public.staff_activity_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_mutation();

DROP TRIGGER IF EXISTS trg_staff_permission_audit_immutable ON public.staff_permission_audit_logs;
CREATE TRIGGER trg_staff_permission_audit_immutable
  BEFORE UPDATE OR DELETE ON public.staff_permission_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_mutation();

-- Prevent staff members from escalating their own role, status, email, or responsibilities
CREATE OR REPLACE FUNCTION public.guard_staff_profile_self_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF public.is_active_admin() THEN
    RETURN NEW;
  END IF;

  IF OLD.id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Forbidden: staff cannot modify other staff profiles';
  END IF;

  IF NEW.role_id IS DISTINCT FROM OLD.role_id
    OR NEW.status IS DISTINCT FROM OLD.status
    OR NEW.staff_code IS DISTINCT FROM OLD.staff_code
    OR NEW.email IS DISTINCT FROM OLD.email
    OR NEW.responsibilities IS DISTINCT FROM OLD.responsibilities
    OR NEW.joined_at IS DISTINCT FROM OLD.joined_at THEN
    RAISE EXCEPTION 'Forbidden: staff cannot alter their own role, status, email, staff code, or responsibilities';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_staff_profile_self_update ON public.staff_profiles;
CREATE TRIGGER trg_guard_staff_profile_self_update
  BEFORE UPDATE ON public.staff_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_staff_profile_self_update();

-- ----------------------------------------------------------------------------
-- 08. PERMISSION RESOLUTION ENGINE (REVOKE > GRANT > ROLE)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_active_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.staff_profiles sp
    JOIN public.staff_roles sr ON sr.id = sp.role_id
    WHERE sp.id = auth.uid()
      AND sp.status = 'active'
      AND sr.is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_staff() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_staff() TO authenticated, anon;

CREATE OR REPLACE FUNCTION public.staff_has_permission(p_code TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_role_id UUID;
  v_override TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  SELECT sp.role_id INTO v_role_id
  FROM public.staff_profiles sp
  JOIN public.staff_roles sr ON sr.id = sp.role_id
  WHERE sp.id = v_uid
    AND sp.status = 'active'
    AND sr.is_active = true;

  IF v_role_id IS NULL THEN
    RETURN false;
  END IF;

  -- Precedence Step 1 & 2: Check explicit individual override (REVOKE strictly wins)
  SELECT spo.effect INTO v_override
  FROM public.staff_permission_overrides spo
  WHERE spo.staff_id = v_uid
    AND spo.permission_code = p_code;

  IF v_override = 'revoke' THEN
    RETURN false;
  END IF;
  IF v_override = 'grant' THEN
    RETURN true;
  END IF;

  -- Precedence Step 3: Role-based permission
  RETURN EXISTS (
    SELECT 1
    FROM public.staff_role_permissions srp
    WHERE srp.role_id = v_role_id
      AND srp.permission_code = p_code
  );
END;
$$;

REVOKE ALL ON FUNCTION public.staff_has_permission(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.staff_has_permission(TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_my_staff_context()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_profile public.staff_profiles%ROWTYPE;
  v_role public.staff_roles%ROWTYPE;
  v_perms TEXT[];
  v_overrides JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_profile FROM public.staff_profiles WHERE id = v_uid;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_role FROM public.staff_roles WHERE id = v_profile.role_id;

  SELECT COALESCE(array_agg(sp.code ORDER BY sp.code), ARRAY[]::TEXT[])
  INTO v_perms
  FROM public.staff_permissions sp
  WHERE public.staff_has_permission(sp.code);

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'permission_code', spo.permission_code,
    'effect', spo.effect,
    'reason', spo.reason
  )), '[]'::jsonb)
  INTO v_overrides
  FROM public.staff_permission_overrides spo
  WHERE spo.staff_id = v_uid;

  RETURN jsonb_build_object(
    'profile', row_to_json(v_profile),
    'role', row_to_json(v_role),
    'permissions', to_jsonb(v_perms),
    'overrides', v_overrides
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_staff_context() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_staff_context() TO authenticated;

-- ----------------------------------------------------------------------------
-- 09. STAFF AUDIT, LOGIN & WORKFLOW RPC FUNCTIONS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.log_staff_activity(
  p_action TEXT,
  p_module TEXT,
  p_target_type TEXT DEFAULT NULL,
  p_target_id TEXT DEFAULT NULL,
  p_previous_value JSONB DEFAULT NULL,
  p_new_value JSONB DEFAULT NULL,
  p_context JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_staff public.staff_profiles%ROWTYPE;
  v_id UUID;
BEGIN
  IF NOT public.is_active_staff() AND NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active staff or administrator required';
  END IF;

  SELECT * INTO v_staff FROM public.staff_profiles WHERE id = v_uid;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.staff_activity_logs (
    staff_id, staff_name, staff_email, action, module,
    target_type, target_id, previous_value, new_value, context
  )
  VALUES (
    v_uid, v_staff.full_name, v_staff.email, p_action, p_module,
    p_target_type, p_target_id, p_previous_value, p_new_value, COALESCE(p_context, '{}'::jsonb)
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.log_staff_activity(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.log_staff_activity(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, JSONB) TO authenticated;

CREATE OR REPLACE FUNCTION public.record_staff_login()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF NOT public.is_active_staff() THEN
    RAISE EXCEPTION 'Forbidden: active staff account required';
  END IF;

  UPDATE public.staff_profiles
  SET last_login_at = now(), updated_at = now()
  WHERE id = v_uid;

  PERFORM public.log_staff_activity('staff.login', 'authentication', 'staff_profile', v_uid::TEXT, NULL, jsonb_build_object('event', 'login'));
END;
$$;

REVOKE ALL ON FUNCTION public.record_staff_login() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_staff_login() TO authenticated;

-- Admin-only fallback to provision/link an existing auth.users UUID to staff_profiles
CREATE OR REPLACE FUNCTION public.admin_provision_staff_profile(
  p_user_id UUID,
  p_full_name TEXT,
  p_email TEXT,
  p_phone TEXT,
  p_role_id UUID,
  p_status public.staff_account_status DEFAULT 'active',
  p_responsibilities TEXT DEFAULT NULL,
  p_joined_at DATE DEFAULT CURRENT_DATE
)
RETURNS public.staff_profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_code TEXT;
  v_row public.staff_profiles%ROWTYPE;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'Auth user ID % does not exist in auth.users', p_user_id;
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'User ID % is already an administrator and cannot be enrolled as staff', p_user_id;
  END IF;

  v_code := 'NH-STF-' || lpad(nextval('public.staff_code_seq')::TEXT, 4, '0');

  INSERT INTO public.staff_profiles (
    id, staff_code, full_name, email, phone, role_id, status, responsibilities, joined_at, created_by
  )
  VALUES (
    p_user_id, v_code, trim(p_full_name), lower(trim(p_email)), NULLIF(trim(COALESCE(p_phone, '')), ''),
    p_role_id, p_status, NULLIF(trim(COALESCE(p_responsibilities, '')), ''), COALESCE(p_joined_at, CURRENT_DATE), auth.uid()
  )
  RETURNING * INTO v_row;

  INSERT INTO public.staff_permission_audit_logs (staff_id, action, new_state, reason, changed_by)
  VALUES (v_row.id, 'staff.created', row_to_json(v_row)::jsonb, 'Provisioned by administrator', auth.uid());

  INSERT INTO public.staff_notifications (recipient_staff_id, category, title, message, link_path, entity_type, entity_id)
  VALUES (
    v_row.id,
    'permission',
    'Welcome to Ni Hao Staff Operations',
    'Your staff account (' || v_row.staff_code || ') has been activated.',
    '/staff/dashboard',
    'staff_profile',
    v_row.id::TEXT
  );

  PERFORM public.log_admin_activity('staff.created', 'staff_profile', v_row.id::TEXT, jsonb_build_object('staff_code', v_row.staff_code, 'email', v_row.email, 'role_id', p_role_id));

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_provision_staff_profile(UUID, TEXT, TEXT, TEXT, UUID, public.staff_account_status, TEXT, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_provision_staff_profile(UUID, TEXT, TEXT, TEXT, UUID, public.staff_account_status, TEXT, DATE) TO authenticated;

-- Staff Task Status Transition RPC (enforces assignee/manager permissions)
CREATE OR REPLACE FUNCTION public.staff_update_task_status(
  p_task_id UUID,
  p_new_status public.staff_task_status
)
RETURNS public.staff_tasks
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_task public.staff_tasks%ROWTYPE;
  v_updated public.staff_tasks%ROWTYPE;
  v_is_manager BOOLEAN;
BEGIN
  v_is_manager := public.is_active_admin() OR public.staff_has_permission('tasks.manage');

  SELECT * INTO v_task FROM public.staff_tasks WHERE id = p_task_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Task not found';
  END IF;

  IF NOT v_is_manager AND v_task.assigned_to <> v_uid THEN
    RAISE EXCEPTION 'Forbidden: you can only update your own assigned tasks';
  END IF;

  IF NOT v_is_manager AND NOT public.staff_has_permission('tasks.update') AND NOT public.staff_has_permission('tasks.submit') THEN
    RAISE EXCEPTION 'Forbidden: missing task update permission';
  END IF;

  -- Non-managers cannot directly mark completed unless allowed or review-flow submits to under_review / completed
  IF NOT v_is_manager AND p_new_status IN ('cancelled', 'rejected') THEN
    RAISE EXCEPTION 'Forbidden: only managers or administrators can reject or cancel tasks';
  END IF;

  UPDATE public.staff_tasks
  SET status = p_new_status,
      accepted_at = CASE WHEN p_new_status = 'accepted' AND accepted_at IS NULL THEN now() ELSE accepted_at END,
      submitted_at = CASE WHEN p_new_status = 'under_review' AND submitted_at IS NULL THEN now() ELSE submitted_at END,
      completed_at = CASE WHEN p_new_status = 'completed' THEN now() ELSE completed_at END,
      updated_at = now()
  WHERE id = p_task_id
  RETURNING * INTO v_updated;

  IF public.is_active_staff() THEN
    PERFORM public.log_staff_activity(
      'task.status_updated',
      'tasks',
      'staff_task',
      p_task_id::TEXT,
      jsonb_build_object('status', v_task.status),
      jsonb_build_object('status', p_new_status),
      jsonb_build_object('task_code', v_task.task_code)
    );
  END IF;

  IF p_new_status = 'under_review' THEN
    INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
    VALUES (
      'Task Submitted for Review',
      'Task ' || v_task.task_code || ' (' || v_task.title || ') was submitted for review.',
      'system',
      'staff_task',
      p_task_id
    );
  END IF;

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.staff_update_task_status(UUID, public.staff_task_status) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.staff_update_task_status(UUID, public.staff_task_status) TO authenticated;

-- ----------------------------------------------------------------------------
-- 10. EXTEND EXISTING INVENTORY & ORDER RPCs FOR AUTHORIZED STAFF
-- ----------------------------------------------------------------------------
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
  v_is_admin BOOLEAN := public.is_active_admin();
  v_is_staff BOOLEAN := public.is_active_staff();
  v_level public.inventory_levels%ROWTYPE;
  v_new_qty INTEGER;
  v_movement_id UUID;
  v_variant_label TEXT;
BEGIN
  IF NOT v_is_admin THEN
    IF NOT v_is_staff OR NOT (
      public.staff_has_permission('inventory.adjust')
      OR public.staff_has_permission('inventory.update')
      OR (p_movement_type = 'stock_in' AND public.staff_has_permission('inventory.add'))
    ) THEN
      RAISE EXCEPTION 'Forbidden: active administrator or authorized inventory staff required';
    END IF;
  END IF;

  IF p_quantity_change = 0 THEN
    RAISE EXCEPTION 'Quantity change cannot be zero';
  END IF;

  IF p_reason IS NULL OR length(trim(p_reason)) = 0 THEN
    RAISE EXCEPTION 'Adjustment reason is required';
  END IF;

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
    variant_id, batch_id, supplier_id, movement_type, quantity_change,
    previous_quantity, resulting_quantity, reason, reference_type, actor_id
  )
  VALUES (
    p_variant_id, p_batch_id, p_supplier_id, p_movement_type, p_quantity_change,
    v_level.current_stock, v_new_qty, trim(p_reason),
    CASE WHEN v_is_admin THEN 'admin_adjustment' ELSE 'staff_adjustment' END,
    v_actor_id
  )
  RETURNING id INTO v_movement_id;

  SELECT p.name || ' (' || pv.variant_name || ')' INTO v_variant_label
  FROM public.product_variants pv
  JOIN public.products p ON p.id = pv.product_id
  WHERE pv.id = p_variant_id;

  IF v_new_qty = 0 THEN
    INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
    VALUES ('Out of Stock Alert', COALESCE(v_variant_label, 'Variant') || ' has reached 0 units.', 'out_of_stock', 'product_variant', p_variant_id);
    INSERT INTO public.staff_notifications (required_permission, category, title, message, link_path, entity_type, entity_id)
    VALUES ('inventory.alerts', 'inventory', 'Out of Stock Alert', COALESCE(v_variant_label, 'Variant') || ' has reached 0 units.', '/staff/inventory', 'product_variant', p_variant_id::TEXT);
  ELSIF v_new_qty <= v_level.low_stock_threshold THEN
    INSERT INTO public.admin_notifications (title, message, notification_type, entity_type, entity_id)
    VALUES ('Low Stock Alert', COALESCE(v_variant_label, 'Variant') || ' is low on stock (' || v_new_qty || ' remaining).', 'low_stock', 'product_variant', p_variant_id);
    INSERT INTO public.staff_notifications (required_permission, category, title, message, link_path, entity_type, entity_id)
    VALUES ('inventory.alerts', 'inventory', 'Low Stock Alert', COALESCE(v_variant_label, 'Variant') || ' is low on stock (' || v_new_qty || ' remaining).', '/staff/inventory', 'product_variant', p_variant_id::TEXT);
  END IF;

  IF v_is_admin THEN
    PERFORM public.log_admin_activity(
      'inventory.adjusted',
      'product_variant',
      p_variant_id::TEXT,
      jsonb_build_object('movement_type', p_movement_type, 'previous_quantity', v_level.current_stock, 'quantity_change', p_quantity_change, 'resulting_quantity', v_new_qty, 'reason', trim(p_reason))
    );
  END IF;

  IF v_is_staff THEN
    PERFORM public.log_staff_activity(
      'inventory.adjusted',
      'inventory',
      'product_variant',
      p_variant_id::TEXT,
      jsonb_build_object('stock', v_level.current_stock),
      jsonb_build_object('stock', v_new_qty),
      jsonb_build_object('movement_type', p_movement_type, 'delta', p_quantity_change, 'reason', trim(p_reason))
    );
  END IF;

  RETURN QUERY SELECT p_variant_id, v_level.current_stock, v_new_qty, v_movement_id;
END;
$$;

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
  v_is_admin BOOLEAN := public.is_active_admin();
  v_is_staff BOOLEAN := public.is_active_staff();
  v_order public.orders%ROWTYPE;
  v_updated public.orders%ROWTYPE;
  v_required_perm TEXT;
  v_allowed BOOLEAN := false;
BEGIN
  IF NOT v_is_admin THEN
    IF NOT v_is_staff THEN
      RAISE EXCEPTION 'Forbidden: active administrator or authorized staff required';
    END IF;
    v_required_perm := CASE p_new_status::TEXT
      WHEN 'confirmed' THEN 'orders.confirm'
      WHEN 'packed' THEN 'orders.pack'
      WHEN 'shipped' THEN 'orders.dispatch'
      WHEN 'out_for_delivery' THEN 'orders.dispatch'
      WHEN 'cancelled' THEN 'orders.cancel'
      ELSE 'orders.update_status'
    END;
    IF NOT public.staff_has_permission(v_required_perm) AND NOT public.staff_has_permission('orders.update_status') THEN
      RAISE EXCEPTION 'Forbidden: missing permission (%) to set order status %', v_required_perm, p_new_status;
    END IF;
    IF p_new_status = 'cancelled' AND NOT public.staff_has_permission('orders.cancel') THEN
      RAISE EXCEPTION 'Forbidden: explicit orders.cancel permission required';
    END IF;
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.order_status = p_new_status THEN
    RETURN v_order;
  END IF;

  v_allowed := CASE v_order.order_status::TEXT
    WHEN 'pending' THEN p_new_status::TEXT IN ('confirmed', 'processing', 'cancelled')
    WHEN 'confirmed' THEN p_new_status::TEXT IN ('processing', 'packed', 'cancelled')
    WHEN 'processing' THEN p_new_status::TEXT IN ('packed', 'shipped', 'cancelled')
    WHEN 'packed' THEN p_new_status::TEXT IN ('shipped', 'cancelled')
    WHEN 'shipped' THEN p_new_status::TEXT IN ('out_for_delivery', 'delivered', 'cancelled')
    WHEN 'out_for_delivery' THEN p_new_status::TEXT IN ('delivered', 'cancelled')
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

  IF v_is_admin THEN
    PERFORM public.log_admin_activity(
      'order.status_updated',
      'order',
      p_order_id::TEXT,
      jsonb_build_object('order_number', v_order.order_number, 'previous_status', v_order.order_status, 'new_status', p_new_status, 'note', p_note)
    );
  END IF;

  IF v_is_staff THEN
    PERFORM public.log_staff_activity(
      'order.status_updated',
      'orders',
      'order',
      p_order_id::TEXT,
      jsonb_build_object('order_status', v_order.order_status),
      jsonb_build_object('order_status', p_new_status),
      jsonb_build_object('order_number', v_order.order_number, 'note', p_note)
    );
  END IF;

  RETURN v_updated;
END;
$$;

-- ----------------------------------------------------------------------------
-- 11. ENABLE RLS ON NEW TABLES & DEFINE STRICT SECURITY POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE public.staff_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_permission_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_permission_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_activity_logs ENABLE ROW LEVEL SECURITY;

-- Staff Roles & Permissions catalog
DROP POLICY IF EXISTS "Admins manage staff roles" ON public.staff_roles;
CREATE POLICY "Admins manage staff roles" ON public.staff_roles FOR ALL TO authenticated
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Staff read staff roles" ON public.staff_roles;
CREATE POLICY "Staff read staff roles" ON public.staff_roles FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "Admins manage staff permissions" ON public.staff_permissions;
CREATE POLICY "Admins manage staff permissions" ON public.staff_permissions FOR ALL TO authenticated
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Staff read staff permissions" ON public.staff_permissions;
CREATE POLICY "Staff read staff permissions" ON public.staff_permissions FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "Admins manage staff role permissions" ON public.staff_role_permissions;
CREATE POLICY "Admins manage staff role permissions" ON public.staff_role_permissions FOR ALL TO authenticated
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Staff read own role permissions" ON public.staff_role_permissions;
CREATE POLICY "Staff read own role permissions" ON public.staff_role_permissions FOR SELECT TO authenticated
  USING (public.is_active_staff());

-- Staff Profiles (Admin full, Staff own read/limited update guarded by trigger)
DROP POLICY IF EXISTS "Admins manage staff profiles" ON public.staff_profiles;
CREATE POLICY "Admins manage staff profiles" ON public.staff_profiles FOR ALL TO authenticated
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Staff read own profile or manager directory" ON public.staff_profiles;
CREATE POLICY "Staff read own profile or manager directory" ON public.staff_profiles FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR (public.is_active_staff() AND (public.staff_has_permission('tasks.assign') OR public.staff_has_permission('tasks.manage')))
  );

DROP POLICY IF EXISTS "Staff update own permitted profile fields" ON public.staff_profiles;
CREATE POLICY "Staff update own permitted profile fields" ON public.staff_profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() AND public.is_active_staff())
  WITH CHECK (id = auth.uid() AND public.is_active_staff());

-- Overrides & Permission Audit Logs (Admin-only write; immutable logs)
DROP POLICY IF EXISTS "Admins manage staff permission overrides" ON public.staff_permission_overrides;
CREATE POLICY "Admins manage staff permission overrides" ON public.staff_permission_overrides FOR ALL TO authenticated
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Staff read own permission overrides" ON public.staff_permission_overrides;
CREATE POLICY "Staff read own permission overrides" ON public.staff_permission_overrides FOR SELECT TO authenticated
  USING (staff_id = auth.uid() AND public.is_active_staff());

DROP POLICY IF EXISTS "Admins read & insert staff permission audits" ON public.staff_permission_audit_logs;
CREATE POLICY "Admins read & insert staff permission audits" ON public.staff_permission_audit_logs FOR SELECT TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Admins insert staff permission audits" ON public.staff_permission_audit_logs;
CREATE POLICY "Admins insert staff permission audits" ON public.staff_permission_audit_logs FOR INSERT TO authenticated
  WITH CHECK (public.is_active_admin());

-- Staff Tasks & Comments (Prevent unauthorized access to other staff's private tasks)
DROP POLICY IF EXISTS "Admins or task managers manage staff tasks" ON public.staff_tasks;
CREATE POLICY "Admins or task managers manage staff tasks" ON public.staff_tasks FOR ALL TO authenticated
  USING (public.is_active_admin() OR public.staff_has_permission('tasks.manage') OR public.staff_has_permission('tasks.assign'))
  WITH CHECK (public.is_active_admin() OR public.staff_has_permission('tasks.manage') OR public.staff_has_permission('tasks.assign'));

DROP POLICY IF EXISTS "Staff read own assigned tasks" ON public.staff_tasks;
CREATE POLICY "Staff read own assigned tasks" ON public.staff_tasks FOR SELECT TO authenticated
  USING (assigned_to = auth.uid() AND public.staff_has_permission('tasks.view'));

DROP POLICY IF EXISTS "Authorized read task comments" ON public.staff_task_comments;
CREATE POLICY "Authorized read task comments" ON public.staff_task_comments FOR SELECT TO authenticated
  USING (
    public.is_active_admin()
    OR public.staff_has_permission('tasks.manage')
    OR EXISTS (
      SELECT 1 FROM public.staff_tasks st
      WHERE st.id = task_id AND st.assigned_to = auth.uid() AND public.staff_has_permission('tasks.view')
    )
  );

DROP POLICY IF EXISTS "Authorized insert task comments" ON public.staff_task_comments;
CREATE POLICY "Authorized insert task comments" ON public.staff_task_comments FOR INSERT TO authenticated
  WITH CHECK (
    public.is_active_admin()
    OR public.staff_has_permission('tasks.manage')
    OR EXISTS (
      SELECT 1 FROM public.staff_tasks st
      WHERE st.id = task_id AND st.assigned_to = auth.uid() AND public.staff_has_permission('tasks.comment')
    )
  );

-- Support Tickets & Messages
DROP POLICY IF EXISTS "Admins manage support tickets" ON public.support_tickets;
CREATE POLICY "Admins manage support tickets" ON public.support_tickets FOR ALL TO authenticated
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Staff support read & handle tickets" ON public.support_tickets;
CREATE POLICY "Staff support read & handle tickets" ON public.support_tickets FOR SELECT TO authenticated
  USING (public.staff_has_permission('customers.support'));

DROP POLICY IF EXISTS "Staff update support tickets" ON public.support_tickets;
CREATE POLICY "Staff update support tickets" ON public.support_tickets FOR UPDATE TO authenticated
  USING (public.staff_has_permission('customers.support'))
  WITH CHECK (public.staff_has_permission('customers.support'));

DROP POLICY IF EXISTS "Customers read own support tickets" ON public.support_tickets;
CREATE POLICY "Customers read own support tickets" ON public.support_tickets FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.customer_profiles cp WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()));

DROP POLICY IF EXISTS "Customers create own support tickets" ON public.support_tickets;
CREATE POLICY "Customers create own support tickets" ON public.support_tickets FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.customer_profiles cp WHERE cp.id = customer_id AND cp.auth_user_id = auth.uid()));

DROP POLICY IF EXISTS "Admins & support staff read ticket messages" ON public.support_ticket_messages;
CREATE POLICY "Admins & support staff read ticket messages" ON public.support_ticket_messages FOR SELECT TO authenticated
  USING (
    public.is_active_admin()
    OR public.staff_has_permission('customers.support')
    OR (
      is_internal = false
      AND EXISTS (
        SELECT 1 FROM public.support_tickets st
        JOIN public.customer_profiles cp ON cp.id = st.customer_id
        WHERE st.id = ticket_id AND cp.auth_user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Admins & support staff insert ticket messages" ON public.support_ticket_messages;
CREATE POLICY "Admins & support staff insert ticket messages" ON public.support_ticket_messages FOR INSERT TO authenticated
  WITH CHECK (
    public.is_active_admin()
    OR public.staff_has_permission('customers.support')
    OR (
      is_internal = false
      AND sender_type = 'customer'
      AND EXISTS (
        SELECT 1 FROM public.support_tickets st
        JOIN public.customer_profiles cp ON cp.id = st.customer_id
        WHERE st.id = ticket_id AND cp.auth_user_id = auth.uid()
      )
    )
  );

-- Staff Notifications
DROP POLICY IF EXISTS "Admins manage staff notifications" ON public.staff_notifications;
CREATE POLICY "Admins manage staff notifications" ON public.staff_notifications FOR ALL TO authenticated
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Staff read own or permitted broadcast notifications" ON public.staff_notifications;
CREATE POLICY "Staff read own or permitted broadcast notifications" ON public.staff_notifications FOR SELECT TO authenticated
  USING (
    public.is_active_staff()
    AND (
      recipient_staff_id = auth.uid()
      OR (recipient_staff_id IS NULL AND (required_permission IS NULL OR public.staff_has_permission(required_permission)))
    )
  );

DROP POLICY IF EXISTS "Staff mark own notifications read" ON public.staff_notifications;
CREATE POLICY "Staff mark own notifications read" ON public.staff_notifications FOR UPDATE TO authenticated
  USING (
    public.is_active_staff()
    AND (
      recipient_staff_id = auth.uid()
      OR (recipient_staff_id IS NULL AND (required_permission IS NULL OR public.staff_has_permission(required_permission)))
    )
  )
  WITH CHECK (public.is_active_staff());

-- Staff Activity Logs (Immutable: Admin read all, Staff read own, authenticated RPC insert only)
DROP POLICY IF EXISTS "Admins read all staff activity logs" ON public.staff_activity_logs;
CREATE POLICY "Admins read all staff activity logs" ON public.staff_activity_logs FOR SELECT TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Staff read own activity logs" ON public.staff_activity_logs;
CREATE POLICY "Staff read own activity logs" ON public.staff_activity_logs FOR SELECT TO authenticated
  USING (staff_id = auth.uid() AND public.is_active_staff());

DROP POLICY IF EXISTS "Authorized insert staff activity logs" ON public.staff_activity_logs;
CREATE POLICY "Authorized insert staff activity logs" ON public.staff_activity_logs FOR INSERT TO authenticated
  WITH CHECK (public.is_active_staff() OR public.is_active_admin());

-- ----------------------------------------------------------------------------
-- 12. ADDITIVE STAFF RLS POLICIES ON SHARED OPERATIONAL TABLES
--     (Zero privilege weakening; zero payment mutation access for staff)
-- ----------------------------------------------------------------------------
-- Products, Variants, Images
DROP POLICY IF EXISTS "Staff view products" ON public.products;
CREATE POLICY "Staff view products" ON public.products FOR SELECT TO authenticated
  USING (public.staff_has_permission('products.view') OR public.staff_has_permission('inventory.view'));

DROP POLICY IF EXISTS "Staff create products" ON public.products;
CREATE POLICY "Staff create products" ON public.products FOR INSERT TO authenticated
  WITH CHECK (public.staff_has_permission('products.create'));

DROP POLICY IF EXISTS "Staff update products" ON public.products;
CREATE POLICY "Staff update products" ON public.products FOR UPDATE TO authenticated
  USING (public.staff_has_permission('products.edit') OR public.staff_has_permission('products.availability'))
  WITH CHECK (public.staff_has_permission('products.edit') OR public.staff_has_permission('products.availability'));

DROP POLICY IF EXISTS "Staff delete products" ON public.products;
CREATE POLICY "Staff delete products" ON public.products FOR DELETE TO authenticated
  USING (public.staff_has_permission('products.delete'));

DROP POLICY IF EXISTS "Staff view variants" ON public.product_variants;
CREATE POLICY "Staff view variants" ON public.product_variants FOR SELECT TO authenticated
  USING (public.staff_has_permission('products.view') OR public.staff_has_permission('inventory.view'));

DROP POLICY IF EXISTS "Staff manage variants" ON public.product_variants;
CREATE POLICY "Staff manage variants" ON public.product_variants FOR ALL TO authenticated
  USING (public.staff_has_permission('products.create') OR public.staff_has_permission('products.edit'))
  WITH CHECK (public.staff_has_permission('products.create') OR public.staff_has_permission('products.edit'));

DROP POLICY IF EXISTS "Staff view suppliers" ON public.suppliers;
CREATE POLICY "Staff view suppliers" ON public.suppliers FOR SELECT TO authenticated
  USING (public.staff_has_permission('inventory.view') OR public.staff_has_permission('products.view'));

-- Inventory Levels, Batches, Movements
DROP POLICY IF EXISTS "Staff view inventory levels" ON public.inventory_levels;
CREATE POLICY "Staff view inventory levels" ON public.inventory_levels FOR SELECT TO authenticated
  USING (public.staff_has_permission('inventory.view') OR public.staff_has_permission('products.view'));

DROP POLICY IF EXISTS "Staff view inventory batches" ON public.inventory_batches;
CREATE POLICY "Staff view inventory batches" ON public.inventory_batches FOR SELECT TO authenticated
  USING (public.staff_has_permission('inventory.view'));

DROP POLICY IF EXISTS "Staff manage inventory batches" ON public.inventory_batches;
CREATE POLICY "Staff manage inventory batches" ON public.inventory_batches FOR ALL TO authenticated
  USING (public.staff_has_permission('inventory.batches') OR public.staff_has_permission('inventory.expiry'))
  WITH CHECK (public.staff_has_permission('inventory.batches') OR public.staff_has_permission('inventory.expiry'));

DROP POLICY IF EXISTS "Staff read inventory movements" ON public.inventory_movements;
CREATE POLICY "Staff read inventory movements" ON public.inventory_movements FOR SELECT TO authenticated
  USING (public.staff_has_permission('inventory.history') OR public.staff_has_permission('inventory.view'));

-- Orders, Items & History (Read + permitted history insert; NO direct payment mutation)
DROP POLICY IF EXISTS "Staff view orders" ON public.orders;
CREATE POLICY "Staff view orders" ON public.orders FOR SELECT TO authenticated
  USING (
    public.staff_has_permission('orders.view')
    OR public.staff_has_permission('delivery.view')
    OR public.staff_has_permission('customers.history')
    OR public.staff_has_permission('finance.view_summary')
  );

DROP POLICY IF EXISTS "Staff view order items" ON public.order_items;
CREATE POLICY "Staff view order items" ON public.order_items FOR SELECT TO authenticated
  USING (
    public.staff_has_permission('orders.view')
    OR public.staff_has_permission('delivery.view')
    OR public.staff_has_permission('finance.view_summary')
    OR public.staff_has_permission('reports.view')
  );

DROP POLICY IF EXISTS "Staff view order status history" ON public.order_status_history;
CREATE POLICY "Staff view order status history" ON public.order_status_history FOR SELECT TO authenticated
  USING (public.staff_has_permission('orders.view'));

-- Customers & Addresses (Strictly read-only when authorized; no customer deletion or token exposure)
DROP POLICY IF EXISTS "Staff read permitted customer profiles" ON public.customer_profiles;
CREATE POLICY "Staff read permitted customer profiles" ON public.customer_profiles FOR SELECT TO authenticated
  USING (
    public.staff_has_permission('customers.view')
    OR public.staff_has_permission('customers.search')
    OR public.staff_has_permission('customers.support')
  );

DROP POLICY IF EXISTS "Staff read customer addresses when needed" ON public.customer_addresses;
CREATE POLICY "Staff read customer addresses when needed" ON public.customer_addresses FOR SELECT TO authenticated
  USING (
    public.staff_has_permission('customers.view')
    OR public.staff_has_permission('delivery.view_addresses')
  );

-- Shipments & Shipment Events
DROP POLICY IF EXISTS "Staff view shipments" ON public.shipments;
CREATE POLICY "Staff view shipments" ON public.shipments FOR SELECT TO authenticated
  USING (public.staff_has_permission('delivery.view') OR public.staff_has_permission('orders.view'));

DROP POLICY IF EXISTS "Staff manage shipments" ON public.shipments;
CREATE POLICY "Staff manage shipments" ON public.shipments FOR ALL TO authenticated
  USING (public.staff_has_permission('delivery.update_status') OR public.staff_has_permission('delivery.tracking'))
  WITH CHECK (public.staff_has_permission('delivery.update_status') OR public.staff_has_permission('delivery.tracking'));

DROP POLICY IF EXISTS "Staff view shipment events" ON public.shipment_events;
CREATE POLICY "Staff view shipment events" ON public.shipment_events FOR SELECT TO authenticated
  USING (public.staff_has_permission('delivery.view') OR public.staff_has_permission('orders.view'));

DROP POLICY IF EXISTS "Staff insert shipment events" ON public.shipment_events;
CREATE POLICY "Staff insert shipment events" ON public.shipment_events FOR INSERT TO authenticated
  WITH CHECK (public.staff_has_permission('delivery.update_status') OR public.staff_has_permission('delivery.tracking'));

-- Finance Read-Only Policies (Payment mutation/capture/refund explicitly excluded!)
DROP POLICY IF EXISTS "Staff read permitted payment records" ON public.payment_records;
CREATE POLICY "Staff read permitted payment records" ON public.payment_records FOR SELECT TO authenticated
  USING (public.staff_has_permission('finance.view_records'));

DROP POLICY IF EXISTS "Staff read permitted invoices" ON public.invoices;
CREATE POLICY "Staff read permitted invoices" ON public.invoices FOR SELECT TO authenticated
  USING (public.staff_has_permission('finance.view_invoices'));

-- ----------------------------------------------------------------------------
-- 13. STORAGE BUCKET FOR STAFF AVATARS
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'staff-avatars', 'staff-avatars', true, 2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DO $$ BEGIN
  CREATE POLICY "Public read staff avatars"
    ON storage.objects FOR SELECT TO anon, authenticated
    USING (bucket_id = 'staff-avatars');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Staff upload own avatar or admin uploads any"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
      bucket_id = 'staff-avatars'
      AND (
        public.is_active_admin()
        OR (public.is_active_staff() AND (storage.foldername(name))[1] = auth.uid()::TEXT)
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Staff update own avatar or admin updates any"
    ON storage.objects FOR UPDATE TO authenticated
    USING (
      bucket_id = 'staff-avatars'
      AND (
        public.is_active_admin()
        OR (public.is_active_staff() AND (storage.foldername(name))[1] = auth.uid()::TEXT)
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 14. SEED GRANULAR PERMISSIONS & 5 CONFIGURABLE ROLE TEMPLATES
-- ----------------------------------------------------------------------------
INSERT INTO public.staff_permissions (code, module, label, description)
VALUES
  -- Dashboard
  ('dashboard.view', 'dashboard', 'View Staff Dashboard', 'Access personal staff dashboard overview'),
  ('dashboard.ops_stats', 'dashboard', 'View Operational Statistics', 'View assigned module operational KPIs'),
  -- Products
  ('products.view', 'products', 'View Products', 'View packaged product catalogue and SKU details'),
  ('products.create', 'products', 'Create Products', 'Create new shelf-stable snack entries'),
  ('products.edit', 'products', 'Edit Products', 'Modify permitted product information'),
  ('products.availability', 'products', 'Toggle Product Availability', 'Publish or pause product availability'),
  ('products.delete', 'products', 'Delete Products', 'Delete unreferenced draft/inactive products'),
  -- Inventory
  ('inventory.view', 'inventory', 'View Inventory', 'View stock levels across snack variants'),
  ('inventory.add', 'inventory', 'Add Stock', 'Record incoming packaged stock receipts'),
  ('inventory.update', 'inventory', 'Update Stock', 'Update stock counts safely via audit ledger'),
  ('inventory.adjust', 'inventory', 'Adjust / Write-off Stock', 'Record damaged, expired, or reconciliation adjustments'),
  ('inventory.history', 'inventory', 'View Stock History', 'Read immutable inventory movement logs'),
  ('inventory.batches', 'inventory', 'Manage Batches', 'Create and update batch lot numbers'),
  ('inventory.expiry', 'inventory', 'Update Expiry Info', 'Update batch manufacturing and best-before/expiry dates'),
  ('inventory.alerts', 'inventory', 'View Low-Stock & Expiry Alerts', 'Monitor low-stock, out-of-stock, and expiring SKUs'),
  -- Orders
  ('orders.view', 'orders', 'View Orders', 'View customer order lists and snapshots'),
  ('orders.confirm', 'orders', 'Confirm Orders', 'Confirm pending customer orders'),
  ('orders.update_status', 'orders', 'Update Order Status', 'Advance valid fulfillment workflow statuses'),
  ('orders.pack', 'orders', 'Process Packing', 'Mark confirmed/processing orders as packed'),
  ('orders.dispatch', 'orders', 'Dispatch Ready Orders', 'Advance packed orders to shipped or out for delivery'),
  ('orders.cancel', 'orders', 'Cancel Orders', 'Cancel eligible orders with mandatory reason'),
  -- Customers & Support
  ('customers.view', 'customers', 'View Customers', 'View restricted customer profile directory'),
  ('customers.search', 'customers', 'Search Customers', 'Search customer profiles safely'),
  ('customers.history', 'customers', 'View Customer Order History', 'Inspect customer past order summary'),
  ('customers.support', 'customers', 'Handle Support Requests', 'Respond to tickets and add internal support notes'),
  -- Delivery
  ('delivery.view', 'delivery', 'View Shipments', 'View assigned deliveries and shipment milestones'),
  ('delivery.update_status', 'delivery', 'Update Shipment Status', 'Update dispatch, transit, OFD, delivery, or exception states'),
  ('delivery.tracking', 'delivery', 'Add Tracking Info', 'Enter courier provider and AWB tracking references'),
  ('delivery.view_addresses', 'delivery', 'View Delivery Addresses', 'View recipient shipping address when fulfilling delivery'),
  -- Finance (Strictly read-only; no gateway capture/refund)
  ('finance.view_records', 'finance', 'View Payment Records (Read-Only)', 'View existing order payment status logs'),
  ('finance.view_summary', 'finance', 'View Sales Summaries', 'View permitted revenue and discount summaries'),
  ('finance.view_invoices', 'finance', 'View Invoice Information', 'View and print generated invoice documents'),
  -- Tasks
  ('tasks.view', 'tasks', 'View Assigned Tasks', 'View tasks assigned to you'),
  ('tasks.update', 'tasks', 'Update Task Status', 'Accept and move your tasks to in-progress'),
  ('tasks.comment', 'tasks', 'Add Task Comments', 'Post operational comments on your tasks'),
  ('tasks.submit', 'tasks', 'Submit Completed Tasks', 'Submit tasks for review/completion'),
  ('tasks.assign', 'tasks', 'Assign & Review Tasks', 'Create, assign, reassign, and review team tasks'),
  ('tasks.manage', 'tasks', 'Manage All Staff Tasks', 'Full operational management of team tasks'),
  -- Reports
  ('reports.view', 'reports', 'View Permitted Reports', 'View reports matching assigned operational modules'),
  ('reports.export', 'reports', 'Export Authorized Reports', 'Download permitted CSV summary exports')
ON CONFLICT (code) DO UPDATE SET
  module = EXCLUDED.module,
  label = EXCLUDED.label,
  description = EXCLUDED.description;

INSERT INTO public.staff_roles (slug, name, description, is_system_role)
VALUES
  ('manager', 'Manager', 'Oversees daily orders, packing/dispatch coordination, customer support, and team task assignments.', true),
  ('inventory_supervisor', 'Inventory Supervisor', 'Controls stock levels, batch traceability, expiry dates, damaged/expired adjustments, and product availability.', true),
  ('accountant', 'Accountant', 'Read-only financial summaries, GST invoices, payment reconciliation views, and authorized CSV exports.', true),
  ('delivery_manager', 'Delivery Manager', 'Manages shipment dispatch, courier tracking references, delivery exceptions, and recipient delivery addresses.', true),
  ('supplier', 'Supplier', 'Limited view of authorized replenishment tasks, inventory batches, and product SKU references.', true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- Seed default permissions per role template (Manager, Inventory Supervisor, Accountant, Delivery Manager, Supplier)
WITH role_perm_map(role_slug, perm_code) AS (
  VALUES
    -- Manager
    ('manager', 'dashboard.view'), ('manager', 'dashboard.ops_stats'),
    ('manager', 'products.view'), ('manager', 'products.edit'), ('manager', 'products.availability'),
    ('manager', 'inventory.view'), ('manager', 'inventory.alerts'),
    ('manager', 'orders.view'), ('manager', 'orders.confirm'), ('manager', 'orders.update_status'), ('manager', 'orders.pack'), ('manager', 'orders.dispatch'),
    ('manager', 'customers.view'), ('manager', 'customers.search'), ('manager', 'customers.history'), ('manager', 'customers.support'),
    ('manager', 'delivery.view'), ('manager', 'delivery.update_status'), ('manager', 'delivery.tracking'), ('manager', 'delivery.view_addresses'),
    ('manager', 'tasks.view'), ('manager', 'tasks.update'), ('manager', 'tasks.comment'), ('manager', 'tasks.submit'), ('manager', 'tasks.assign'), ('manager', 'tasks.manage'),
    ('manager', 'reports.view'), ('manager', 'reports.export'),
    -- Inventory Supervisor
    ('inventory_supervisor', 'dashboard.view'), ('inventory_supervisor', 'dashboard.ops_stats'),
    ('inventory_supervisor', 'products.view'), ('inventory_supervisor', 'products.edit'), ('inventory_supervisor', 'products.availability'),
    ('inventory_supervisor', 'inventory.view'), ('inventory_supervisor', 'inventory.add'), ('inventory_supervisor', 'inventory.update'), ('inventory_supervisor', 'inventory.adjust'),
    ('inventory_supervisor', 'inventory.history'), ('inventory_supervisor', 'inventory.batches'), ('inventory_supervisor', 'inventory.expiry'), ('inventory_supervisor', 'inventory.alerts'),
    ('inventory_supervisor', 'tasks.view'), ('inventory_supervisor', 'tasks.update'), ('inventory_supervisor', 'tasks.comment'), ('inventory_supervisor', 'tasks.submit'),
    ('inventory_supervisor', 'reports.view'),
    -- Accountant (Strict read-only financial & invoices)
    ('accountant', 'dashboard.view'), ('accountant', 'dashboard.ops_stats'),
    ('accountant', 'orders.view'),
    ('accountant', 'finance.view_records'), ('accountant', 'finance.view_summary'), ('accountant', 'finance.view_invoices'),
    ('accountant', 'tasks.view'), ('accountant', 'tasks.update'), ('accountant', 'tasks.comment'), ('accountant', 'tasks.submit'),
    ('accountant', 'reports.view'), ('accountant', 'reports.export'),
    -- Delivery Manager
    ('delivery_manager', 'dashboard.view'), ('delivery_manager', 'dashboard.ops_stats'),
    ('delivery_manager', 'orders.view'), ('delivery_manager', 'orders.pack'), ('delivery_manager', 'orders.dispatch'), ('delivery_manager', 'orders.update_status'),
    ('delivery_manager', 'delivery.view'), ('delivery_manager', 'delivery.update_status'), ('delivery_manager', 'delivery.tracking'), ('delivery_manager', 'delivery.view_addresses'),
    ('delivery_manager', 'tasks.view'), ('delivery_manager', 'tasks.update'), ('delivery_manager', 'tasks.comment'), ('delivery_manager', 'tasks.submit'),
    -- Supplier
    ('supplier', 'dashboard.view'),
    ('supplier', 'products.view'),
    ('supplier', 'inventory.view'), ('supplier', 'inventory.batches'), ('supplier', 'inventory.alerts'),
    ('supplier', 'tasks.view'), ('supplier', 'tasks.update'), ('supplier', 'tasks.comment'), ('supplier', 'tasks.submit')
)
INSERT INTO public.staff_role_permissions (role_id, permission_code)
SELECT sr.id, rpm.perm_code
FROM role_perm_map rpm
JOIN public.staff_roles sr ON sr.slug = rpm.role_slug
ON CONFLICT DO NOTHING;

-- Refresh PostgREST schema cache
NOTIFY pgrst, 'reload schema';
