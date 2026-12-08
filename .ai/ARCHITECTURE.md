# ARCHITECTURE.md — Ni Hao Technical Architecture

## 1. Unified Multi-Portal Architecture & Single Login Flow
Ni Hao operates three distinct application workspaces sharing one Supabase PostgreSQL database, Authentication, Storage, and core business logic:
1. **Unified Authentication (`/login`, `/register`, `/auth/callback`, `/reset-password`, `/staff/reset-password`):**
   - **Single Common Login Page (`/login`):** Admin, Staff, and Customer accounts sign in through the exact same Email + Password form (`signInUnified`). No role selector or separate Admin/Staff login panels exist (`StaffLoginPage` removed; `/staff/login` redirects to `/login`).
   - **Backend Role Verification (`get_my_authenticated_role_context`):** After Supabase Auth confirms credentials, PostgreSQL determines the account's actual role (`admin_profiles` -> `staff_profiles` -> `customer_profiles`), checks active status, and redirects automatically (`admin -> /dashboard`, `staff -> /staff/dashboard`, `customer -> /` or requested storefront route).
   - **Customer Self-Registration (`/register`):** Creates only `customer` role accounts (`sync_my_customer_profile` strictly rejects Admin/Staff UUIDs).
2. **Customer Storefront & Dashboard (`StorefrontLayout` + `CustomerProtectedRoute`):**
   - Public browsing: `/`, `/shop`, `/category/:slug`, `/countries`, `/country/:slug`, `/collections`, `/collection/:slug`, `/product/:slug`, `/support`.
   - Protected Customer Shopping & Self-Service (`CustomerProtectedRoute`): `/cart`, `/checkout`, `/account` (`orders`, `profile`, `addresses`, `notifications`, `support`, `security`).
3. **Admin Panel (`ProtectedRoute` -> `AdminLayout`, 22 routes):** Full commercial governance including **Staff & RBAC Management** (`/staff-management`) and **Team Tasks & Support** (`/tasks`).
4. **Staff Panel (`StaffProtectedRoute` -> `StaffLayout`, 10 operational routes):** Permission-gated operations (`/staff/dashboard`, `tasks`, `orders`, `products`, `inventory`, `customers`, `deliveries`, `finance`, `notifications`, `profile`).

## 2. Multi-Level Role-Based Shopping Restrictions
- **Customers Alone May Shop:** Only authenticated active Customer accounts (`is_active_customer()`) can manage carts (`customer_carts`, `customer_cart_items`), access `/cart` & `/checkout`, call `place_storefront_order()`, or call `customer_cancel_order()`.
- **Admin & Staff Restrictions:** Blocked at Frontend (`CartContext`, `SnackProductCard`, `ProductDetailPage`, `StorefrontLayout`, `CustomerProtectedRoute`), Backend RPC (`place_storefront_order`, `sync_my_customer_profile`), and Database RLS (`customer_carts`, `customer_cart_items`, `customer_profiles`, `customer_addresses`). Admin & Staff retain full operational management of customer orders via their panels.

## 3. RBAC & Security Architecture
- **Staff RBAC Precedence (`staffPermissions.js` & SQL `staff_has_permission`):** `REVOKE > GRANT > ROLE`.
- **Anti-Escalation Triggers:** `trg_guard_staff_profile_self_update` and `trg_guard_customer_profile_self_update` prevent privilege escalation or status self-modification via direct REST calls.
- **Payment Exclusion & Honesty:** Staff RBAC excludes payment capture/refund writes.
- **Phase 5 Razorpay, GST & Invoicing Architecture:**
  - **Edge Functions (`supabase/functions/`):** `create-razorpay-order` (Customer-only, creates/retries internal order + Razorpay order), `verify-razorpay-payment` (HMAC-SHA256 + Razorpay `GET /v1/payments/{id}` check + transitions order to `confirmed` + triggers `generate_order_invoice`), `razorpay-webhook` (idempotent `payment_webhook_events` deduplication), and `process-razorpay-refund` (Admin-only Razorpay refund + `refund_records`).
  - **GST & Shipping Engine:** `gstCalculator.js` mirrors PostgreSQL `place_storefront_order()` (`012`): `0/5/12/18/28%` slabs, inclusive/exclusive calculation, proportional post-discount allocation, intra-state CGST+SGST vs inter-state IGST, `hsn_code` snapshots, optional `customer_gstin`, and PIN-prefix/state `shipping_zones` auto-matching.
  - **Canonical Production URLs:** `appUrl.js` (`getAppBaseUrl`, `buildAppUrl`) resolves `VITE_APP_URL` with `window.location.origin` fallback for all auth redirects.
