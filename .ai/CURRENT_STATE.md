# CURRENT_STATE.md — Live Project Snapshot

1. **Current Phase:** Customer/User Module & Unified Authentication System Complete (**Verified Locally; Migrations `010` & `011` Authored for Owner SQL Execution**).
2. **Last Completed Task:** Built complete Customer Module + Unified Login (`/login`) & Customer Registration (`/register`) across `AuthContext.jsx`, `authService.js`, `customerAuthService.js`, `customerPortalService.js`, `CartContext.jsx`, `CustomerProtectedRoute.jsx`, `ProtectedRoute.jsx`, `StaffProtectedRoute.jsx`, `StorefrontLayout.jsx`, `StoreHomePage.jsx`, `CheckoutPage.jsx`, `CustomerAccountPage.jsx`, `CustomerSupportPage.jsx`, `SnackProductCard.jsx`, `ProductDetailPage.jsx`, `App.jsx`, and `supabase/migrations/011_customer_module_and_unified_auth.sql`.
3. **Key Architecture Highlights:**
   - **Unified Single Login:** One `/login` Email+Password page identifies verified backend roles (`admin`, `staff`, `customer`) and redirects automatically; `/staff/login` redirects to `/login`.
   - **Multi-Level Shopping Restriction:** Admin & Staff accounts are blocked from shopping carts, `/cart`, `/checkout`, and `place_storefront_order()` across UI, route guards, RPCs, and RLS while retaining full operational panel permissions.
   - **Customer Features:** Registration (`/register`), Homepage search suggestions / banners / offers / recently viewed / recommended shelves, DB-synced Cart (`customer_carts`), Multi-step Checkout with saved Indian addresses + promo code validation + idempotency keys + COD/Razorpay selection, My Orders timeline + shipment tracking + invoice print + self-service cancellation (`customer_cancel_order`), persistent `customer_notifications`, and `/support` ticket center (`support_tickets`).
4. **Pending Owner Actions:**
   - Execute `supabase/migrations/010_staff_auth_and_creation_repair.sql` & `supabase/migrations/011_customer_module_and_unified_auth.sql` (and `007`/`008`/`009` if pending) in Supabase Dashboard SQL Editor.
   - Configure Razorpay live keys/webhooks when ready to accept live online UPI/Card/NetBanking verification (`website_settings.operational_config.payment_razorpay_configured = false` currently).
   - Configure Supabase Custom SMTP & Redirect URLs (`http://localhost:*/auth/callback`) for production-grade email verification / password recovery delivery.
5. **Known Issues:**
   - `[SETUP-008]` Migrations `010` and `011` await owner execution in Supabase SQL Editor.
   - `[BIZ-004]` Razorpay online payment gateway verification (`payment_razorpay_configured: false`) is not yet connected; online orders remain `pending` payment status until server verification is added.
   - `[SETUP-002]` Main Vite JS chunk is >500 kB due to eager route imports in `App.jsx`.
6. **Latest Verification Status:**
   - `npm run lint` (`eslint .`) — **Passed** (0 errors, 0 warnings)
   - `npm test` (`vitest run`) — **Passed** (6 test files, **33/33 tests passed**)
   - `npm run build` (`vite build`) — **Passed** (`dist/` built cleanly in 6.25s)
