---
name: gumi-pengadangan-barat-architecture
description: Single-VPS architecture (Next.js + Laravel + Supabase self-hosted on Hostinger KVM 2) for the Gumi Pengadangan Barat GIS portal. Covers API contract, Leaflet/PostGIS rules, Framer Motion parallax, Sanctum admin auth, upload rules, and UMKM status lifecycle.
---

# Gumi Pengadangan Barat - Skill & Architectural Guidelines (v2.0)

Skill ini mendefinisikan standar teknis, pola UX, dan batasan arsitektur untuk **Gumi Pengadangan Barat**, portal GIS dan e-katalog desa di Lombok Timur, NTB. Aturan umum ada di `AGENTS.md`. File ini berisi detail implementasinya.

---

## 1. Stack Summary

- **Frontend:** Next.js 14 App Router (TypeScript), Tailwind CSS, Framer Motion v11, react-leaflet, react-player.
- **Backend:** Laravel 11 (PHP 8.3), REST API versi `/api/v1`, Laravel Sanctum untuk sesi admin.
- **Database:** PostgreSQL 15 + PostGIS 3.3 dari Supabase self-hosted (Coolify).
- **Storage:** Supabase Storage self-hosted, bucket `umkm-products` (publik, read-only untuk browser).
- **Hosting:** satu VPS Hostinger KVM 2. Next.js dan Laravel berjalan sebagai container Coolify di belakang Nginx.

Next.js tidak pernah mengakses database. Setiap data berasal dari Laravel.

---

## 2. Laravel API Contract

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/api/v1/umkm` | Publik | Daftar UMKM PUBLISHED, filter `category`, `dusun` |
| GET | `/api/v1/umkm/{slug}` | Publik | Detail UMKM PUBLISHED, 404 jika DRAFT/ARCHIVED |
| GET | `/api/v1/geo/dusun` | Publik | GeoJSON batas dusun (choropleth) |
| GET | `/api/v1/geo/production` | Publik | GeoJSON titik lahan dengan total panen per dusun |
| GET | `/api/v1/production/trends` | Publik | Volume panen tahunan, filter `commodity`, `group` |
| GET | `/api/v1/histories/{slug}` | Publik | Detail situs sejarah dan narasi |
| GET | `/api/v1/trails` | Publik | GeoJSON LineString rute wisata berurutan |
| POST | `/api/v1/auth/login` | Publik, throttle | Login Sanctum (cookie SPA) |
| POST | `/api/v1/auth/logout` | Admin | Akhiri sesi |
| GET | `/api/v1/auth/user` | Admin | Cek sesi untuk middleware Next.js |
| `apiResource` | `/api/v1/admin/umkm`, `/admin/products`, `/admin/histories`, `/admin/trails`, `/admin/harvests` | Admin | CRUD dengan policy |
| POST | `/api/v1/admin/uploads` | Admin | Unggah gambar, validasi dan konversi WebP di server |

Semua respons JSON memakai API Resource dengan bentuk konsisten: `{ "data": ..., "meta": ... }`.

### Contoh pengambilan data di Next.js (Server Component)

```typescript
// lib/api.ts
const API = process.env.API_INTERNAL_URL!; // contoh: http://laravel:8000

