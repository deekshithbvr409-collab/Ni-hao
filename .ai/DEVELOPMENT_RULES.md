# DEVELOPMENT_RULES.md — Mandatory Engineering & Workflow Rules

1. Follow the approved **React 19 + Vite 7 + JavaScript (ES6+) + Tailwind CSS v4 + Supabase** stack. Do not introduce Next.js, Prisma, TypeScript, or secondary databases.
2. Match frontend services (`src/services/*.js`) strictly to `supabase/database_setup.sql` + `supabase/migrations/002`–`008`.
3. Never expose the Supabase `service_role` key in frontend code or `.env` `VITE_` variables; privileged Auth user admin operations belong inside `supabase/functions/manage-staff-account/index.ts`.
4. Enforce authorization via PostgreSQL RLS (`is_active_admin()`, `staff_has_permission()`) and `SECURITY DEFINER` RPCs — never rely solely on UI visibility or editable `user_metadata`.
5. Never execute SQL or claim remote DB tests succeeded remotely unless actually run against the live database.
6. Preserve three-portal boundaries (Admin Panel, Staff Panel, Customer Storefront) on one shared database with zero duplicate product/order/customer tables.
7. Strictly preserve payment gateway exclusion for Staff (`finance.*` is read-only; no Razorpay/capture/refund actions for staff).
8. Preserve historical order, tax, invoice, inventory ledger (`inventory_movements`), and audit log (`activity_logs`, `staff_activity_logs`, `staff_permission_audit_logs`) immutability.
9. Never fabricate business metrics, GSTINs, carrier API connections, logout events for expired sessions, or qualitative staff performance scores.
10. Keep `.ai/` documentation synchronized after every milestone; do not proceed to Phase 4+ without explicit user approval.
