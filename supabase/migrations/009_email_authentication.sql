-- ============================================================================
-- MIGRATION 009: EMAIL AUTHENTICATION & CUSTOMER PROFILE LINKING
-- ============================================================================
-- Safe, idempotent migration supporting:
--   1. Verified email ownership claim & automatic profile synchronization
--      between `auth.users` and `public.customer_profiles`
--   2. Safe fallback if `auth_user_id` was previously null from guest checkout
--      (links existing orders ONLY when `auth.users.email_confirmed_at` is set)
--   3. Preserves all Admin, Staff, and Customer RLS boundaries
-- ============================================================================

CREATE OR REPLACE FUNCTION public.sync_my_customer_profile(
  p_full_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL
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
  v_confirmed_at TIMESTAMPTZ;
  v_name TEXT;
  v_profile public.customer_profiles%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT
    lower(trim(u.email)),
    u.raw_user_meta_data ->> 'full_name',
    u.email_confirmed_at
  INTO v_email, v_meta_name, v_confirmed_at
  FROM auth.users u
  WHERE u.id = v_uid;

  IF v_email IS NULL OR length(v_email) = 0 THEN
    RAISE EXCEPTION 'Authenticated account does not have a valid email address';
  END IF;

  v_name := COALESCE(
    NULLIF(trim(COALESCE(p_full_name, '')), ''),
    NULLIF(trim(COALESCE(v_meta_name, '')), ''),
    split_part(v_email, '@', 1)
  );

  -- 1. Check existing profile already linked to auth.uid()
  SELECT * INTO v_profile
  FROM public.customer_profiles
  WHERE auth_user_id = v_uid;

  IF FOUND THEN
    UPDATE public.customer_profiles
    SET full_name = COALESCE(NULLIF(trim(COALESCE(p_full_name, '')), ''), full_name),
        phone = COALESCE(NULLIF(trim(COALESCE(p_phone, '')), ''), phone),
        email = v_email,
        updated_at = now()
    WHERE id = v_profile.id
    RETURNING * INTO v_profile;
    RETURN v_profile;
  END IF;

  -- 2. Claim prior guest profile & orders ONLY if email is verified in Supabase Auth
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
          phone = COALESCE(NULLIF(trim(COALESCE(p_phone, '')), ''), phone),
          updated_at = now()
      WHERE id = v_profile.id
      RETURNING * INTO v_profile;
      RETURN v_profile;
    END IF;
  END IF;

  -- 3. Create fresh customer profile linked to auth.uid()
  INSERT INTO public.customer_profiles (auth_user_id, full_name, email, phone, status)
  VALUES (v_uid, v_name, v_email, NULLIF(trim(COALESCE(p_phone, '')), ''), 'active')
  ON CONFLICT (email) DO UPDATE
    SET updated_at = now()
  RETURNING * INTO v_profile;

  RETURN v_profile;
END;
$$;

REVOKE ALL ON FUNCTION public.sync_my_customer_profile(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sync_my_customer_profile(TEXT, TEXT) TO authenticated;

NOTIFY pgrst, 'reload schema';
