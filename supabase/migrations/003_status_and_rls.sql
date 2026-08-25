-- ==============================================================================
-- 003 - PUBLICATION STATUS, OWNERSHIP, PRODUCTION HISTORY & HARDENED RLS
-- ==============================================================================
-- Run AFTER 002_normalize_legacy_schema.sql, which converts the legacy TEXT id
-- columns to UUID and links profiles to auth.users. Idempotent: safe to re-run.
--
-- Fixes three concrete problems in 001:
--   1. Every row was world-readable the instant it was inserted - there was no
--      draft state, so a half-typed UMKM appeared on the public map immediately.
--   2. `USING (auth.role() = 'authenticated')` let ANY signed-up user edit or
--      delete ANY row, including other sellers' listings and heritage records.
--   3. There was nowhere to store the yearly harvest volumes and dusun
--      boundaries that ARCHITECTURE.md sections A and B are built on.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS postgis;

-- ------------------------------------------------------------------ --
-- 1. Publication status enum                                          --
-- ------------------------------------------------------------------ --
DO $$ BEGIN
    CREATE TYPE publication_status AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

ALTER TABLE public.umkm_commodities
    ADD COLUMN IF NOT EXISTS status publication_status NOT NULL DEFAULT 'DRAFT';
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS status publication_status NOT NULL DEFAULT 'DRAFT';
ALTER TABLE public.heritage_sites
    ADD COLUMN IF NOT EXISTS status publication_status NOT NULL DEFAULT 'DRAFT';

-- Rows that predate this migration were already live on the public site;
-- demoting them all to DRAFT would blank the portal, so adopt them as PUBLISHED.
UPDATE public.umkm_commodities SET status = 'PUBLISHED' WHERE status = 'DRAFT';
UPDATE public.products         SET status = 'PUBLISHED' WHERE status = 'DRAFT';
UPDATE public.heritage_sites   SET status = 'PUBLISHED' WHERE status = 'DRAFT';

-- Partial indexes: the public site only ever scans PUBLISHED rows.
CREATE INDEX IF NOT EXISTS umkm_commodities_published_idx
    ON public.umkm_commodities (created_at DESC) WHERE status = 'PUBLISHED';
CREATE INDEX IF NOT EXISTS products_published_idx
    ON public.products (created_at DESC) WHERE status = 'PUBLISHED';
CREATE INDEX IF NOT EXISTS heritage_sites_published_idx
    ON public.heritage_sites (order_in_trail) WHERE status = 'PUBLISHED';

-- ------------------------------------------------------------------ --
-- 2. Row ownership                                                    --
-- ------------------------------------------------------------------ --
ALTER TABLE public.umkm_commodities
    ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS umkm_commodities_owner_idx ON public.umkm_commodities (owner_id);

-- ------------------------------------------------------------------ --
-- 3. Data-integrity constraints                                       --
-- ------------------------------------------------------------------ --
-- Mirrors LOMBOK_TIMUR_BBOX in src/lib/validation.ts. Application validation
-- can be bypassed (PostgREST is reachable directly with the anon key); a CHECK
-- constraint cannot.
DO $$ BEGIN
    ALTER TABLE public.umkm_commodities ADD CONSTRAINT umkm_within_lombok_timur
        CHECK (latitude BETWEEN -8.95 AND -8.15 AND longitude BETWEEN 116.15 AND 116.9);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.heritage_sites ADD CONSTRAINT heritage_within_lombok_timur
        CHECK (latitude BETWEEN -8.95 AND -8.15 AND longitude BETWEEN 116.15 AND 116.9);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- WhatsApp deep links are built as https://wa.me/<digits>; anything else is a
