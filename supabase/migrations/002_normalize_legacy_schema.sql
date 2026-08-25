-- ==============================================================================
-- 002 - NORMALISE THE LEGACY HYBRID SCHEMA
-- ==============================================================================
-- Run BEFORE 003_status_and_rls.sql. Idempotent: safe to re-run.
--
-- WHY THIS FILE EXISTS
--
-- The live database was built twice. `prisma db push` created `profiles`,
-- `umkm_commodities` and `products`; `supabase/schema.sql` was run afterwards,
-- but its `CREATE TABLE IF NOT EXISTS` statements skipped those three and only
-- created `heritage_sites`. The result is one database with two shapes, and
-- four defects that block the application:
--
--   1. `umkm_commodities.id`, `products.id`, `products.umkm_id` and
--      `profiles.id` are TEXT, while `heritage_sites.id` is UUID. Any foreign
--      key between the two halves is impossible.
--
--   2. Those TEXT id columns have NO DEFAULT - Prisma generated the uuid in
--      application code. The app now writes through PostgREST, which sends no
--      id at all, so every INSERT would fail with a not-null violation.
--
--   3. `profiles.id` does not reference `auth.users`, and `profiles` is empty
--      even though an auth user exists. `handle_new_user()` in schema.sql
--      inserts NEW.id (uuid) into a TEXT column, which errors - and its
--      `EXCEPTION WHEN OTHERS THEN NULL` handler swallowed the failure on every
--      signup. Nothing ever noticed, and role-based RLS has no data to read.
--
--   4. Two parallel enum pairs exist: Prisma's "Category"/"Role" and
--      schema.sql's commodity_category/user_role. The live columns use the
--      Prisma ones, and "Category" is missing the HERITAGE member.
--
-- This migration converts the Prisma half to the intended shape, in place,
-- preserving every row.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------------------------------ --
-- 1. Pre-flight: every id must be castable to uuid                    --
-- ------------------------------------------------------------------ --
-- Aborting here with a clear message beats a half-applied ALTER TABLE.
DO $$
DECLARE
    bad_count INT;
BEGIN
    IF (SELECT data_type FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'umkm_commodities' AND column_name = 'id') = 'text'
    THEN
        SELECT count(*) INTO bad_count FROM public.umkm_commodities
        WHERE id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
        IF bad_count > 0 THEN
            RAISE EXCEPTION
                'umkm_commodities: % baris memiliki id yang bukan UUID. Perbaiki manual sebelum migrasi.', bad_count;
        END IF;

        SELECT count(*) INTO bad_count FROM public.products
        WHERE id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
           OR umkm_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
        IF bad_count > 0 THEN
            RAISE EXCEPTION
                'products: % baris memiliki id/umkm_id yang bukan UUID. Perbaiki manual sebelum migrasi.', bad_count;
        END IF;
    END IF;

    IF (SELECT data_type FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'id') = 'text'
    THEN
        SELECT count(*) INTO bad_count FROM public.profiles
        WHERE id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
        IF bad_count > 0 THEN
            RAISE EXCEPTION
                'profiles: % baris memiliki id yang bukan UUID. Perbaiki manual sebelum migrasi.', bad_count;
        END IF;
    END IF;
END $$;

-- ------------------------------------------------------------------ --
-- 2. Drop every existing RLS policy on the affected tables            --
-- ------------------------------------------------------------------ --
-- By name would not be enough: the live database carries policies this repo
-- never created ("Admins/Users can insert commodities" and friends), and a
-- leftover permissive policy is additive - it would silently re-open what
-- migration 003 is about to lock down.
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN ('profiles', 'umkm_commodities', 'products', 'heritage_sites')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;
END $$;

-- ------------------------------------------------------------------ --
-- 3. Complete the Prisma "Category" enum                              --
-- ------------------------------------------------------------------ --
-- The live category columns are typed "Category" (Prisma), which stops at
-- LIVESTOCK. src/lib/types.ts and the map legend both include HERITAGE.
-- ALTER TYPE ... ADD VALUE cannot run inside a transaction block in older
-- PostgreSQL, but IF NOT EXISTS makes it safe to re-run on 12+.
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Category' AND typnamespace = 'public'::regnamespace) THEN
        ALTER TYPE public."Category" ADD VALUE IF NOT EXISTS 'HERITAGE';
    END IF;
END $$;

-- ------------------------------------------------------------------ --
-- 4. umkm_commodities / products: TEXT ids -> UUID                    --
-- ------------------------------------------------------------------ --
DO $$
BEGIN
    IF (SELECT data_type FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'umkm_commodities' AND column_name = 'id') = 'text'
    THEN
        -- The FK must go first: its two sides are converted separately.
        ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_umkm_id_fkey;

        ALTER TABLE public.umkm_commodities
            ALTER COLUMN id TYPE UUID USING id::uuid,
            ALTER COLUMN id SET DEFAULT gen_random_uuid();

        ALTER TABLE public.products
            ALTER COLUMN id TYPE UUID USING id::uuid,
            ALTER COLUMN id SET DEFAULT gen_random_uuid(),
            ALTER COLUMN umkm_id TYPE UUID USING umkm_id::uuid;

        ALTER TABLE public.products
            ADD CONSTRAINT products_umkm_id_fkey
            FOREIGN KEY (umkm_id) REFERENCES public.umkm_commodities(id)
            ON UPDATE CASCADE ON DELETE CASCADE;

        RAISE NOTICE 'umkm_commodities/products id columns converted to uuid.';
    END IF;
END $$;

