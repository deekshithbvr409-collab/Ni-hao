-- ============================================================================
-- MIGRATION 010: STAFF AUTHENTICATION, ACCOUNT CREATION & DEPARTMENT REPAIR
-- ============================================================================
-- Safe, idempotent migration supporting:
--   1. `department` attribute on `public.staff_profiles`
--   2. `public.nextval_staff_code()` RPC (fixes manage-staff-account Edge call)
--   3. `public.admin_check_staff_email_available(TEXT)` duplicate/conflict guard
--   4. Updated `public.admin_provision_staff_profile(...)` supporting `department`
--   5. Admin-gated `public.admin_create_staff_account(...)` PostgreSQL fallback
--      using pgcrypto so Admins can create verified email+password staff accounts
--      cleanly even if Edge Functions are not deployed, without touching browser
--      Admin session state or allowing self-signup.
--   6. Admin-gated `public.admin_reset_staff_password_direct(...)` &
--      `public.admin_sync_staff_status(...)` for password resets and ban sync.
-- ============================================================================

-- 1. Department column on staff_profiles
ALTER TABLE public.staff_profiles
  ADD COLUMN IF NOT EXISTS department TEXT;

-- 2. Sequential Staff Code Generator RPC (referenced by manage-staff-account Edge Function)
CREATE OR REPLACE FUNCTION public.nextval_staff_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  RETURN 'NH-STF-' || lpad(nextval('public.staff_code_seq')::TEXT, 4, '0');
END;
$$;

REVOKE ALL ON FUNCTION public.nextval_staff_code() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nextval_staff_code() TO authenticated;

