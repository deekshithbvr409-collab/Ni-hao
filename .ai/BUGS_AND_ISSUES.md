# BUGS_AND_ISSUES.md — Open Gaps, Risks & Issues

## Resolved During Admin & Staff Authentication Repair (2026-12-05)
- **[FIX-002] Logout Hanging / Leaving Stale State on Expired Sessions:** Added `safeSupabaseSignOut()` (`scope: 'global'` fallback to `scope: 'local'` + targeted `sb-*-auth-token` storage removal) wrapped in `try/finally` inside `AuthContext.logout` / `logoutStaff`, plus explicit `/login` & `/staff/login` navigation in `AdminLayout` / `StaffLayout`.
- **[FIX-003] Session Race Conditions & False Sign-Outs on Background Refresh:** Added `verifySeqRef` monotonic guard deduplicating `getSession()` / `onAuthStateChange()` / `<StrictMode>`, startup expiry auto-refresh, and transient `TOKEN_REFRESHED` profile preservation.
- **[FIX-004] Cross-Portal Leaks & Confusing Login States:** Removed `adminProfile?.is_active` bypass from `canStaff`/`canStaffAny`, sanitized `redirectTo` targets on `LoginPage` & `StaffLoginPage`, fixed `mode === 'otp'` headings, and added mismatch-session banners on Admin Login.

## Resolved During Admin & Staff Auth & Creation Repair (2026-12-05 Part 3)
- **[FIX-005] Staff Creation Failing When Edge Function Returns 404:** Deployed `manage-staff-account` returned HTTP 404 on live Supabase while `mailer_autoconfirm` is `false`. Added Migration `010_staff_auth_and_creation_repair.sql` (`admin_create_staff_account`, `admin_check_staff_email_available`, `admin_reset_staff_password_direct`, `admin_sync_staff_status`, `nextval_staff_code`, `department`) and updated `staffManagementService.js` to validate duplicate emails and seamlessly fall back to admin-gated PostgreSQL RPCs without ever touching browser `auth.signUp()`.
- **[FIX-006] Admin & Staff Login OTP Removal + Password Visibility:** Removed OTP/magic-link UI & exports from Admin/Staff login (`LoginPage.jsx`, `StaffLoginPage.jsx`, `authService.js`, `staffAuthService.js`) and added accessible `PasswordInput` visibility toggles.

## Remote Verification & Configuration Pending
- **[SETUP-008] Migrations `010` and `011` Pending Remote Execution:** Execute `010_staff_auth_and_creation_repair.sql` and `011_customer_module_and_unified_auth.sql` in Supabase Dashboard SQL Editor to activate `customer_carts`, `customer_notifications`, `get_my_authenticated_role_context()`, `customer_cancel_order()`, and hardened Admin/Staff shopping RLS blocks remotely.
- **[BIZ-004] Razorpay Live Gateway Not Yet Configured:** `website_settings.operational_config.payment_razorpay_configured` is `false`. Online payment orders remain `pending` until Razorpay server keys/webhook verification are configured.
- **[SETUP-009] Custom SMTP / Email Redirect Configuration:** Default Supabase built-in SMTP is rate-limited (2 emails/hour) and restricted; configure Custom SMTP & `http://localhost:*/auth/callback` Redirect URLs in Supabase Dashboard -> Authentication.
- **[SETUP-006] Live Multi-Role Interactive Login QA:** Direct unauthenticated/anon RLS & RPC checks confirmed live tables/policies (`200 []` / `400 Forbidden`); interactive login with live Admin + provisioned Staff credentials awaits owner browser testing.
- **[SETUP-002] Production Bundle Chunk Size:** `vite build` outputs a single `1,159.62 kB` (`297.35 kB` gzip) client JS bundle due to eager imports in `App.jsx`. Route-level `React.lazy` splitting can be introduced cleanly in an optimization pass.

## External Integration Exclusions
- **[BIZ-003] Payment Gateway & Courier APIs:** Excluded from Phase 3 by specification (`finance.*` grants read-only visibility only; third-party courier API webhooks and Razorpay webhooks belong to Phase 5).

## Resolved During Phase 3 Audit
- **[FIX-001] Schema Mismatches in `reportService.js` / `ReportsPage.jsx`:** Fixed `customers` -> `customer_profiles`, `variant_label`/`reorder_level` -> `variant_name`/`low_stock_threshold`, `inventory_batches` batch-level expiry checks, and `quantity_change`/`previous_quantity`/`resulting_quantity`.