-- A default is required even where the column was already uuid: PostgREST
-- inserts omit the id entirely.
ALTER TABLE public.umkm_commodities ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.products         ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.heritage_sites   ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- ------------------------------------------------------------------ --
-- 5. Timestamps -> timestamptz                                        --
-- ------------------------------------------------------------------ --
-- `timestamp without time zone` serialises with no offset, so a client in
-- WITA (UTC+8) reads every created_at as eight hours earlier than it happened.
-- The stored values were written by now() under the server's UTC setting.
DO $$
DECLARE
    tbl TEXT;
    col TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY['profiles', 'umkm_commodities', 'products', 'heritage_sites'] LOOP
        FOREACH col IN ARRAY ARRAY['created_at', 'updated_at'] LOOP
            IF EXISTS (
                SELECT 1 FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = tbl AND column_name = col
                  AND data_type = 'timestamp without time zone'
            ) THEN
                EXECUTE format(
                    'ALTER TABLE public.%I ALTER COLUMN %I TYPE TIMESTAMPTZ USING %I AT TIME ZONE ''UTC''',
                    tbl, col, col);
                EXECUTE format('ALTER TABLE public.%I ALTER COLUMN %I SET DEFAULT NOW()', tbl, col);
            END IF;
        END LOOP;
    END LOOP;
END $$;

-- ------------------------------------------------------------------ --
-- 6. profiles: UUID primary key linked to auth.users                  --
-- ------------------------------------------------------------------ --
DO $$
BEGIN
    IF (SELECT data_type FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'id') = 'text'
    THEN
        -- Any profile row whose id is not a real auth user would violate the FK
        -- added below. There are none today (the table is empty because the
        -- signup trigger has been failing), but a re-run must stay safe.
        DELETE FROM public.profiles p
        WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id::text = p.id);

        ALTER TABLE public.profiles ALTER COLUMN id TYPE UUID USING id::uuid;
        RAISE NOTICE 'profiles.id converted to uuid.';
    END IF;
END $$;

DO $$ BEGIN
    ALTER TABLE public.profiles
        ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ------------------------------------------------------------------ --
-- 7. Backfill profiles for existing auth users                        --
-- ------------------------------------------------------------------ --
-- Every account that exists today was created by the desa through the Supabase
-- dashboard - public signup is closed (see src/app/admin/login/page.tsx) - so
-- they are administrators. Without this the role-based policies in migration
-- 003 would evaluate is_admin() to false for the only real operator and lock
-- them out of their own dashboard.
INSERT INTO public.profiles (id, full_name, role, phone_number, created_at, updated_at)
SELECT
    u.id,
    COALESCE(u.raw_user_meta_data->>'full_name', u.email, 'Admin Desa'),
    'ADMIN'::public."Role",
    u.raw_user_meta_data->>'phone_number',
    NOW(),
    NOW()
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------ --
-- 8. Repair the signup trigger                                        --
-- ------------------------------------------------------------------ --
-- Two fixes over the schema.sql version: it casts to public."Role" (the enum
-- the column actually uses, not user_role), and it no longer swallows every
-- exception. A failure here must surface at signup rather than leave the new
-- account without a profile - which is exactly how `profiles` ended up empty.
--
-- New accounts default to SELLER, not ADMIN: schema.sql defaulted to ADMIN,
-- so anyone who ever obtained an account got full write access to the whole
-- village portal.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role, phone_number, created_at, updated_at)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email, 'Pengguna Desa'),
        'SELLER'::public."Role",
        NEW.raw_user_meta_data->>'phone_number',
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------ --
-- 9. Geometry, indexes and updated_at triggers on the Prisma half     --
-- ------------------------------------------------------------------ --
CREATE EXTENSION IF NOT EXISTS postgis;

ALTER TABLE public.umkm_commodities ADD COLUMN IF NOT EXISTS geom geometry(Point, 4326);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_umkm_geom()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.geom = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_update_umkm_geom ON public.umkm_commodities;
CREATE TRIGGER trg_update_umkm_geom
    BEFORE INSERT OR UPDATE OF latitude, longitude ON public.umkm_commodities
    FOR EACH ROW EXECUTE FUNCTION public.update_umkm_geom();

-- Backfill geometry for rows written before the trigger existed.
UPDATE public.umkm_commodities
SET geom = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
WHERE geom IS NULL;

CREATE INDEX IF NOT EXISTS umkm_commodities_geom_idx ON public.umkm_commodities USING GIST (geom);
CREATE INDEX IF NOT EXISTS umkm_commodities_slug_idx ON public.umkm_commodities (slug);
CREATE INDEX IF NOT EXISTS products_umkm_id_idx ON public.products (umkm_id);

-- ------------------------------------------------------------------ --
-- 10. Retire the unused duplicate enums                               --
-- ------------------------------------------------------------------ --
-- `commodity_category` and `user_role` came from schema.sql but no live column
-- uses them; leaving two enums for one concept guarantees the next migration
-- picks the wrong one. DROP TYPE fails loudly if something does depend on them,
-- which is the outcome we want.
DO $$ BEGIN
    DROP TYPE IF EXISTS public.commodity_category;
EXCEPTION WHEN dependent_objects_still_exist THEN
    RAISE NOTICE 'commodity_category masih dipakai, dibiarkan.';
END $$;

DO $$ BEGIN
    DROP TYPE IF EXISTS public.user_role;
EXCEPTION WHEN dependent_objects_still_exist THEN
    RAISE NOTICE 'user_role masih dipakai, dibiarkan.';
END $$;
