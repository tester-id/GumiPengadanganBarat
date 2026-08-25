-- ==============================================================================
-- GUMI PENGADANGAN BARAT - FAIL-SAFE SUPABASE DDL & SEED DATA SCRIPT
-- ==============================================================================
-- Run this script in Supabase SQL Editor to add missing columns and populate data.

-- 1. Ensure PostGIS & Extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Ensure Categories Enum Includes HERITAGE
DO $$ BEGIN
    ALTER TYPE commodity_category ADD VALUE IF NOT EXISTS 'HERITAGE';
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Add 'slug' column to umkm_commodities if it does not exist yet
ALTER TABLE public.umkm_commodities ADD COLUMN IF NOT EXISTS slug TEXT;

-- Generate default slugs for any existing rows that have NULL slug
UPDATE public.umkm_commodities 
SET slug = LOWER(REPLACE(name, ' ', '-')) 
WHERE slug IS NULL;

-- Add UNIQUE constraint on slug if not already present
DO $$ BEGIN
    ALTER TABLE public.umkm_commodities ADD CONSTRAINT umkm_commodities_slug_key UNIQUE (slug);
EXCEPTION
    WHEN duplicate_object THEN null;
    WHEN others THEN null;
END $$;

-- 4. Create heritage_sites table if it does not exist yet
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
    video_url TEXT,
    geom geometry(Point, 4326),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. Populate / Upsert UMKM Commodities (umkm_commodities)
INSERT INTO public.umkm_commodities (id, slug, name, category, owner_name, phone_number, latitude, longitude, description, address)
VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    'tani-makmur-pengadangan',
    'Tani Makmur Pengadangan',
    'AGRICULTURE',
    'H. Amaq Sutrisno',
    '6281234567890',
    -8.6277,
    116.4258,
    'Kelompok tani penghasil beras organik premium, jagung manis, dan sayuran segar langsung dari sawah Pengadangan Barat dengan sistem pengairan mata air alami Gunung Rinjani.',
    'Dusun Barat, Desa Pengadangan Barat, Anjani, Lombok Timur'
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'tenun-ikat-sasak-tradisional',
    'Tenun Ikat Sasak Tradisional',
    'CRAFTS',
    'Ibu Inaq Maryam',
    '6281987654321',
    -8.6290,
    116.4280,
    'Kerajinan tenun ikat songket khas Sasak buatan tangan asli menggunakan benang katun dan pewarna alam herbal tradisional yang diwariskan secara turun temurun.',
    'Dusun Lauk, Desa Pengadangan Barat, Anjani, Lombok Timur'
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'dapur-kopi-kuliner-sasak',
    'Dapur Kopi & Kuliner Sasak',
    'CULINARY',
    'Papuq Ridwan',
    '6285234567891',
    -8.6255,
    116.4230,
    'Olahan Kopi Robusta lereng Rinjani Selatan dan masakan khas Sasak seperti Ares, Beberuk Terong, Plecing Kangkung segar, dan Ayam Taliwang bumbu rempah pilihan.',
    'Dusun Utara, Desa Pengadangan Barat, Anjani, Lombok Timur'
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    'ternak-kambing-etawa-barokah',
    'Ternak Kambing Etawa Barokah',
    'LIVESTOCK',
    'Bapak Ruslan',
    '6287765432109',
    -8.6310,
    116.4245,
    'Peternakan kambing etawa bibit unggul, kambing kurban, serta penyedia susu kambing etawa murni harian tanpa pengawet yang diperah higienis setiap pagi.',
    'Dusun Daya, Desa Pengadangan Barat, Anjani, Lombok Timur'
  ),
  (
    '55555555-5555-5555-5555-555555555555',
    'bengkel-las-komunitas-jaya',
    'Bengkel & Las Komunitas Jaya',
    'SERVICES',
    'Mas Agus',
    '6289654321987',
    -8.6240,
    116.4270,
    'Jasa perbaikan mesin alat pertanian (traktor, mesin perontok padi), pembuatan pagar, kanopi, perkakas besi khas desa, dan pengelasan profesional.',
    'Dusun Timur, Desa Pengadangan Barat, Anjani, Lombok Timur'
  )
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  owner_name = EXCLUDED.owner_name,
  phone_number = EXCLUDED.phone_number,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  description = EXCLUDED.description,
  address = EXCLUDED.address;

