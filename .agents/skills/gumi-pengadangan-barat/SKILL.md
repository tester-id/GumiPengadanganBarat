---
name: gumi-pengadangan-barat-architecture
description: Behavioral, technical, single-VPS PostGIS GIS mapping, Framer Motion parallax performance, and Laravel 11 + Supabase database conventions for Gumi Pengadangan Barat.
---

# Gumi Pengadangan Barat - Skill & Architectural Guidelines (v2.0)

Skill ini mendefinisikan standar teknis, pola UX, dan batasan arsitektur untuk **Gumi Pengadangan Barat**, portal GIS geospasial dan e-katalog digital resmi Desa Pengadangan Barat, Kec. Pringgabaya, Kab. Lombok Timur, NTB.

---

## 1. Core Philosophy & Single-VPS Hosting Constraints

- **Fixed-Cost Single-VPS:** Seluruh layanan (Next.js, Laravel 11, Supabase self-hosted, Coolify) berjalan di 1 VPS Hostinger KVM 2 (2 vCPU, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth).
- **Zero API Fee Guarantee**: Dilarang menggunakan layanan berbayar pihak ketiga (Google Maps API, Mapbox, Stripe, Midtrans). Seluruh stack adalah open-source atau self-hosted.
- **Frontend Stack**: Next.js 14 App Router (TypeScript), Tailwind CSS, Framer Motion v11, react-player (YouTube embed).
- **Backend API Stack**: Laravel 11, PHP 8.3-FPM, Laravel Sanctum untuk sesi admin.
- **GIS Mapping**: Leaflet.js (`react-leaflet`, `Leaflet.markercluster`) dengan OpenStreetMap tiles (atribusi OSM wajib). Semua komponen Leaflet **WAJIB** diimpor dinamis dengan `{ ssr: false }`.
- **Database & Spatial Engine**: Supabase self-hosted (PostgreSQL 15 + PostGIS 3.3). Laravel adalah satu-satunya gerbang akses database. Koordinat disimpan sebagai `geometry(Point, 4326)`, rute sebagai `geometry(LineString, 4326)`, dan batas dusun sebagai `geometry(MultiPolygon, 4326)` dengan spatial index `USING GIST (geom)`.
- **Media Storage**: Supabase Storage self-hosted (`umkm-products` bucket). Unggahan divalidasi dan dikonversi ke WebP di sisi server oleh Laravel (maksimal 2 MB).
- **Checkout Gateway**: WhatsApp Direct Link (`https://wa.me/<nomor>?text=...`).

---

## 2. Framer Motion Parallax Performance Rules

Untuk menghasilkan efek parallax 60 FPS yang mulus dan ramah perangkat seluler:

1. **Hardware Acceleration**: Selalu animasikan properti CSS terakselerasi GPU (`transform`, `opacity`). Hindari animasi layout properties (`height`, `top`, `margin`).
2. **Scroll Driven Parallax Hooks**:
   ```typescript
   import { useScroll, useTransform, useSpring, motion } from 'framer-motion';

   const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
   const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
   const yDepth = useTransform(smoothProgress, [0, 1], ["0%", "50%"]);
   ```
3. **Viewport Entry Triggers**: Gunakan `whileInView={{ opacity: 1, y: 0 }}` dengan `viewport={{ once: true, margin: "-100px" }}` untuk section reveal halus.
4. **Spring Micro-interactions**: Gunakan `type: "spring", stiffness: 400, damping: 25` untuk feedback tombol (`whileHover={{ scale: 1.02 }}`, `whileTap={{ scale: 0.98 }}`).

---

## 3. GIS & Marker Color Conventions

Default Map Center: **Pengadangan Barat Center (`Latitude: -8.6277, Longitude: 116.4258`, Zoom: 14)**.
Batas Wilayah Valid (Bounding Box Desa): Lat `-8.6500` s.d. `-8.6000`, Long `116.4000` s.d. `116.4500`. Koordinat di luar batas ini ditolak oleh validasi Laravel.

| Kategori | Label | Kode Warna Hex | Pin Marker |
|---|---|---|---|
| `AGRICULTURE` | Pertanian & Perkebunan | `#10b981` | 🟢 Emerald Green |
| `CRAFTS` | Kerajinan & Tenun | `#3b82f6` | 🔵 Royal Blue |
| `CULINARY` | Kuliner & Olahan | `#f59e0b` | 🟡 Warm Amber |
| `SERVICES` | Jasa & Bengkel | `#8b5cf6` | 🟣 Purple |
| `LIVESTOCK` | Peternakan | `#ef4444` | 🔴 Rose Red |

---

## 4. Multi-Tenancy & Data Status Validation Rules

1. **Strict Data Sanitation**: Setiap UMKM dan Produk harus divalidasi non-null states dan fallback ke SVG grafis bertema desa jika gambar belum tersedia (tanpa placeholder generik).
2. **Access Control**: Rute admin (`/admin/*`) dilindungi oleh sesi Laravel Sanctum yang diverifikasi via middleware Next.js ke `GET /api/v1/auth/user`. Penyimpanan token/status login di `localStorage` dilarang.
3. **Multi-Tenant Ownership Isolation**: Produk e-katalog terikat ketat ke `umkm_id` induknya dengan foreign key constraint `ON DELETE CASCADE`.
4. **Lifecycle & Soft-Archive**: Status mencakup `DRAFT`, `PUBLISHED`, dan `ARCHIVED`. Penghapusan UMKM menggunakan status `ARCHIVED` agar rekam jejak produksi/panen historis desa tidak hilang.

---

## 5. UI/UX Design Token Specifications

- **Background**: Deep Slate Glassmorphism (`bg-slate-950`, `bg-slate-900/80 backdrop-blur-xl border border-slate-800`).
- **Primary Color**: Emerald Green (`#059669`, `text-emerald-400`, `bg-emerald-500`).
- **Accent Color**: Warm Amber Gold (`#f59e0b`, `text-amber-400`, `bg-amber-500`).
- **Typography**: Sans-serif (Inter / Outfit / Plus Jakarta Sans) dengan `tracking-tight` heading dan `leading-relaxed` body text.
