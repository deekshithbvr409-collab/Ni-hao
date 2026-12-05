# PROJECT_CONTEXT.md — Ni Hao E-Commerce

## Brand & Business Identity
- **Project Name:** Ni Hao E-Commerce Website ("A World of Snacks")
- **Tagline:** South Indian Chinese / Global Packaged & Shelf-Stable Snacks Marketplace
- **Store Type:** Single-brand B2C e-commerce store focused strictly on commercially packaged, sealed, preserved, dried, roasted, and shelf-stable international snacks and instant food products.
- **Business Model:** Direct inventory-based selling (no multi-vendor marketplace)
- **Target Market:** India | **Currency:** INR (`₹`) | **Language:** English

## Approved Technology Stack
- **Frontend:** React 19, Vite 7, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS v4, React Router v7, Lucide Icons
- **Backend & Database:** Supabase PostgreSQL, `@supabase/supabase-js`, Supabase Authentication, Supabase Storage, PostgreSQL Functions & Triggers, Row Level Security (RLS), Supabase Edge Functions (`manage-staff-account`)

## Three Separate Application Experiences (Shared Database)
1. **Customer Website (`/`, `/shop`, `/countries`, `/collections`, `/product/:slug`, `/cart`, `/checkout`, `/account`)** — B2C international snack discovery & purchasing.
2. **Admin Panel (`/login`, `/dashboard`, ... `/staff-management`, `/tasks`)** — 22-route full business administration console.
3. **Staff Panel (`/staff/login`, `/staff/dashboard`, `/staff/tasks`, `/staff/orders`, `/staff/products`, `/staff/inventory`, `/staff/customers`, `/staff/deliveries`, `/staff/finance`, `/staff/notifications`, `/staff/profile`)** — Role-based and individual-permission-controlled operational workspace strictly separated from Administrator privileges and payment gateway mutations.

## Phase 3 Boundaries
- Included: Staff Auth (`/staff/login`), Trusted Staff Provisioning Edge Function + SQL UUID link fallback, 5 default configurable Roles + Custom Role builder, 40 granular module permissions (`REVOKE > GRANT > ROLE`), Admin Staff Management + Tasks/Support, Staff Panel adaptive dashboard + operational workflows + notifications + immutable activity logs + real event-count performance reporting.
- Excluded: Razorpay gateway/webhooks/capture/refund actions for Staff (Phase 5), external courier live carrier API keys (Phase 5).
