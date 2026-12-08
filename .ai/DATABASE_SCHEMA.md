# DATABASE_SCHEMA.md — Supabase PostgreSQL Schema

> **Base Contract:** `supabase/database_setup.sql` (28 tables, 13 enums)  
> **Applied Remote Migrations:** `002`–`006` (Global Snacks Marketplace)  
> **Pending Manual SQL Execution:** `007_phase2_admin_modules.sql`, `008_phase3_staff_panel.sql`, `009_email_authentication.sql`, `010_staff_auth_and_creation_repair.sql`, `011_customer_module_and_unified_auth.sql`, & `012_phase5_razorpay_gst_invoicing.sql`

## Phase 5 Razorpay, GST & Invoicing Additions (`012_phase5_razorpay_gst_invoicing.sql`)
- `public.products.hsn_code` (`TEXT`), `public.website_settings.is_gst_inclusive` (`BOOLEAN`).
- `public.orders`: added `customer_gstin`, `place_of_supply_state`, `reconciliation_status` (`unreconciled`/`matched`/`mismatch`/`refunded`).
- `public.order_items`: added `hsn_code_snapshot`, `taxable_value_inr`.
- `public.invoices`: added `customer_gstin_snapshot`, `seller_state_snapshot`, `place_of_supply_state`.
- `public.payment_attempts`: tracks Razorpay order/payment attempts & status transitions (Admin ALL, Customer SELECT own, Staff `finance.view_records` SELECT).
- `public.payment_webhook_events`: stores verified Razorpay webhook payloads with unique `event_id` for idempotent deduplication (Admin SELECT only).
- `public.invoice_number_seq` & `public.next_invoice_number(p_prefix TEXT)`: sequential Indian financial-year (`YYYY-YY`) invoice numbering.
- Upgraded 11-arg `public.place_storefront_order(..., p_customer_gstin TEXT DEFAULT NULL)` with proportional post-discount GST calculation (`is_gst_registered`, `is_gst_inclusive`, CGST+SGST vs IGST) and PIN-prefix/state `shipping_zones` auto-matching.
- Updated `public.generate_order_invoice(p_order_id UUID)` to output frontend-compatible snapshot keys (`product_name_snapshot`, `sku_snapshot`, `hsn_code_snapshot`, `taxable_value_inr`, `tax_rate_percent_snapshot`, `tax_amount_inr`, `line_total_inr`).

## Customer Module & Unified Auth Additions (`011_customer_module_and_unified_auth.sql`)
- `public.customer_profiles`: added `avatar_url`, `terms_accepted_at`; updated `sync_my_customer_profile()` to block Admin/Staff UUIDs & trigger welcome notifications; added `trg_guard_customer_profile_self_update`.
- `public.customer_addresses`: added `address_type`, `house_building`, `street`, `area`.
- `public.promotions` / `public.orders`: added `promo_code` unique index, `orders.idempotency_key` unique index, and `orders.promo_code_snapshot`.
- `public.customer_carts` & `public.customer_cart_items`: DB-backed persistent carts restricted strictly via RLS to `public.is_active_customer()`.
- `public.customer_notifications`: customer notification feed populated automatically by triggers on registration, `place_storefront_order()`, `orders.order_status` updates, `payment_records.payment_status` updates, and `shipments` updates.
- `public.get_my_authenticated_role_context()`: trusted server-side role resolver (`admin_profiles` -> `staff_profiles` -> `customer_profiles`).
- `public.check_registration_email_available(TEXT)`: duplicate/internal-account check for registration.
- `public.place_storefront_order(...)`: `REVOKE`d from `anon`; authenticated active Customers only; idempotency keys, promo validation, FEFO stock deduction, and cart cleanup.
- `public.customer_cancel_order(UUID, TEXT)`: Customer cancellation for `pending`/`confirmed`/`processing` orders with stock restoration.
- Added customer `SELECT` RLS on `order_status_history`, `payment_records`, `shipments`, and `shipment_events` for own orders.

