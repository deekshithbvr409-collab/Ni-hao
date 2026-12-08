# CURRENT_STATE.md — Live Project Snapshot

1. **Current Phase:** Phase 5 — Razorpay, GST, Invoicing & Production Configuration Complete (**Verified Locally; Migration `012` & 4 Edge Functions Authored for Owner Deployment**).
2. **Last Completed Task:** Implemented end-to-end Razorpay payment gateway Edge Functions (`create-razorpay-order`, `verify-razorpay-payment`, `razorpay-webhook`, `process-razorpay-refund`), dynamic Razorpay Checkout modal in `CheckoutPage.jsx`, Indian GST engine (`gstCalculator.js` + `place_storefront_order` 11-arg RPC in `012_phase5_razorpay_gst_invoicing.sql`), sequential financial-year invoice generation & HTML/PDF download (`invoiceService.js`, `InvoicesPage.jsx`, `CustomerAccountPage.jsx`), Admin payment reconciliation & live Razorpay refunds (`PaymentsPage.jsx`, `paymentService.js`), Razorpay/GST business settings (`SettingsPage.jsx`, `TaxPage.jsx`), and canonical `VITE_APP_URL` redirect helpers (`appUrl.js`).
3. **Key Architecture Highlights:**
   - **Unified Single Login:** One `/login` Email+Password page identifies verified backend roles (`admin`, `staff`, `customer`) and redirects automatically; `/staff/login` redirects to `/login`.
   - **Multi-Level Shopping & Payment Restriction:** Only active Customer accounts can shop, access `/cart` & `/checkout`, or initiate Razorpay checkout (`create-razorpay-order` & `verify-razorpay-payment` enforce Customer-only access). Refunds (`process-razorpay-refund`) are strictly Admin-only.
   - **Server-Verified Razorpay & GST Engine:** Payment capture requires server-side HMAC-SHA256 signature verification + Razorpay `GET /v1/payments/{id}` amount/currency check, backed by idempotent `razorpay-webhook` (`payment_webhook_events` unique `event_id`). GST calculates CGST+SGST vs IGST, inclusive/exclusive pricing, and proportional post-discount allocation, with automatic invoice generation on capture.
4. **Pending Owner Actions:**
   - Execute `supabase/migrations/010`, `011`, and `012_phase5_razorpay_gst_invoicing.sql` in Supabase Dashboard SQL Editor (in order if not yet run).
   - Set Supabase Edge Function secrets (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) and deploy `create-razorpay-order`, `verify-razorpay-payment`, `razorpay-webhook`, and `process-razorpay-refund`.
   - Configure `VITE_APP_URL`, `VITE_RAZORPAY_KEY_ID` in Vercel/hosting env, register the `razorpay-webhook` URL in Razorpay Dashboard, and configure Supabase Auth Site URL & Redirect URLs.
5. **Known Issues:**
   - `[SETUP-008]` Migrations `010`, `011`, and `012` await owner execution in Supabase SQL Editor.
   - `[BIZ-004]` Razorpay Edge Functions (`create-razorpay-order`, `verify-razorpay-payment`, `razorpay-webhook`, `process-razorpay-refund`) await owner deployment + secrets configuration.
   - `[SETUP-002]` Main Vite JS chunk is >500 kB (`1,174.20 kB`) due to eager route imports in `App.jsx`.
6. **Latest Verification Status:**
   - `npm run lint` (`eslint .`) — **Passed** (0 errors, 0 warnings)
   - `npm test` (`vitest run`) — **Passed** (7 test files, **45/45 tests passed**)
   - `npm run build` (`vite build`) — **Passed** (`dist/` built cleanly in 7.70s)
