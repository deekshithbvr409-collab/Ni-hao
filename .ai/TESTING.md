# TESTING.md — Verification Report

## 1. Local Code Verification (Executed 2026-12-07 after Phase 5 Razorpay, GST, Invoicing & Production Config)

| Check | Command / Target | Outcome | Notes |
| :--- | :--- | :--- | :--- |
| Linter | `npm run lint` (`eslint .`) | **Passed** | 0 errors, 0 warnings across all `.js` and `.jsx` files. |
| Unit Tests | `npm test` (`vitest run`) | **Passed** | 7 test files, **45/45 tests passed** (`phase1` 13, `phase2` 5, `phase3` 5, `emailAuth` 2, `authRepair` 4, `customerModuleAndUnifiedAuth` 4, `phase5` 12). |
| Production Bundle | `npm run build` (`vite build`) | **Passed** | `vite v7.3.8` built `dist/` cleanly in 7.70s (`index-BnK-ChLF.js` 1,174.20 kB / gzip 301.26 kB). |

## 2. Automated Contract Coverage (`phase5.test.js`, `customerModuleAndUnifiedAuth.test.js`, `authRepair.test.js`)
- Phase 5 GST calculator (`0/5/12/18/28%` slabs, inclusive/exclusive pricing, proportional post-discount allocation, intra-state CGST+SGST vs inter-state IGST, unregistered seller zero tax), shipping zone PIN-prefix/state matcher, 15-char GSTIN validator, `appUrl.js` canonical URL builder, and `buildPrintableInvoiceHtml` snapshot compatibility (`phase5.test.js`).
- Strict role-based post-login redirection (`admin -> /dashboard`, `staff -> /staff/dashboard`, `customer -> /`), rejecting unrecognized roles from Admin/Staff portals.
- Removal of Admin & Staff Email OTP login exports (`sendAdminEmailOtp`, `sendStaffEmailOtp`, etc.).
- Customer registration field, phone, password strength, and Terms & Conditions validation (`validateCustomerRegistration`), plus Indian delivery address & 6-digit PIN validation (`validateAddressInput`).
- Staff creation/edit validator (`validateStaffInput`) and resilient session logout (`safeSupabaseSignOut`).

## 3. Remote Verification Pending Owner Execution
- Execute Migrations `010` and `011` in Supabase SQL Editor, then run interactive browser tests:
  1. Sign in via `/login` as **Admin**, **Staff**, and **Customer** -> confirm auto-redirect to `/dashboard`, `/staff/dashboard`, and `/`.
  2. Register a new **Customer** at `/register` (duplicate email rejection, Terms requirement, instant or verified login).
  3. Confirm **Admin** & **Staff** cannot add items on product cards/details or open `/cart` & `/checkout` (and DB RLS/RPC rejects direct `place_storefront_order` calls from Admin/Staff).
  4. Place a **Customer** order (with saved address + COD), confirm stock deduction, view order progress, download invoice, test `customer_cancel_order` on `pending`, inspect `customer_notifications`, and create a ticket in `/support`.