-- 3. Duplicate Email & Role Conflict Check RPC (Admin-only)
CREATE OR REPLACE FUNCTION public.admin_check_staff_email_available(p_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_email TEXT := lower(trim(COALESCE(p_email, '')));
  v_existing_uid UUID;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  IF v_email = '' THEN
    RETURN jsonb_build_object(
      'available', false,
      'conflict_type', 'invalid',
      'message', 'Email address is required.'
    );
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE lower(email) = v_email) THEN
    RETURN jsonb_build_object(
      'available', false,
      'conflict_type', 'admin',
      'message', 'This email belongs to an Administrator account and cannot be used for Staff.'
    );
  END IF;

  IF EXISTS (SELECT 1 FROM public.staff_profiles WHERE lower(email) = v_email) THEN
    RETURN jsonb_build_object(
      'available', false,
      'conflict_type', 'staff',
      'message', 'A staff account with this email already exists.'
    );
  END IF;

  SELECT id INTO v_existing_uid
  FROM auth.users
  WHERE lower(email) = v_email
    AND deleted_at IS NULL
  LIMIT 1;

  IF v_existing_uid IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM public.customer_profiles WHERE auth_user_id = v_existing_uid OR lower(email) = v_email) THEN
      RETURN jsonb_build_object(
        'available', false,
        'conflict_type', 'customer',
        'existing_user_id', v_existing_uid,
        'message', 'This email is already registered as a Customer account. Please use a separate company/staff email.'
      );
    END IF;

    RETURN jsonb_build_object(
      'available', false,
      'conflict_type', 'auth_user',
      'existing_user_id', v_existing_uid,
      'message', 'An authentication user with this email already exists. Use Link Existing Auth UUID mode or pick another email.'
    );
  END IF;

  RETURN jsonb_build_object(
    'available', true,
    'conflict_type', NULL,
    'existing_user_id', NULL,
    'message', NULL
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_check_staff_email_available(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_check_staff_email_available(TEXT) TO authenticated;

-- 4. Updated admin_provision_staff_profile (adds p_department cleanly)
DROP FUNCTION IF EXISTS public.admin_provision_staff_profile(UUID, TEXT, TEXT, TEXT, UUID, public.staff_account_status, TEXT, DATE);

CREATE OR REPLACE FUNCTION public.admin_provision_staff_profile(
  p_user_id UUID,
  p_full_name TEXT,
  p_email TEXT,
  p_phone TEXT,
  p_role_id UUID,
  p_status public.staff_account_status DEFAULT 'active',
  p_responsibilities TEXT DEFAULT NULL,
  p_joined_at DATE DEFAULT CURRENT_DATE,
  p_department TEXT DEFAULT NULL
)
RETURNS public.staff_profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_code TEXT;
  v_email TEXT := lower(trim(COALESCE(p_email, '')));
  v_row public.staff_profiles%ROWTYPE;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'Auth user ID % does not exist in auth.users', p_user_id;
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE id = p_user_id OR lower(email) = v_email) THEN
    RAISE EXCEPTION 'User ID % is already an administrator and cannot be enrolled as staff', p_user_id;
  END IF;

  IF EXISTS (SELECT 1 FROM public.staff_profiles WHERE id = p_user_id OR lower(email) = v_email) THEN
    RAISE EXCEPTION 'A staff profile for % already exists', v_email;
  END IF;

  v_code := 'NH-STF-' || lpad(nextval('public.staff_code_seq')::TEXT, 4, '0');

  INSERT INTO public.staff_profiles (
    id, staff_code, full_name, email, phone, department, role_id, status, responsibilities, joined_at, created_by
  )
  VALUES (
    p_user_id,
    v_code,
    trim(p_full_name),
    v_email,
    NULLIF(trim(COALESCE(p_phone, '')), ''),
    NULLIF(trim(COALESCE(p_department, '')), ''),
    p_role_id,
    p_status,
    NULLIF(trim(COALESCE(p_responsibilities, '')), ''),
    COALESCE(p_joined_at, CURRENT_DATE),
    auth.uid()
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

  PERFORM public.log_admin_activity(
    'staff.created',
    'staff_profile',
    v_row.id::TEXT,
    jsonb_build_object('staff_code', v_row.staff_code, 'email', v_row.email, 'role_id', p_role_id, 'department', v_row.department)
  );

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_provision_staff_profile(UUID, TEXT, TEXT, TEXT, UUID, public.staff_account_status, TEXT, DATE, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_provision_staff_profile(UUID, TEXT, TEXT, TEXT, UUID, public.staff_account_status, TEXT, DATE, TEXT) TO authenticated;

-- 5. Admin-Only Complete Staff Account Creation RPC (Edge Function 404 Fallback)
CREATE OR REPLACE FUNCTION public.admin_create_staff_account(
  p_full_name TEXT,
  p_email TEXT,
  p_password TEXT,
  p_role_id UUID,
  p_phone TEXT DEFAULT NULL,
  p_department TEXT DEFAULT NULL,
  p_status public.staff_account_status DEFAULT 'active',
  p_responsibilities TEXT DEFAULT NULL,
  p_joined_at DATE DEFAULT CURRENT_DATE
)
RETURNS public.staff_profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions, pg_temp
AS $$
DECLARE
  v_email TEXT := lower(trim(COALESCE(p_email, '')));
  v_name TEXT := trim(COALESCE(p_full_name, ''));
  v_uid UUID := gen_random_uuid();
  v_code TEXT;
  v_banned_until TIMESTAMPTZ := NULL;
  v_row public.staff_profiles%ROWTYPE;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  IF length(v_name) < 2 THEN
    RAISE EXCEPTION 'Full name must be at least 2 characters.';
  END IF;

  IF v_email = '' OR v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Enter a valid staff email address.';
  END IF;

  IF length(COALESCE(p_password, '')) < 8 THEN
    RAISE EXCEPTION 'Temporary password must be at least 8 characters.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.staff_roles WHERE id = p_role_id) THEN
    RAISE EXCEPTION 'Selected staff role does not exist.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE lower(email) = v_email) THEN
    RAISE EXCEPTION 'Email % belongs to an Administrator account.', v_email;
  END IF;

  IF EXISTS (SELECT 1 FROM public.staff_profiles WHERE lower(email) = v_email) THEN
    RAISE EXCEPTION 'A staff account with email % already exists.', v_email;
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = v_email AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'Email % is already registered in authentication records. Use a dedicated staff email or Link Existing Auth UUID.', v_email;
  END IF;

  IF p_status <> 'active' THEN
    v_banned_until := 'infinity'::timestamptz;
  END IF;

  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    banned_until,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000'::uuid,
    v_uid,
    'authenticated',
    'authenticated',
    v_email,
    crypt(p_password, gen_salt('bf', 10)),
    now(),
    v_banned_until,
    '',
    '',
    '',
    '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', v_name),
    now(),
    now()
  );

  INSERT INTO auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  VALUES (
    gen_random_uuid(),
    v_uid,
    v_uid::text,
    jsonb_build_object(
      'sub', v_uid::text,
      'email', v_email,
      'email_verified', true,
      'phone_verified', false
    ),
    'email',
    now(),
    now(),
    now()
  );

  v_code := 'NH-STF-' || lpad(nextval('public.staff_code_seq')::TEXT, 4, '0');

  INSERT INTO public.staff_profiles (
    id, staff_code, full_name, email, phone, department, role_id, status, responsibilities, joined_at, created_by
  )
  VALUES (
    v_uid,
    v_code,
    v_name,
    v_email,
    NULLIF(trim(COALESCE(p_phone, '')), ''),
    NULLIF(trim(COALESCE(p_department, '')), ''),
    p_role_id,
    p_status,
    NULLIF(trim(COALESCE(p_responsibilities, '')), ''),
    COALESCE(p_joined_at, CURRENT_DATE),
    auth.uid()
  )
  RETURNING * INTO v_row;

  INSERT INTO public.staff_permission_audit_logs (staff_id, action, new_state, reason, changed_by)
  VALUES (v_row.id, 'staff.created', row_to_json(v_row)::jsonb, 'Created via admin_create_staff_account', auth.uid());

  INSERT INTO public.staff_notifications (recipient_staff_id, category, title, message, link_path, entity_type, entity_id)
  VALUES (
    v_row.id,
    'permission',
    'Welcome to Ni Hao Staff Operations',
    'Your staff account (' || v_row.staff_code || ') has been created. Sign in with your email and password.',
    '/staff/dashboard',
    'staff_profile',
    v_row.id::TEXT
  );

  PERFORM public.log_admin_activity(
    'staff.created',
    'staff_profile',
    v_row.id::TEXT,
    jsonb_build_object('staff_code', v_row.staff_code, 'email', v_row.email, 'role_id', p_role_id, 'department', v_row.department)
  );

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_create_staff_account(TEXT, TEXT, TEXT, UUID, TEXT, TEXT, public.staff_account_status, TEXT, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_create_staff_account(TEXT, TEXT, TEXT, UUID, TEXT, TEXT, public.staff_account_status, TEXT, DATE) TO authenticated;

-- 6. Admin-Only Direct Staff Password Reset RPC
CREATE OR REPLACE FUNCTION public.admin_reset_staff_password_direct(
  p_staff_id UUID,
  p_new_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions, pg_temp
AS $$
DECLARE
  v_email TEXT;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  IF length(COALESCE(p_new_password, '')) < 8 THEN
    RAISE EXCEPTION 'New password must be at least 8 characters long.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE id = p_staff_id) THEN
    RAISE EXCEPTION 'Cannot reset administrator passwords via staff reset endpoint.';
  END IF;

  SELECT email INTO v_email FROM public.staff_profiles WHERE id = p_staff_id;
  IF v_email IS NULL THEN
    RAISE EXCEPTION 'Staff profile not found.';
  END IF;

  UPDATE auth.users
  SET encrypted_password = crypt(p_new_password, gen_salt('bf', 10)),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      updated_at = now()
  WHERE id = p_staff_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Auth user record not found for staff member.';
  END IF;

  INSERT INTO public.staff_permission_audit_logs (staff_id, action, reason, changed_by)
  VALUES (p_staff_id, 'staff.password_reset_direct', 'Temporary password set by administrator', auth.uid());

  INSERT INTO public.staff_notifications (recipient_staff_id, category, title, message, link_path, entity_type, entity_id)
  VALUES (
    p_staff_id,
    'system',
    'Password Reset by Administrator',
    'Your staff login password was updated by an administrator.',
    '/staff/profile',
    'staff_profile',
    p_staff_id::TEXT
  );

  RETURN jsonb_build_object('ok', true, 'email', v_email);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_reset_staff_password_direct(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_reset_staff_password_direct(UUID, TEXT) TO authenticated;

-- 7. Admin-Only Staff Auth Ban/Unban Status Sync RPC
CREATE OR REPLACE FUNCTION public.admin_sync_staff_status(
  p_staff_id UUID,
  p_status public.staff_account_status
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator required';
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_profiles WHERE id = p_staff_id) THEN
    RAISE EXCEPTION 'Forbidden target user.';
  END IF;

  UPDATE auth.users
  SET banned_until = CASE WHEN p_status = 'active' THEN NULL ELSE 'infinity'::timestamptz END,
      updated_at = now()
  WHERE id = p_staff_id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_sync_staff_status(UUID, public.staff_account_status) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_sync_staff_status(UUID, public.staff_account_status) TO authenticated;