-- 6. Populate / Upsert E-Katalog Products (products)
INSERT INTO public.products (id, umkm_id, product_name, price, image_url, description, category, is_available)
VALUES
  (
    'a1111111-1111-1111-1111-111111111111',
    '11111111-1111-1111-1111-111111111111',
    'Beras Organik Pandan Wangi 5kg',
    75000.00,
    NULL,
    'Beras putih pulen hasil panen sawah alami Pengadangan Barat tanpa pestisida kimia.',
    'AGRICULTURE',
    TRUE
  ),
  (
    'a2222222-2222-2222-2222-222222222222',
    '22222222-2222-2222-2222-222222222222',
    'Kain Tenun Subahnale Original',
    450000.00,
    NULL,
    'Kain songket tradisional Sasak dengan motif legendaris Subahnale full tenun benang benang pilihan.',
    'CRAFTS',
    TRUE
  ),
  (
    'a3333333-3333-3333-3333-333333333333',
    '33333333-3333-3333-3333-333333333333',
    'Kopi Robusta Pengadangan 250g',
    35000.00,
    NULL,
    'Biji kopi pilihan yang dipetik merah dari kebun kopi desa, sangrai medium dark aroma kuat.',
    'CULINARY',
    TRUE
  ),
  (
    'a4444444-4444-4444-4444-444444444444',
    '44444444-4444-4444-4444-444444444444',
    'Susu Kambing Etawa Segar 1L',
    30000.00,
    NULL,
    'Susu kambing murni tanpa campuran air/pengawet. Bagus untuk kesehatan paru-paru dan imunitas.',
    'LIVESTOCK',
    TRUE
  ),
  (
    'a5555555-5555-5555-5555-555555555555',
    '11111111-1111-1111-1111-111111111111',
    'Jagung Manis Super (Per 1kg)',
    12000.00,
    NULL,
    'Jagung manis dipetik pagi hari, manis alami cocok untuk direbus atau olahan bakwan.',
    'AGRICULTURE',
    TRUE
  ),
  (
    'a6666666-6666-6666-6666-666666666666',
    '33333333-3333-3333-3333-333333333333',
    'Sambal Beberuk Terong Sasak (Jar 200g)',
    25000.00,
    NULL,
    'Sambal khas Sasak terasi mentah segar dipadu terong bulat dan kacang panjang.',
    'CULINARY',
    TRUE
  )
ON CONFLICT (id) DO UPDATE SET
  umkm_id = EXCLUDED.umkm_id,
  product_name = EXCLUDED.product_name,
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_available = EXCLUDED.is_available;

