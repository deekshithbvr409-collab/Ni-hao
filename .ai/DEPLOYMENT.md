# DEPLOYMENT.md — Supabase & Vite Deployment Guide

## 1. Supabase Setup (Manual)
1. Create a Supabase project (recommended region: `ap-south-1` Mumbai for India).
2. Execute `supabase/database_setup.sql` in **Supabase Dashboard → SQL Editor**.
3. Create the initial admin user in **Authentication → Users** (Auto Confirm User checked) and insert their UUID into `public.admin_profiles` with `role = 'super_admin'` and `is_active = true`.
4. Add `/reset-password` redirect URLs under **Authentication → URL Configuration**.

## 2. Frontend Hosting (Vercel / Netlify / Static Host)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
  - `VITE_APP_NAME` (optional, defaults to `NI HAO Admin`)
- Configure SPA fallback routing (`/* -> /index.html`) on your static host so deep links like `/products` and `/reset-password` resolve cleanly.