-- dead "Pesan via WA" button, which is the only checkout path this project has.
--
-- Existing rows are normalised first. Adding a CHECK constraint that any stored
-- row violates aborts the whole migration, so local 08xx / +62 spellings are
-- rewritten to E.164 before the constraint goes on. This mirrors
-- normalizeIndonesianPhone() in src/lib/validation.ts.
UPDATE public.umkm_commodities
SET phone_number = CASE
    WHEN regexp_replace(phone_number, '\D', '', 'g') LIKE '620%'
        THEN '62' || substring(regexp_replace(phone_number, '\D', '', 'g') from 4)
    WHEN regexp_replace(phone_number, '\D', '', 'g') LIKE '0%'
        THEN '62' || substring(regexp_replace(phone_number, '\D', '', 'g') from 2)
    WHEN regexp_replace(phone_number, '\D', '', 'g') LIKE '8%'
        THEN '62' || regexp_replace(phone_number, '\D', '', 'g')
    ELSE regexp_replace(phone_number, '\D', '', 'g')
END
WHERE phone_number !~ '^628[0-9]{7,12}$';

-- Anything still malformed is genuinely bad data, not a formatting variant.
-- Fail with the offending rows named rather than with a bare constraint error.
DO $$
DECLARE
    offenders TEXT;
BEGIN
    SELECT string_agg(format('%s (%s)', name, phone_number), ', ')
    INTO offenders
    FROM public.umkm_commodities
    WHERE phone_number !~ '^628[0-9]{7,12}$';

    IF offenders IS NOT NULL THEN
        RAISE EXCEPTION
            'Nomor WhatsApp tidak valid pada baris berikut, perbaiki lalu jalankan ulang migrasi: %',
            offenders;
    END IF;
END $$;

DO $$ BEGIN
    ALTER TABLE public.umkm_commodities ADD CONSTRAINT umkm_phone_is_e164_id
        CHECK (phone_number ~ '^628[0-9]{7,12}$');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.umkm_commodities ADD CONSTRAINT umkm_slug_shape
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.heritage_sites ADD CONSTRAINT heritage_slug_shape
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.heritage_sites ADD CONSTRAINT heritage_trail_order_range
        CHECK (order_in_trail BETWEEN 1 AND 99);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- The publication gate, mirrored from parseCommodityInput / parseProductInput /
-- parseHeritageInput so a row can never be promoted to PUBLISHED with content
-- the public pages cannot render.
DO $$ BEGIN
    ALTER TABLE public.umkm_commodities ADD CONSTRAINT umkm_publishable
        CHECK (status <> 'PUBLISHED' OR (address IS NOT NULL AND length(btrim(address)) >= 5));
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.products ADD CONSTRAINT product_publishable
        CHECK (status <> 'PUBLISHED' OR price > 0);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.heritage_sites ADD CONSTRAINT heritage_publishable
        CHECK (status <> 'PUBLISHED' OR (length(btrim(full_narrative)) >= 80 AND length(btrim(short_desc)) >= 20));
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ------------------------------------------------------------------ --
-- 3b. UMKM rich-profile columns                                       --
-- ------------------------------------------------------------------ --
-- The /umkm/[slug] page renders a gallery, a documentary video and social
-- links. Until now those fields existed only in src/lib/dummy-data.ts, so the
-- detail page showed hard-coded Unsplash photos and a placeholder YouTube link
-- next to a real business name. These are the columns behind them.
ALTER TABLE public.umkm_commodities
    ADD COLUMN IF NOT EXISTS gallery_images  TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS video_url       TEXT,
    ADD COLUMN IF NOT EXISTS social_links    JSONB  NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS established_year INT,
    ADD COLUMN IF NOT EXISTS operating_hours TEXT;

DO $$ BEGIN
    ALTER TABLE public.umkm_commodities ADD CONSTRAINT umkm_established_year_range
        CHECK (established_year IS NULL OR established_year BETWEEN 1900 AND 2100);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- Caps the array so a single row cannot balloon the map payload for everyone.
DO $$ BEGIN
    ALTER TABLE public.umkm_commodities ADD CONSTRAINT umkm_gallery_size
        CHECK (array_length(gallery_images, 1) IS NULL OR array_length(gallery_images, 1) <= 12);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ------------------------------------------------------------------ --