## Phase 3 + Migration 010 Additions (`010_staff_auth_and_creation_repair.sql`)
- `public.staff_profiles.department` (`TEXT` nullable column for organizational unit / team).
- `public.nextval_staff_code()` (`SECURITY DEFINER`, admin-only): returns sequential `NH-STF-XXXX` codes (fixing `manage-staff-account` Edge Function).
- `public.admin_check_staff_email_available(p_email TEXT)` (`SECURITY DEFINER`, admin-only): checks duplicate conflicts across `admin_profiles`, `staff_profiles`, and `auth.users` / `customer_profiles`.
- `public.admin_provision_staff_profile(..., p_department TEXT)` updated cleanly for UUID linking.
- `public.admin_create_staff_account(...)` (`SECURITY DEFINER`, admin-only): PostgreSQL Edge Function fallback creating confirmed `auth.users` (`email_confirmed_at = now()`) + `auth.identities` + `staff_profiles` + audit/notification entries using `pgcrypto` (`crypt`/`gen_salt`) while blocking duplicate emails and customer conflicts.
- `public.admin_reset_staff_password_direct(p_staff_id, p_new_password)` & `public.admin_sync_staff_status(p_staff_id, p_status)` (`SECURITY DEFINER`, admin-only).

## Phase 3 Enums (`008_phase3_staff_panel.sql`)
- `staff_account_status`: `active`, `suspended`, `inactive`
- `staff_task_priority`: `low`, `medium`, `high`, `urgent`
- `staff_task_status`: `pending`, `accepted`, `in_progress`, `under_review`, `completed`, `rejected`, `cancelled`
- `support_ticket_status`: `open`, `in_progress`, `resolved`, `closed`
- `staff_notification_category`: `task`, `order`, `inventory`, `expiry`, `delivery`, `permission`, `announcement`, `system`

## Phase 3 Tables (12 New Tables -> 47 Total Tables)
1. **RBAC & Profiles:** `staff_roles` (seeded: `manager`, `inventory_supervisor`, `accountant`, `delivery_manager`, `supplier` + admin custom roles), `staff_permissions` (40 granular permission codes across 9 modules), `staff_role_permissions`, `staff_profiles` (`id` FK `auth.users`, `staff_code` UNIQUE, `role_id`, `status`, `joined_at`, `last_login_at`), `staff_permission_overrides` (`grant`/`revoke`), `staff_permission_audit_logs` (immutable trigger).
2. **Tasks & Support:** `staff_tasks` (`task_code`, `assigned_to`, `priority`, `status`, `due_at`, `accepted_at`, `submitted_at`, `completed_at`), `staff_task_comments`, `support_tickets` (`customer_id` FK `customer_profiles`, optional `order_id` FK `orders`, `status`, `assigned_to`), `support_ticket_messages` (`is_internal` support notes vs replies).
3. **Notifications & Immutable Audit:** `staff_notifications` (`recipient_staff_id` or permission-filtered broadcast), `staff_activity_logs` (`BEFORE UPDATE OR DELETE` immutability trigger via `prevent_audit_mutation()`).

## Phase 3 Security Functions, RPCs & Triggers
- `is_active_staff()`, `staff_has_permission(p_code TEXT)` (`REVOKE > GRANT > ROLE`), `get_my_staff_context()`, `log_staff_activity()`, `record_staff_login()`, `admin_provision_staff_profile()`, `staff_update_task_status()`, `sync_my_customer_profile()` *(009 — securely links verified customer auth accounts to `customer_profiles` & prior guest orders)*.
- `guard_staff_profile_self_update()` trigger blocking staff from modifying `role_id`, `status`, `staff_code`, `email`, `responsibilities`, or `joined_at`.
- Updated `adjust_variant_inventory()` and `update_order_status_admin()` to accept both `is_active_admin()` and permission-verified staff while writing immutable `staff_activity_logs` and stock alert notifications.
- Added `staff-avatars` Storage bucket (public read, 2 MB, scoped to `${auth.uid()}/` for active staff and full for admins) + additive RLS policies on `products`, `product_variants`, `suppliers`, `inventory_*`, `orders`, `order_items`, `order_status_history`, `customer_profiles`, `customer_addresses`, `shipments`, `shipment_events`, and strictly read-only `SELECT` policies on `invoices` & `payment_records`.