export async function getPublishedUmkm(category?: string) {
  const url = new URL('/api/v1/umkm', API);
  if (category) url.searchParams.set('category', category);
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Gagal memuat UMKM: ${res.status}`);
  return (await res.json()).data;
}
```

---

## 3. Leaflet & Map Rules

Pusat peta default: **Pengadangan Barat (`Latitude: -8.6277, Longitude: 116.4258`, Zoom: 14)**.

Komponen peta wajib dimuat secara dinamis:

```typescript
import dynamic from 'next/dynamic';

const GisMap = dynamic(() => import('@/components/map/GisMap'), {
  ssr: false,
  loading: () => <div className="h-[480px] animate-pulse rounded-2xl bg-slate-900/80" />,
});
```

| Kategori | Label | Hex | Marker |
|---|---|---|---|
| `AGRICULTURE` | Pertanian & Perkebunan | `#10b981` | 🟢 |
| `CRAFTS` | Kerajinan & Tenun | `#3b82f6` | 🔵 |
| `CULINARY` | Kuliner & Olahan | `#f59e0b` | 🟡 |
| `SERVICES` | Jasa & Bengkel | `#8b5cf6` | 🟣 |
| `LIVESTOCK` | Peternakan | `#ef4444` | 🔴 |

Aturan tambahan:
- **Choropleth dusun:** warna berdasarkan total panen per dusun. Hijau tua untuk produksi tinggi (>10 ton), hijau muda untuk produksi rendah (<2 ton).
- **Cluster:** Leaflet.markercluster aktif di atas 50 titik.
- **Rute wisata:** Polyline dari GeoJSON LineString, setiap titik perhentian bernomor urut kronologis.
- **Atribusi:** tampilkan "© OpenStreetMap contributors" di setiap peta.
- **Koordinat:** nilai di luar bounding box desa ditolak Laravel (Lat -8.6500 s.d. -8.6000, Long 116.4000 s.d. 116.4500).

---

## 4. Framer Motion Parallax Performance Rules

Target 60 FPS, sesuai standar web modern:

1. **Hardware acceleration:** animasikan hanya `transform` dan `opacity`. Hindari `height`, `top`, dan `margin`.
2. **Scroll-driven parallax:**
   ```typescript
   import { useScroll, useTransform, useSpring, motion } from 'framer-motion';

   const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
   const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
   const yDepth = useTransform(smoothProgress, [0, 1], ["0%", "50%"]);
   ```
3. **Reveal saat masuk viewport:** `whileInView={{ opacity: 1, y: 0 }}` dengan `viewport={{ once: true, margin: "-100px" }}`.
4. **Mikro-interaksi tombol:** `type: "spring", stiffness: 400, damping: 25`, dengan `whileHover={{ scale: 1.03 }}` dan `whileTap={{ scale: 0.97 }}`.
5. **Video:** react-player memuat embed YouTube. Berkas video tidak pernah diunggah ke VPS.

---

## 5. Database & Status Lifecycle

### Status UMKM / Objek

| Status | Syarat | Perilaku | Akses |
|---|---|---|---|
| DRAFT | Nama minimal 3 karakter; koordinat di dalam bounding box; kategori dari enum resmi | Tersimpan, tidak tampil di peta atau katalog publik. Anonim mendapat 404. | Policy: hanya admin atau pemilik |
| PUBLISHED | Semua syarat DRAFT; WhatsApp valid (minimal 9 digit, diawali `08` atau `62`); minimal 1 gambar di `umkm-products`; deskripsi terisi | Tampil di peta, katalog, sitemap, dan tombol WhatsApp | Baca publik lewat API |
| ARCHIVED | Usaha tutup sementara, musim panen habis, atau objek direnovasi | Tidak tampil di peta publik. Data panen historis tetap ada untuk laporan desa. | Hanya admin yang bisa mengembalikan ke PUBLISHED |

Validasi status dilakukan di Laravel (Form Request dan policy). RLS PostgreSQL menjadi lapisan tambahan.

### Relasi
- `umkm_products.umkm_id` → `umkms.id`, `ON DELETE CASCADE`.
- Tabel panen mengacu ke `umkms.id` dan `dusuns.id` dengan `ON DELETE RESTRICT` agar riwayat tidak hilang.

---

## 6. Upload & Media Rules

- **Klien:** kompres ke WebP sebelum unggah dan tolak berkas di atas 2 MB dengan pesan yang jelas.
- **Server (Laravel):** validasi MIME (jpeg, png, webp) dan ukuran, lalu konversi ke WebP dan simpan ke bucket.
- **Path penyimpanan:** `products/{umkmId}/{timestamp}_{slug}.webp`.
- **Penyajian:** URL publik dari `storage.<domain>`. Browser tidak pernah menerima service key.
- **Kuota:** pantau ukuran bucket. Hapus berkas yatim (orphan) dari UMKM yang dihapus permanen lewat perintah terjadwal.

---

## 7. Admin Authentication (Sanctum)

- Login menggunakan cookie SPA Sanctum pada domain yang sama. Tidak ada token di `localStorage`.
- Middleware Next.js untuk `/admin/*`:
  ```typescript
  // middleware.ts
  export async function middleware(req: NextRequest) {
    if (!req.nextUrl.pathname.startsWith('/admin')) return NextResponse.next();
    const res = await fetch(`${process.env.API_INTERNAL_URL}/api/v1/auth/user`, {
      headers: { cookie: req.headers.get('cookie') ?? '' },
      cache: 'no-store',
    });
    if (!res.ok) return NextResponse.redirect(new URL('/login', req.url));
    return NextResponse.next();
  }
  ```
- Middleware hanya menjadi pintu depan. Keamanan sebenarnya ada di `auth:sanctum` dan policy Laravel.

---

## 8. Data Sanitation

- Setiap UMKM dan produk wajib memvalidasi field non-null. Jika gambar tidak ada, tampilkan grafis default bertema desa, bukan tautan rusak.
- Semua render data di UI harus menangani kondisi kosong dengan pesan yang jelas.

---

## 9. UI/UX Design Token Specifications

- **Latar:** Deep Slate glassmorphism (`bg-slate-950`, `bg-slate-900/80 backdrop-blur-xl border border-slate-800`).
- **Primer:** Emerald (`#059669`, `text-emerald-400`, `bg-emerald-500`).
- **Aksen:** Warm Amber (`#f59e0b`, `text-amber-400`, `bg-amber-500`).
- **Tipografi:** Inter atau Outfit, `tracking-tight` untuk judul, `leading-relaxed` untuk isi.
- **Tombol WhatsApp:** tampilkan nomor penjual dan teks pesan terisi otomatis dengan nama produk, di-encode dengan `encodeURIComponent`.

---

## 10. Checklist Sebelum Merge

- [ ] Tidak ada query database di Next.js.
- [ ] Tidak ada service key atau secret di kode klien atau `NEXT_PUBLIC_*`.
- [ ] Komponen Leaflet memakai `dynamic` dengan `ssr: false`.
- [ ] Endpoint admin memakai `auth:sanctum` dan policy.
- [ ] Unggahan divalidasi di server.
- [ ] Penghapusan UMKM memakai ARCHIVED, bukan hapus permanen.
- [ ] Penggunaan RAM baru sudah diukur dan dicatat.