-- 7. Populate / Upsert Wisata Sejarah & Religi (heritage_sites)
INSERT INTO public.heritage_sites (id, slug, name, subcategory, order_in_trail, latitude, longitude, address, short_desc, full_narrative, google_maps_url, image_url, video_url)
VALUES
  (
    'b1111111-1111-1111-1111-111111111111',
    'kerembong-batu-gong',
    'Situs Kerembong & Batu Gong (Batu Alhamdulillah)',
    'Hutan Sakral, Batu Keramat & Masjid Kuno',
    1,
    -8.6235,
    116.4290,
    'Kawasan Hutan Sakral Kerembong, Dusun Timur, Desa Pengadangan Barat',
    'Hutan sakral bertuliskan inskripsi Alhamdulillah, batu berpukulan gema ginting gong, dan Masjid Kuno yang dipercaya berusia lebih tua dari Bayan.',
    'Situs Kerembong merupakan kawasan hutan sakral yang sarat akan nilai spiritualitas dan sejarah kuno masyarakat Sasak di Pengadangan Barat. Menurut tuturan riset para sesepuh dan pemangku adat desa, kawasan Hutan Kerembong erat kaitannya dengan filosofi Kepiting—melambangkan perlindungan cangkang keteguhan imaniah dan pertahanan spiritual warga.

Di dalam kawasan ini terdapat cagar batu purbakala bertuliskan inskripsi bahasa Arab kuno (الحمد / Alhamdulillah) yang menjadi bukti penanda masuknya rasa syukur dan ajaran tauhid awal di wilayah Lombok Timur bagian tengah.

Salah satu daya tarik magis geospasial di tempat ini adalah "Batu Gong" (Baru Gong). Apabila permukaan batu keramat ini dipukul dengan kayu atau telapak tangan, suaranya akan bergema nyaring dan terdengar hingga jarak jauh menyerupai dentuman gema gong perunggu.

Dalam tradisi ritual lokal, Situs Kerembong menjadi titik awal perhentian pertama (tempat bernazar/makbul doa) bagi peziarah sebelum melanjutkan rute napak tilas ziarah spiritual ke Situs Makam Sangopati dan Makam Sandubaya. Selain itu, di area ini berdiri Masjid Kuno Kerembong yang menurut tutur lisan sesepuh desa berusia lebih tua ketimbang bangunan Masjid Kuno Bayan di Lombok Utara.',
    'https://maps.app.goo.gl/hBxCPNzLzPRMEgfJA',
    NULL,
    NULL
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'makam-sandubaya',
    'Situs Makam Sandubaya (Sembah Ulun)',
    'Makam Pertama & Tempat Bersemedi (Abad ke-11)',
    2,
    -8.6295,
    116.4215,
    'Kompleks Makam Keramat Sandubaya, Dusun Lauk, Desa Pengadangan Barat',
    'Makam peristirahatan pembawa ajaran Islam pertama abad ke-11 dan tempat bersemedi bersejarah para senopati ulama.',
    'Situs Makam Sandubaya adalah tempat suci peristirahatan terakhir sosok yang dipercaya oleh tokoh adat sebagai penerima ajaran Islam generasi paling awal di Pulau Lombok, diperkirakan membentang sejak abad ke-11 Masehi.

Kawasan ini pada masa lampau merupakan tempat bersemedi dan bertafakur para ustadz dan senopati untuk mendekatkan diri kepada Sang Pencipta. Berdasarkan salah satu tutur tradisi lisan, sosok yang dimakamkan di sini merupakan salah satu Senopati penganut ajaran Sembah Ulun (Sembalun) pascalintas persengketaan dengan pemangku adat kawasan dataran tinggi.

Ziarah di Makam Sandubaya memiliki makna simbolis filosofis mendalam mengenai daur perjalanan manusia dari Kelahiran menuju Kematian (Kelahiran -> Kematian). Atmosfer keheningan dan keasrian pepohonan tua di kompleks makam ini menjadikannya pusat wisata religi bertafakur yang sangat dihormati warga desa.',
    'https://maps.app.goo.gl/LM2tm9xQqYw7js3RA',
    NULL,
    NULL
  ),
  (
    'b3333333-3333-3333-3333-333333333333',
    'makam-songopati',
    'Situs Makam Songopati (Sangu Mati)',
    'Makam Keramat 1 Keluarga & Bukti Sejarah Desa Induk',
    3,
    -8.6315,
    116.4260,
    'Area Pemakaman Keramat Songopati, Dusun Barat, Desa Pengadangan Barat',
    'Makam keramat keluarga (Sangu Mati) pembawa bukti otentik bahwa Pengadangan Barat berdiri lebih awal dari Pengadangan Induk.',
    'Makam Songopati menyimpan fakta kebudayaan yang unik di mana dalam kompleks makam umum terdapat 2 makam keramat khusus (Sistem 1 Makam = 1 Keluarga). Situs ini menjadi saksi bisu perkembangan sistem kepercayaan lokal bertahap, mulai dari masa kepercayaan Lakar Tunggal, berkembang ke fase Samarkaton -> Tuaq Nunggal, hingga puncaknya meyakini ajaran Tauhid Syahadatain.

Secara etimologi sejarah lokal, kata "Songopati" berasal dari frasa Sasak/Jawa Kuno "Sangu Mati" atau "Sengu Meninggal", yang memiliki makna filosofis: Bekal Amal Kebajikan Utama yang Dibawa Seseorang Saat Meninggal Dunia.

Keberadaan Situs Makam Songopati ini sekaligus menguatkan temuan sejarah lisan sesepuh desa bahwa wilayah Pengadangan Barat memiliki umur sejarah pemukiman yang lebih tua (berdiri lebih dulu) ketimbang Desa Pengadangan Induk.',
    'https://maps.app.goo.gl/7y9BtEcBJMA95McMA',
    NULL,
    NULL
  ),
  (
    'b4444444-4444-4444-4444-444444444444',
    'bibi-cilinaya',
    'Situs Bibi Cilinaya & Pohon Bile Kembar',
    'Pohon Kembar Sakral & Sastra Klasik Datu Daha Datu Keling',
    4,
    -8.6260,
    116.4310,
    'Kawasan Pohon Kembar Cilinaya, Dusun Daya, Desa Pengadangan Barat',
    'Situs pohon bile kembar sakral penyimpan latar naskah sastra klasik Sasak Datu Daha, Datu Keling, dan Raden Panji.',
    'Situs Bibi Cilinaya ditandai dengan keberadaan Pohon Bile Kembar yang tumbuh unik berdampingan secara alami sejak ratusan tahun lalu. Tempat ini merupakan situs budaya yang memadu aspek alam spiritual dan sastra klasik Sasak.

Masyarakat setempat mengaitkan situs ini dengan tuturan naskah kuno lakon sastra Cilinaya, Datu Daha, Datu Keling, serta Raden Panji. Pohon Bile Kembar dianggap melambangkan kesetiaan dan keseimbangan hubungan alam dengan manusia.

Bagi pengunjung dan peneliti budaya, Situs Bibi Cilinaya menawarkan daya tarik keasrian alam pedesaan sekaligus lorong waktu menuju kisah kesusastraan Sasak masa silam.',
    'https://maps.app.goo.gl/s5EstN1xayb2cs3u9',
    NULL,
    NULL
  ),
  (
    'b5555555-5555-5555-5555-555555555555',
    'wisata-air-mencerit',
    'Wisata Mata Air Mencerit',
    'Mata Air Alami Sakral & Wisata Tirta Penyucian',
    5,
    -8.6210,
    116.4240,
    'Kawasan Mata Air Mencerit, Dusun Utara, Desa Pengadangan Barat',
    'Destinasi wisata tirta mata air alami yang jernih dan suci sebagai penutup rute perjalanan ziarah sejarah religi.',
    'Wisata Air Mencerit merupakan destinasi pemandian dan mata air alami yang memancar segar di kawasan utara Desa Pengadangan Barat. Airnya jernih mengalir langsung dari kantung resapan air pegunungan Rinjani Selatan.

Dalam rute perjalanan napak tilas sejarah religi, Wisata Air Mencerit menjadi titik perhentian terakhir (Titik ke-5) yang melambangkan pembersihan dan penyucian diri lahir batin usai melakukan ziarah ke situs-situs bersejarah sebelumnya.

Kini tempat ini dikembangkan menjadi destinasi wisata berbasis lingkungan dan sejarah, menawarkan kolam pemandian alami yang asri bagi wisatawan keluarga dan para peziarah.',
    'https://maps.app.goo.gl/vSxcE2NC1xUPxNak8',
    NULL,
    NULL
  )
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  subcategory = EXCLUDED.subcategory,
  order_in_trail = EXCLUDED.order_in_trail,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  address = EXCLUDED.address,
  short_desc = EXCLUDED.short_desc,
  full_narrative = EXCLUDED.full_narrative,
  google_maps_url = EXCLUDED.google_maps_url,
  image_url = EXCLUDED.image_url,
  video_url = EXCLUDED.video_url;

