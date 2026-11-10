<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Extensions
        DB::statement('CREATE EXTENSION IF NOT EXISTS postgis;');
        DB::statement('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

        // 2. Custom Types / Enums
        DB::statement("
            DO $$ BEGIN
                CREATE TYPE user_role AS ENUM ('ADMIN', 'SELLER', 'VILLAGER');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;
        ");

        DB::statement("
            DO $$ BEGIN
                CREATE TYPE commodity_category AS ENUM ('AGRICULTURE', 'CRAFTS', 'CULINARY', 'SERVICES', 'LIVESTOCK', 'HERITAGE');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;
        ");

        DB::statement("
            DO $$ BEGIN
                CREATE TYPE publication_status AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;
        ");

        // 3. Dusun Boundaries (Choropleth)
        DB::statement("
            CREATE TABLE IF NOT EXISTS public.dusun (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                slug TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                boundary geometry(MultiPolygon, 4326) NOT NULL,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
        ");
        DB::statement("CREATE INDEX IF NOT EXISTS dusun_boundary_idx ON public.dusun USING GIST (boundary);");

        // 4. UMKM Commodities
        DB::statement("
            CREATE TABLE IF NOT EXISTS public.umkm_commodities (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                slug TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::text,
                name TEXT NOT NULL,
                category commodity_category DEFAULT 'AGRICULTURE'::commodity_category NOT NULL,
                status publication_status DEFAULT 'DRAFT'::publication_status NOT NULL,
                owner_name TEXT NOT NULL,
                phone_number TEXT NOT NULL,
                latitude DOUBLE PRECISION NOT NULL,
                longitude DOUBLE PRECISION NOT NULL,
                description TEXT,
                address TEXT,
                owner_id UUID,
                gallery_images TEXT[] NOT NULL DEFAULT '{}',
                video_url TEXT,
                social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
                established_year INT,
                operating_hours TEXT,
                google_maps_url TEXT,
                geom geometry(Point, 4326),
                created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
                updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
            );
        ");

        DB::statement("CREATE INDEX IF NOT EXISTS umkm_commodities_slug_idx ON public.umkm_commodities (slug);");
        DB::statement("CREATE INDEX IF NOT EXISTS umkm_commodities_geom_idx ON public.umkm_commodities USING GIST (geom);");
        DB::statement("CREATE INDEX IF NOT EXISTS umkm_commodities_category_idx ON public.umkm_commodities (category);");
        DB::statement("CREATE INDEX IF NOT EXISTS umkm_commodities_status_idx ON public.umkm_commodities (status);");

        // Sync Trigger Lat/Long -> geom
        DB::statement("
            CREATE OR REPLACE FUNCTION update_umkm_geom()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.geom = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;
        ");
        DB::statement("DROP TRIGGER IF EXISTS trg_update_umkm_geom ON public.umkm_commodities;");
        DB::statement("
            CREATE TRIGGER trg_update_umkm_geom
                BEFORE INSERT OR UPDATE OF latitude, longitude ON public.umkm_commodities
                FOR EACH ROW
                EXECUTE FUNCTION update_umkm_geom();
        ");

        // 5. Products (E-Katalog)
        DB::statement("
            CREATE TABLE IF NOT EXISTS public.products (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                umkm_id UUID NOT NULL REFERENCES public.umkm_commodities(id) ON DELETE CASCADE,
                product_name TEXT NOT NULL,
                price DOUBLE PRECISION NOT NULL CHECK (price >= 0),
                image_url TEXT,
                description TEXT,
                category commodity_category DEFAULT 'AGRICULTURE'::commodity_category,
                is_available BOOLEAN DEFAULT TRUE NOT NULL,
                status publication_status DEFAULT 'DRAFT'::publication_status NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
                updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
            );
        ");
        DB::statement("CREATE INDEX IF NOT EXISTS products_umkm_id_idx ON public.products(umkm_id);");
        DB::statement("CREATE INDEX IF NOT EXISTS products_category_idx ON public.products(category);");
        DB::statement("CREATE INDEX IF NOT EXISTS products_status_idx ON public.products(status);");

        // 6. Heritage Sites (Wisata & Napak Tilas Sejarah)
        DB::statement("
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
                status publication_status DEFAULT 'DRAFT'::publication_status NOT NULL,
                geom geometry(Point, 4326),
                created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
                updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
            );
        ");
        DB::statement("CREATE INDEX IF NOT EXISTS heritage_sites_slug_idx ON public.heritage_sites (slug);");
        DB::statement("CREATE INDEX IF NOT EXISTS heritage_sites_geom_idx ON public.heritage_sites USING GIST (geom);");
        DB::statement("CREATE INDEX IF NOT EXISTS heritage_sites_trail_idx ON public.heritage_sites (order_in_trail);");
        DB::statement("CREATE INDEX IF NOT EXISTS heritage_sites_status_idx ON public.heritage_sites (status);");

        DB::statement("
            CREATE OR REPLACE FUNCTION update_heritage_geom()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.geom = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;
        ");
        DB::statement("DROP TRIGGER IF EXISTS trg_update_heritage_geom ON public.heritage_sites;");
        DB::statement("
            CREATE TRIGGER trg_update_heritage_geom
                BEFORE INSERT OR UPDATE OF latitude, longitude ON public.heritage_sites
                FOR EACH ROW
                EXECUTE FUNCTION update_heritage_geom();
        ");

        // 7. Production Records (Histori & Tren Panen)
        DB::statement("
            CREATE TABLE IF NOT EXISTS public.production_records (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                dusun_id UUID REFERENCES public.dusun(id) ON DELETE CASCADE,
                commodity_name TEXT NOT NULL,
                farmer_group TEXT NOT NULL DEFAULT '-',
                year INT NOT NULL CHECK (year BETWEEN 1990 AND 2100),
                volume_tonnes NUMERIC(12, 3) NOT NULL CHECK (volume_tonnes >= 0),
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                CONSTRAINT production_records_unique_fact UNIQUE (dusun_id, commodity_name, farmer_group, year)
            );
        ");
        DB::statement("CREATE INDEX IF NOT EXISTS production_records_year_idx ON public.production_records (year);");
        DB::statement("CREATE INDEX IF NOT EXISTS production_records_commodity_idx ON public.production_records (commodity_name);");
        DB::statement("CREATE INDEX IF NOT EXISTS production_records_dusun_idx ON public.production_records (dusun_id);");

        // 8. Choropleth Aggregation Function
        DB::statement("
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
            AS $$
                SELECT
                    d.id,
                    d.slug,
                    d.name,
                    COALESCE(SUM(p.volume_tonnes), 0)::NUMERIC AS total_tonnes,
                    COUNT(p.id) AS record_count,
                    ST_AsGeoJSON(d.boundary, 5)::JSON AS geojson
                FROM public.dusun d
                LEFT JOIN public.production_records p
                    ON p.dusun_id = d.id
                   AND (target_year IS NULL OR p.year = target_year)
                   AND (target_commodity IS NULL OR p.commodity_name = target_commodity)
                GROUP BY d.id, d.slug, d.name, d.boundary
                ORDER BY d.name;
            $$;
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP FUNCTION IF EXISTS public.dusun_production_geojson;");
        DB::statement("DROP TABLE IF EXISTS public.production_records;");
        DB::statement("DROP TABLE IF EXISTS public.products;");
        DB::statement("DROP TABLE IF EXISTS public.heritage_sites;");
        DB::statement("DROP TABLE IF EXISTS public.umkm_commodities;");
        DB::statement("DROP TABLE IF EXISTS public.dusun;");
    }
};
