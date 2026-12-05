# DECISIONS.md — Architecture & Requirement Decisions

| ID | Date | Decision | Status | Rationale / Notes |
| :--- | :--- | :--- | :--- | :--- |
| DEC-001 | 2026-12-03 | **Stack: React 19 + Vite 7 + JS + Tailwind CSS v4 + Supabase** | Confirmed | Single frontend SPA + shared Supabase backend. |
| DEC-002 | 2026-12-03 | **Incremental Idempotent SQL Migrations (`002`–`008`)** | Confirmed | Executed safely in Supabase SQL Editor; never modifies schema silently from client. |
| DEC-003 | 2026-12-03 | **Admin Authorization via `admin_profiles` + `is_active_admin()`** | Confirmed | Enforced in PostgreSQL RLS & RPCs. |
| DEC-004 | 2026-12-03 | **Monochrome Editorial Design System (`Manrope`, Light/Dark)** | Confirmed | Aligned with `ref/DESIGN.md`. |
| DEC-005 | 2026-12-03 | **No Fabricated Business Claims, GSTINs, or Performance Scores** | Confirmed | Performance reports distinguish recorded activity counts from qualitative metrics. |
| DEC-007 | 2026-12-04 | **Strict Order Transition Matrix (`ALLOWED_ORDER_TRANSITIONS`)** | Confirmed | Enforced across Admin & Staff panels and inside `update_order_status_admin()`. |
| DEC-010 | 2026-12-04 | **RBAC Precedence: `REVOKE > GRANT > ROLE` in PostgreSQL & Frontend** | Confirmed (Phase 3) | Implemented in SQL `staff_has_permission()` and `src/lib/rbac/staffPermissions.js`; zero reliance on editable JWT `user_metadata`. |
| DEC-011 | 2026-12-04 | **Dual Staff Provisioning Path (Edge Function + SQL RPC Fallback)** | Confirmed (Updated 2026-12-05) | `manage-staff-account` Edge Function keeps `service_role` strictly server-side; Migration `010` adds admin-gated `admin_create_staff_account()` & `admin_provision_staff_profile()` RPCs so verified email+password staff accounts can be created even when Edge Functions are not deployed, without touching client `auth.signUp()`. |
| DEC-014 | 2026-12-05 | **Email + Password Only Login & Single Unified Login Entry (`/login`)** | Confirmed | Single `/login` Email+Password page identifies verified backend role (`admin`, `staff`, `customer`) via `get_my_authenticated_role_context()` and auto-redirects; `/register` handles Customer sign-up only; no role selectors or separate Admin/Staff login panels. |
| DEC-015 | 2026-12-05 | **Multi-Level Role-Based Shopping Restrictions (Customer Only)** | Confirmed | Admin & Staff blocked from personal shopping, carts, checkout, and storefront orders across React guards, `CartContext`, `place_storefront_order()`, and PostgreSQL RLS while preserving operational order processing. |
| DEC-012 | 2026-12-04 | **Anti-Escalation Database Trigger on `staff_profiles`** | Confirmed (Phase 3) | `guard_staff_profile_self_update()` prevents staff from updating own role, status, email, staff code, or responsibilities even via direct REST API calls. |
| DEC-013 | 2026-12-04 | **Strict Payment Gateway & Refund Exclusion for Staff** | Confirmed (Phase 3) | Staff `finance.*` permissions provide `SELECT` read-only visibility only; zero capture/refund/gateway mutation permissions exist for staff. |