-- ==============================================================================
-- PUBLISH THE SEEDED ROWS
-- ==============================================================================
-- `status` defaults to DRAFT (migration 002), and a DRAFT row is invisible to
-- anonymous visitors by RLS. The seed data is demonstration content the desa
-- wants live, so it is published explicitly here rather than relying on the
-- column default - which would leave a freshly seeded site looking empty.
--
-- Guarded on information_schema so this file still runs on a database where
-- migration 002 has not been applied yet.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'umkm_commodities' AND column_name = 'status'
    ) THEN
        UPDATE public.umkm_commodities SET status = 'PUBLISHED'
        WHERE id IN (
            '11111111-1111-1111-1111-111111111111',
            '22222222-2222-2222-2222-222222222222',
            '33333333-3333-3333-3333-333333333333',
            '44444444-4444-4444-4444-444444444444',
            '55555555-5555-5555-5555-555555555555'
        );

        UPDATE public.products SET status = 'PUBLISHED' WHERE price > 0;
        UPDATE public.heritage_sites SET status = 'PUBLISHED'
        WHERE length(btrim(full_narrative)) >= 80 AND length(btrim(short_desc)) >= 20;
    END IF;
END $$;

-- Phone numbers must satisfy the umkm_phone_is_e164_id CHECK from migration 002
-- (628xxxxxxxxx). Normalises anything seeded or typed in local 08xx form.
UPDATE public.umkm_commodities
SET phone_number = '62' || substring(regexp_replace(phone_number, '\D', '', 'g') from 2)
WHERE regexp_replace(phone_number, '\D', '', 'g') LIKE '08%';
