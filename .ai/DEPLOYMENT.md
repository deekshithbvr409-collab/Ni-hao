# DEPLOYMENT.md — Supabase & Vite Deployment Guide

## 1. Supabase Setup (Manual)
1. Create a Supabase project (recommended region: `ap-south-1` Mumbai for India).
2. Execute `supabase/database_setup.sql` in **Supabase Dashboard → SQL Editor**.
3. Create the initial admin user in **Authentication → Users** (Auto Confirm User checked) and insert their UUID into `public.admin_profiles` with `role = 'super_admin'` and `is_active = true`.
4. Add `/reset-password` redirect URLs under **Authentication → URL Configuration**.

## 2. Frontend Hosting (Vercel / Netlify / Static Host)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables (Public `VITE_*` only — NEVER put secrets in `VITE_*`):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
  - `VITE_APP_URL` (canonical production origin, e.g. `https://ni-hao.vercel.app`)
  - `VITE_RAZORPAY_KEY_ID` (public Razorpay Key ID: `rzp_test_...` or `rzp_live_...`)
  - `VITE_APP_NAME` (optional, defaults to `NI HAO Admin`)
- Configure SPA fallback routing (`/* -> /index.html`) on your static host (`vercel.json` is included) so deep links like `/products`, `/auth/callback`, and `/reset-password` resolve cleanly.

## 3. Supabase Edge Functions & Secrets (Phase 5 Razorpay)
1. Set Edge Function secrets via Supabase CLI (`supabase secrets set ...`):
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`
   - (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` are provided automatically by Supabase Edge runtime.)
2. Deploy the Razorpay functions:
   - `supabase functions deploy create-razorpay-order`
   - `supabase functions deploy verify-razorpay-payment`
   - `supabase functions deploy razorpay-webhook --no-verify-jwt`
   - `supabase functions deploy process-razorpay-refund`
3. In **Razorpay Dashboard -> Webhooks**, register `https://<project-ref>.supabase.co/functions/v1/razorpay-webhook` with `RAZORPAY_WEBHOOK_SECRET` for events `payment.captured`, `order.paid`, `payment.authorized`, `payment.failed`, and `refund.processed`.
