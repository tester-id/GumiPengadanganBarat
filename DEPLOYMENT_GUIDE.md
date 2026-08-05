# Step-by-Step Free-Tier Deployment Guide (Vercel + Supabase + Prisma)

This guide walks you through deploying the **Gumi Pengadangan Barat** GIS & E-Katalog application on **100% Free Tiers** without needing any credit cards or paid subscriptions.

---

## Step 1: Create Supabase Project (Database, Auth & Storage)
1. Go to [Supabase](https://supabase.com) and sign in or create a free account.
2. Click **New Project** and name it `gumi-pengadangan-barat`.
3. Choose a database password and set the region to **Singapore (ap-southeast-1)** for lowest latency to Indonesia.
4. Once created, go to **Project Settings -> API** and copy:
   - `Project URL` (e.g., `https://xyz.supabase.co`)
   - `anon public key` (e.g., `eyJhbG...`)
5. Go to **Project Settings -> Database** and copy the Connection Strings:
   - **Pooled connection string** (for `DATABASE_URL` with port `6543`)
   - **Direct connection string** (for `DIRECT_URL` with port `5432`)

---

## Step 2: Initialize Database & PostGIS Extension
1. Open your Supabase Dashboard and go to the **SQL Editor** tab.
2. Click **New Query** and paste the entire contents of [`supabase/schema.sql`](file:///d:/Project/gumipengadanganbarat/supabase/schema.sql).
3. Click **Run**. This will automatically:
   - Enable `postgis` & `uuid-ossp` extensions.
   - Create `profiles`, `umkm_commodities`, and `products` tables.
   - Set up spatial GIST index (`USING GIST (geom)`) and lat/long triggers.
   - Enable Row Level Security (RLS) policies.
   - Create `umkm-products` storage bucket with public read policies.
   - Insert sample seed data for Pengadangan Barat UMKMs and products.

---

## Step 3: Run Prisma Client Generation
Before building or running locally, run:
```bash
npm run postinstall
```
This generates the type-safe Prisma client matching your [`prisma/schema.prisma`](file:///d:/Project/gumipengadanganbarat/prisma/schema.prisma).

---

## Step 4: Configure Local Environment Variables
Create or edit your `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL="https://<your-project-id>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<your-anon-key>"

DATABASE_URL="postgresql://postgres.<ref>:<password>@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.<ref>:<password>@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"

NEXT_PUBLIC_DEFAULT_LAT="-8.6277"
NEXT_PUBLIC_DEFAULT_LNG="116.4258"
NEXT_PUBLIC_DEFAULT_ZOOM="14"
```

---

## Step 5: Free One-Click Deployment to Vercel
1. Push your repository to GitHub or GitLab.
2. Log in to [Vercel](https://vercel.com) (Hobby Free Account).
3. Click **Add New Project** and select your `gumipengadanganbarat` repository.
4. Under **Environment Variables**, paste:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `NEXT_PUBLIC_DEFAULT_LAT`
   - `NEXT_PUBLIC_DEFAULT_LNG`
5. Click **Deploy**. Vercel will automatically build Next.js, run `prisma generate`, and publish your live production site with free SSL certificates!

---

## Step 6: Admin Login Credentials
To access the Admin Portal (`/admin/login` or `/admin/dashboard`):
- **Email**: `admin@pengadanganbarat.desa.id`
- **Password**: `admin123`

You can add new village administrators anytime via Supabase **Authentication -> Users** menu.