-- 4. Dusun boundaries (ARCHITECTURE.md A - Choropleth)                --
-- ------------------------------------------------------------------ --
CREATE TABLE IF NOT EXISTS public.dusun (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug        TEXT UNIQUE NOT NULL,
    name        TEXT NOT NULL,
    boundary    geometry(MultiPolygon, 4326) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS dusun_boundary_idx ON public.dusun USING GIST (boundary);

DROP TRIGGER IF EXISTS trg_dusun_updated_at ON public.dusun;
CREATE TRIGGER trg_dusun_updated_at BEFORE UPDATE ON public.dusun
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------ --
-- 5. Yearly production records (ARCHITECTURE.md B - Tren Produksi)    --
-- ------------------------------------------------------------------ --
CREATE TABLE IF NOT EXISTS public.production_records (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dusun_id       UUID REFERENCES public.dusun(id) ON DELETE CASCADE,
    commodity_name TEXT NOT NULL,
    farmer_group   TEXT NOT NULL DEFAULT '-',
    year           INT NOT NULL CHECK (year BETWEEN 1990 AND 2100),
    volume_tonnes  NUMERIC(12, 3) NOT NULL CHECK (volume_tonnes >= 0),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- One authoritative figure per commodity, per group, per dusun, per year.
    -- farmer_group is NOT NULL so this UNIQUE actually bites (NULLs never
    -- conflict in Postgres, which would have allowed unlimited duplicates).
    CONSTRAINT production_records_unique_fact
        UNIQUE (dusun_id, commodity_name, farmer_group, year)
);

CREATE INDEX IF NOT EXISTS production_records_year_idx ON public.production_records (year);
CREATE INDEX IF NOT EXISTS production_records_commodity_idx ON public.production_records (commodity_name);
CREATE INDEX IF NOT EXISTS production_records_dusun_idx ON public.production_records (dusun_id);

DROP TRIGGER IF EXISTS trg_production_updated_at ON public.production_records;
CREATE TRIGGER trg_production_updated_at BEFORE UPDATE ON public.production_records
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------ --
-- 6. Choropleth feed                                                  --
-- ------------------------------------------------------------------ --
-- One row per dusun with its aggregated tonnage. Aggregating in PostgreSQL
-- rather than in the browser is what keeps a low-end phone responsive: the
-- client receives a handful of polygons and a number each, not every record.
CREATE OR REPLACE FUNCTION public.dusun_production_geojson(
    target_year INT DEFAULT NULL,
    target_commodity TEXT DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    slug TEXT,
    name TEXT,
    total_tonnes NUMERIC,
    record_count BIGINT,
    geojson JSON
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
    SELECT
        d.id,
        d.slug,
        d.name,
        COALESCE(SUM(p.volume_tonnes), 0)::NUMERIC AS total_tonnes,
        COUNT(p.id)                                AS record_count,
        -- 5 decimals (~1 m) is plenty for a village boundary and roughly halves
        -- the payload versus full double precision.
        ST_AsGeoJSON(d.boundary, 5)::JSON          AS geojson
    FROM public.dusun d
    LEFT JOIN public.production_records p
        ON p.dusun_id = d.id
       AND (target_year IS NULL OR p.year = target_year)
       AND (target_commodity IS NULL OR p.commodity_name = target_commodity)
    GROUP BY d.id, d.slug, d.name, d.boundary
    ORDER BY d.name;
$$;

-- ------------------------------------------------------------------ --
-- 7. Role helpers                                                     --
-- ------------------------------------------------------------------ --
-- SECURITY DEFINER so the policies below can read `profiles` without needing a
-- self-referential SELECT policy (which would recurse and error at query time).
-- Returns TEXT rather than the enum on purpose: the live role column is typed
-- with Prisma's "Role" enum while schema.sql declared user_role, and hard-coding
-- either name here is how a migration ends up depending on which of the two
-- halves of the database it happens to meet.
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role::text FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE(public.current_user_role() = 'ADMIN', FALSE);
$$;

-- ------------------------------------------------------------------ --
-- 8. RLS - replaces the blanket policies from 001                     --
-- ------------------------------------------------------------------ --
ALTER TABLE public.profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.umkm_commodities   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.heritage_sites     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dusun              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_records ENABLE ROW LEVEL SECURITY;

-- Drop every existing policy on these tables, by enumeration rather than by
-- name. The live database carries policies that were never in this repo, and a
-- leftover permissive policy is additive: it would silently re-open exactly what
-- the policies below are written to close.
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN ('profiles', 'umkm_commodities', 'products', 'heritage_sites',
                            'dusun', 'production_records')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;
END $$;

-- Profiles: a seller's personal phone number is not public data.
CREATE POLICY profiles_select_self ON public.profiles
    FOR SELECT USING (id = auth.uid() OR public.is_admin());
CREATE POLICY profiles_update_self ON public.profiles
    FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- UMKM: anonymous visitors see PUBLISHED rows only; an owner sees their own
-- drafts; an ADMIN sees everything.
CREATE POLICY umkm_select_published ON public.umkm_commodities
    FOR SELECT USING (
        status = 'PUBLISHED'
        OR (auth.uid() IS NOT NULL AND owner_id = auth.uid())
        OR public.is_admin()
    );
CREATE POLICY umkm_insert_owner ON public.umkm_commodities
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND (owner_id = auth.uid() OR public.is_admin())
    );
CREATE POLICY umkm_update_owner ON public.umkm_commodities
    FOR UPDATE USING (owner_id = auth.uid() OR public.is_admin())
    WITH CHECK (owner_id = auth.uid() OR public.is_admin());
CREATE POLICY umkm_delete_admin ON public.umkm_commodities
    FOR DELETE USING (owner_id = auth.uid() OR public.is_admin());

-- Products inherit their parent UMKM's visibility: a PUBLISHED product hanging
-- off a DRAFT shop would render a catalogue card linking to a 404.
CREATE POLICY products_select_published ON public.products
    FOR SELECT USING (
        (
            status = 'PUBLISHED'
            AND EXISTS (
                SELECT 1 FROM public.umkm_commodities u
                WHERE u.id = products.umkm_id AND u.status = 'PUBLISHED'
            )
        )
        OR EXISTS (
            SELECT 1 FROM public.umkm_commodities u
            WHERE u.id = products.umkm_id AND u.owner_id = auth.uid()
        )
        OR public.is_admin()
    );
CREATE POLICY products_insert_owner ON public.products
    FOR INSERT WITH CHECK (
        public.is_admin()
        OR EXISTS (
            SELECT 1 FROM public.umkm_commodities u
            WHERE u.id = products.umkm_id AND u.owner_id = auth.uid()
        )
    );
CREATE POLICY products_update_owner ON public.products
    FOR UPDATE USING (
        public.is_admin()
        OR EXISTS (SELECT 1 FROM public.umkm_commodities u WHERE u.id = products.umkm_id AND u.owner_id = auth.uid())
    ) WITH CHECK (
        public.is_admin()
        OR EXISTS (SELECT 1 FROM public.umkm_commodities u WHERE u.id = products.umkm_id AND u.owner_id = auth.uid())
    );
CREATE POLICY products_delete_owner ON public.products
    FOR DELETE USING (
        public.is_admin()
        OR EXISTS (SELECT 1 FROM public.umkm_commodities u WHERE u.id = products.umkm_id AND u.owner_id = auth.uid())
    );

-- Heritage narrative is curated by the desa's pemangku adat; sellers must not
-- be able to rewrite village history.
CREATE POLICY heritage_select_published ON public.heritage_sites
    FOR SELECT USING (status = 'PUBLISHED' OR public.is_admin());
CREATE POLICY heritage_write_admin ON public.heritage_sites
    FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Boundaries and harvest statistics are public reference data, admin-written.
CREATE POLICY dusun_select_public ON public.dusun FOR SELECT USING (true);
CREATE POLICY dusun_write_admin ON public.dusun
    FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY production_select_public ON public.production_records FOR SELECT USING (true);
CREATE POLICY production_write_admin ON public.production_records
    FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------ --
-- 9. Grants                                                           --
-- ------------------------------------------------------------------ --
GRANT EXECUTE ON FUNCTION public.dusun_production_geojson(INT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
