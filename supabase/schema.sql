-- ==============================================================================
-- GUMI PENGADANGAN BARAT - COMPLETE SUPABASE & POSTGIS DATABASE INITIALIZATION
-- ==============================================================================
-- Target Engine: PostgreSQL 15+ with PostGIS Extension on Supabase Free Tier

-- 1. Enable PostGIS & UUID Extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Enums
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('ADMIN', 'SELLER', 'VILLAGER');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TYPE commodity_category ADD VALUE IF NOT EXISTS 'HERITAGE';
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Profiles Table (Linked to Supabase Auth auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role user_role DEFAULT 'ADMIN'::user_role NOT NULL,
    phone_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.profiles ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE public.profiles ALTER COLUMN updated_at SET DEFAULT NOW();

-- 4. UMKM Commodities Table with PostGIS Geometry & Unique Slug
CREATE TABLE IF NOT EXISTS public.umkm_commodities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::text,
    name TEXT NOT NULL,
    category commodity_category DEFAULT 'AGRICULTURE'::commodity_category NOT NULL,
    owner_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    description TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.umkm_commodities ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE public.umkm_commodities ADD COLUMN IF NOT EXISTS geom geometry(Point, 4326);
ALTER TABLE public.umkm_commodities ADD COLUMN IF NOT EXISTS google_maps_url TEXT;
ALTER TABLE public.umkm_commodities ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE public.umkm_commodities ALTER COLUMN updated_at SET DEFAULT NOW();

CREATE INDEX IF NOT EXISTS umkm_commodities_slug_idx ON public.umkm_commodities (slug);
CREATE INDEX IF NOT EXISTS umkm_commodities_geom_idx ON public.umkm_commodities USING GIST (geom);
CREATE INDEX IF NOT EXISTS umkm_commodities_category_idx ON public.umkm_commodities (category);

-- Trigger to Automatically Sync Lat/Long -> PostGIS Point Geometry (SRID 4326)
CREATE OR REPLACE FUNCTION update_umkm_geom()
RETURNS TRIGGER AS $$
BEGIN
    NEW.geom = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_umkm_geom ON public.umkm_commodities;
CREATE TRIGGER trg_update_umkm_geom
    BEFORE INSERT OR UPDATE OF latitude, longitude ON public.umkm_commodities
    FOR EACH ROW
    EXECUTE FUNCTION update_umkm_geom();

-- 5. Heritage Sites Table (Wisata Sejarah & Religi)
CREATE TABLE IF NOT EXISTS public.heritage_sites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    subcategory TEXT NOT NULL,
    order_in_trail INT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    address TEXT NOT NULL,
    short_desc TEXT NOT NULL,
    full_narrative TEXT NOT NULL,
    google_maps_url TEXT NOT NULL,
    image_url TEXT,
    gallery_images TEXT[] DEFAULT '{}'::text[] NOT NULL,
    video_url TEXT,
    geom geometry(Point, 4326),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS heritage_sites_slug_idx ON public.heritage_sites (slug);
CREATE INDEX IF NOT EXISTS heritage_sites_geom_idx ON public.heritage_sites USING GIST (geom);
CREATE INDEX IF NOT EXISTS heritage_sites_trail_idx ON public.heritage_sites (order_in_trail);

CREATE OR REPLACE FUNCTION update_heritage_geom()
RETURNS TRIGGER AS $$
BEGIN
    NEW.geom = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_heritage_geom ON public.heritage_sites;
CREATE TRIGGER trg_update_heritage_geom
    BEFORE INSERT OR UPDATE OF latitude, longitude ON public.heritage_sites
    FOR EACH ROW
    EXECUTE FUNCTION update_heritage_geom();

-- 6. Products Table (E-Katalog)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    umkm_id UUID NOT NULL REFERENCES public.umkm_commodities(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    image_url TEXT,
    description TEXT,
    category commodity_category DEFAULT 'AGRICULTURE'::commodity_category,
    is_available BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.products ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE public.products ALTER COLUMN updated_at SET DEFAULT NOW();

CREATE INDEX IF NOT EXISTS products_umkm_id_idx ON public.products(umkm_id);
CREATE INDEX IF NOT EXISTS products_category_idx ON public.products(category);

-- 7. Triggers for Automatic Updated_At Timestamps
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_umkm_updated_at ON public.umkm_commodities;
CREATE TRIGGER trg_umkm_updated_at BEFORE UPDATE ON public.umkm_commodities FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_heritage_updated_at ON public.heritage_sites;
CREATE TRIGGER trg_heritage_updated_at BEFORE UPDATE ON public.heritage_sites FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 8. Supabase Auth Automatic Profile Creation (Fail-Safe & Search-Path Safe)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    BEGIN
        INSERT INTO public.profiles (id, full_name, role, phone_number, created_at, updated_at)
        VALUES (
            NEW.id,
            COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email, 'Admin Desa'),
            'ADMIN'::public.user_role,
            NEW.raw_user_meta_data->>'phone_number',
            NOW(),
            NOW()
        )
        ON CONFLICT (id) DO NOTHING;
    EXCEPTION WHEN OTHERS THEN
        NULL;
    END;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- 9. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.umkm_commodities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.heritage_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Public commodities are viewable by everyone" ON public.umkm_commodities;
DROP POLICY IF EXISTS "Public heritage sites are viewable by everyone" ON public.heritage_sites;
DROP POLICY IF EXISTS "Public products are viewable by everyone" ON public.products;

CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public commodities are viewable by everyone" ON public.umkm_commodities FOR SELECT USING (true);
CREATE POLICY "Public heritage sites are viewable by everyone" ON public.heritage_sites FOR SELECT USING (true);
CREATE POLICY "Public products are viewable by everyone" ON public.products FOR SELECT USING (true);

-- Authenticated Admin Write Access
CREATE POLICY "Admins can write commodities" ON public.umkm_commodities FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can write heritage sites" ON public.heritage_sites FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can write products" ON public.products FOR ALL USING (auth.role() = 'authenticated');
