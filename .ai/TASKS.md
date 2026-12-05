# TASKS.md — Phase 1, Phase 2 & Phase 3 Checklist

## Phase 1 & Global Snacks Expansion — Completed
- [x] Consolidated `supabase/database_setup.sql` + `002`–`006` migrations, customer storefront, 113 priced products with 5 stock units & PNG images.

## Phase 2 — Completed
- [x] `supabase/migrations/007_phase2_admin_modules.sql` + Payments, Deliveries, Invoices, Reports, Dashboard/Products/Orders/Promotions/Settings upgrades.

## Phase 3 — Staff Panel & Management System — Completed (Code & Local Verification)
- [x] Stage 1: Audited codebase, auth separation, RLS, storage, and fixed latent `reportService.js` schema mismatches (`customer_profiles`, `variant_name`, `inventory_batches`, `quantity_change`/`previous_quantity`/`resulting_quantity`)
- [x] Stage 2: Created `supabase/migrations/008_phase3_staff_panel.sql` (12 new tables, 5 enums, 40 granular permissions, 5 seeded roles, RBAC resolution engine `staff_has_permission` / `get_my_staff_context`, anti-escalation trigger, permission-aware inventory & order RPC updates, additive RLS policies, `staff-avatars` bucket) & `supabase/functions/manage-staff-account/index.ts`
- [x] Stage 3: Implemented `src/lib/rbac/staffPermissions.js`, `staffAuthService.js`, extended `AuthContext.jsx`, `StaffProtectedRoute.jsx`, `StaffLoginPage.jsx`, `StaffResetPasswordPage.jsx`
- [x] Stage 4: Built Admin Staff Management (`/staff-management`) and Team Tasks & Support (`/tasks`) in `AdminLayout.jsx`
- [x] Stage 5: Built `StaffLayout.jsx` and all 10 protected Staff Panel modules (`/staff/dashboard`, `tasks`, `orders`, `products`, `inventory`, `customers`, `deliveries`, `finance`, `notifications`, `profile`)
- [x] Stage 6: Added `src/lib/__tests__/phase3.test.js`, passed `eslint .` (0 errors/warnings), `vitest run` (23/23 tests), and `vite build`
- [x] Stage 7: Updated all 12 `.ai/` documentation files

## Pending Manual Remote Deployment Actions (User)
- [ ] Run `supabase/migrations/007_phase2_admin_modules.sql` (if not already run) AND `supabase/migrations/008_phase3_staff_panel.sql` in Supabase Dashboard -> SQL Editor
- [ ] Optional (recommended for one-click password-based staff creation): Deploy Edge Function `supabase functions deploy manage-staff-account` in Supabase CLI (or use the built-in SQL UUID link fallback in `/staff-management`)
- [ ] Verify live RLS isolation in browser with separate Administrator, Manager, Inventory Supervisor, Accountant, Delivery Manager, and Customer sessions
