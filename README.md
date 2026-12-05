# NI HAO E-Commerce — Phase 1 Admin Panel & Supabase Foundation

Single-brand B2C food e-commerce administration system for **Ni Hao** (*South Indian Chinese*), built with **React, Vite, JavaScript (ES6+), Tailwind CSS, and Supabase (PostgreSQL + Auth + Storage + RLS)**.

> **Important:** The remote Supabase database is **not** created automatically. You must manually execute `supabase/database_setup.sql` in your Supabase Dashboard SQL Editor.

---

## 1. Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from **Supabase Dashboard → Project Settings → API** (or Connect modal).
   - **Never** add `SUPABASE_SERVICE_ROLE_KEY` to `.env` or any `VITE_` variable.
4. Start the development server:
   ```bash
   npm run dev
   ```

---

## 2. Manual Supabase Database Setup Guide

1. **Create a Supabase Project:**
   - Sign in to [https://supabase.com/dashboard](https://supabase.com/dashboard) and create a new project (choose a region close to India, e.g. `ap-south-1` Mumbai).
2. **Execute Consolidated SQL (`supabase/database_setup.sql`):**
   - Open **SQL Editor → New Query** in your Supabase Dashboard.
   - Copy the entire contents of `supabase/database_setup.sql` and click **Run**.
   - Confirm the final verification queries (Section 34) return all 28 tables, `rowsecurity = true`, all 4 storage buckets (`product-images`, `brand-assets`, `category-images`, `campaign-banners`), and the 6 helper/business functions.
3. **Create the First Administrator Account:**
   - Go to **Authentication → Users → Add User → Create new user**.
   - Enter your admin email and a strong password, and check **Auto Confirm User**.
   - Copy the newly created user's **UUID** (`id` column).
   - Run the following one-time SQL in **SQL Editor** (substituting your real UUID, email, and name):
     ```sql
     INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
     VALUES (
       '<PASTE_AUTH_USER_UUID_HERE>',
       'admin@nihao.in',
       'Primary Administrator',
       'super_admin',
       true
     );
     ```
4. **Verify Auth Redirect URLs (Password Reset):**
   - Go to **Authentication → URL Configuration** and add your app URLs (e.g., `http://localhost:5173/reset-password` and your production URL `https://your-domain/reset-password`) to **Redirect URLs**.
5. **Verify Storage Buckets (Optional Manual Check):**
   - `database_setup.sql` Sections 31–32 create `product-images`, `brand-assets`, `category-images`, and `campaign-banners` with public read access, 5 MB file limit, JPEG/PNG/WebP/AVIF MIME filtering, and active-admin-only upload/update/delete policies. Verify them under **Storage → Buckets**.

---

## 3. Verification Scripts

- `npm run lint` — ESLint check across all `.js` / `.jsx` files
- `npm test` — Vitest unit tests (validators, storage sanitization, INR formatting)
- `npm run build` — Vite production bundle (`dist/`)
