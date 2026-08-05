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
    CREATE TYPE commodity_category AS ENUM ('AGRICULTURE', 'CRAFTS', 'CULINARY', 'SERVICES', 'LIVESTOCK');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Profiles Table (Linked to Supabase Auth auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role user_role DEFAULT 'SELLER'::user_role NOT NULL,
    phone_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Ensure column defaults for Prisma compatibility
ALTER TABLE public.profiles ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE public.profiles ALTER COLUMN updated_at SET DEFAULT NOW();

-- 4. UMKM Commodities Table with PostGIS Geometry
CREATE TABLE IF NOT EXISTS public.umkm_commodities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- Ensure PostGIS geom column exists & defaults exist
ALTER TABLE public.umkm_commodities ADD COLUMN IF NOT EXISTS geom geometry(Point, 4326);
ALTER TABLE public.umkm_commodities ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE public.umkm_commodities ALTER COLUMN updated_at SET DEFAULT NOW();

-- Spatial GIST Index for Ultra-Fast Radius and Bounding Box GIS Queries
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

-- 5. Products Table (E-Katalog)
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

-- 6. Trigger for Automatic Updated_At Timestamping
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

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 7. Supabase Auth Automatic Profile Creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role, phone_number, created_at, updated_at)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Pengadangan Barat User'),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'SELLER'::user_role),
        NEW.raw_user_meta_data->>'phone_number',
        NOW(),
        NOW()
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- 8. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.umkm_commodities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Clean up existing policies before re-creating
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Public commodities are viewable by everyone" ON public.umkm_commodities;
DROP POLICY IF EXISTS "Public products are viewable by everyone" ON public.products;
DROP POLICY IF EXISTS "Admins/Users can insert commodities" ON public.umkm_commodities;
DROP POLICY IF EXISTS "Admins/Users can update commodities" ON public.umkm_commodities;
DROP POLICY IF EXISTS "Admins/Users can delete commodities" ON public.umkm_commodities;
DROP POLICY IF EXISTS "Admins/Users can insert products" ON public.products;
DROP POLICY IF EXISTS "Admins/Users can update products" ON public.products;
DROP POLICY IF EXISTS "Admins/Users can delete products" ON public.products;

-- Public Read Access
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public commodities are viewable by everyone" ON public.umkm_commodities FOR SELECT USING (true);
CREATE POLICY "Public products are viewable by everyone" ON public.products FOR SELECT USING (true);

-- Authenticated Users Write Access
CREATE POLICY "Admins/Users can insert commodities" ON public.umkm_commodities FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admins/Users can update commodities" ON public.umkm_commodities FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Admins/Users can delete commodities" ON public.umkm_commodities FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Admins/Users can insert products" ON public.products FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admins/Users can update products" ON public.products FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Admins/Users can delete products" ON public.products FOR DELETE USING (auth.role() = 'authenticated');

-- 9. SUPABASE STORAGE BUCKET CREATION (umkm-products)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('umkm-products', 'umkm-products', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read Storage" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Upload Storage" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Update Storage" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Delete Storage" ON storage.objects;

CREATE POLICY "Public Read Storage" ON storage.objects FOR SELECT USING (bucket_id = 'umkm-products');
CREATE POLICY "Authenticated Upload Storage" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'umkm-products' AND auth.role() = 'authenticated');
CREATE POLICY "Authenticated Update Storage" ON storage.objects FOR UPDATE USING (bucket_id = 'umkm-products' AND auth.role() = 'authenticated');
CREATE POLICY "Authenticated Delete Storage" ON storage.objects FOR DELETE USING (bucket_id = 'umkm-products' AND auth.role() = 'authenticated');

-- ==============================================================================
-- SEED DATA FOR DEMO & TESTING
-- ==============================================================================
INSERT INTO public.umkm_commodities (id, name, category, owner_name, phone_number, latitude, longitude, description, address, created_at, updated_at)
VALUES 
('11111111-1111-1111-1111-111111111111', 'Tani Makmur Pengadangan', 'AGRICULTURE', 'H. Amaq Sutrisno', '6281234567890', -8.6277, 116.4258, 'Kelompok tani penghasil beras organik premium dan jagung manis segar.', 'Dusun Barat, Desa Pengadangan Barat', NOW(), NOW()),
('22222222-2222-2222-2222-222222222222', 'Tenun Ikat Sasak Tradisional', 'CRAFTS', 'Ibu Inaq Maryam', '6281987654321', -8.6290, 116.4280, 'Kain tenun khas Sasak buatan tangan dengan pewarna alam asli.', 'Dusun Lauk, Desa Pengadangan Barat', NOW(), NOW()),
('33333333-3333-3333-3333-333333333333', 'Dapur Kopi & Kuliner Sasak', 'CULINARY', 'Papuq Ridwan', '6285234567891', -8.6255, 116.4230, 'Olahan Kopi Robusta lokal dan jajanan khas Ares & Plecing.', 'Dusun Utara, Desa Pengadangan Barat', NOW(), NOW()),
('44444444-4444-4444-4444-444444444444', 'Ternak Kambing Etawa Barokah', 'LIVESTOCK', 'Bapak Ruslan', '6287765432109', -8.6310, 116.4245, 'Peternakan kambing etawa bibit unggul & susu segar harian.', 'Dusun Daya, Desa Pengadangan Barat', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Populate PostGIS geometry points for seeded rows
UPDATE public.umkm_commodities
SET geom = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
WHERE geom IS NULL;

INSERT INTO public.products (id, umkm_id, product_name, price, image_url, description, category, is_available, created_at, updated_at)
VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Beras Organik Pandan Wangi 5kg', 75000, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80', 'Beras organik hasil panen sawah Pengadangan Barat tanpa pestisida kimia.', 'AGRICULTURE', true, NOW(), NOW()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'Kain Tenun Subahnale Original', 450000, 'https://images.unsplash.com/photo-1606744888344-493238951221?auto=format&fit=crop&w=800&q=80', 'Tenun songket tradisional khas Lombok dengan benang emas berkualitas tinggi.', 'CRAFTS', true, NOW(), NOW()),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '33333333-3333-3333-3333-333333333333', 'Kopi Robusta Pengadangan 250g', 35000, 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80', 'Biji kopi pilihan dipetik merah dari kebun lereng Rinjani Selatan.', 'CULINARY', true, NOW(), NOW()),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '44444444-4444-4444-4444-444444444444', 'Susu Kambing Etawa Segar 1 Liter', 30000, 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80', 'Susu etawa murni tanpa pengawet, kaya nutrisi dan stamina.', 'LIVESTOCK', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
