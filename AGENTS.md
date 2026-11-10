# AGENTS.md - Behavioral & Technical Guidelines for Gumi Pengadangan Barat

**Versi:** 2.0 (single-VPS architecture)
**Berlaku untuk:** seluruh pengembangan dan modifikasi proyek Gumi Pengadangan Barat, Desa Pengadangan Barat, Kec. Pringgabaya, Kab. Lombok Timur, NTB.

Dokumen pendukung yang harus selalu konsisten dengan file ini: `SKILL.md`, `ARCHITECTURE.md`, `RINCIAN.md`, dan RAB.

---

## 1. Core Philosophy: Fixed-Cost Single-VPS Architecture

- **Satu server:** seluruh komponen (Next.js, Laravel, Supabase self-hosted, Coolify) berjalan di satu VPS Hostinger KVM 2 (2 vCPU, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth).
- **Biaya berulang hanya VPS dan domain.** Seluruh perangkat lunak adalah open source. Tidak ada layanan berbayar lain tanpa persetujuan tertulis.
- **Ringan adalah prioritas.** Setiap layanan baru wajib melewati pemeriksaan anggaran RAM (Section 6) sebelum di-deploy.
- **Dapat dipercaya oleh warga desa.** Antarmuka harus tetap cepat dan terbaca di ponsel kelas menengah ke bawah dengan koneksi seluler.

---

## 2. Technology Stack (Wajib)

| Lapisan | Teknologi | Catatan |
|---|---|---|
| Frontend | Next.js 14 App Router, TypeScript, Tailwind CSS, Framer Motion v11 | Build mode `standalone` untuk Docker |
| Backend API | Laravel 11, PHP 8.3, Laravel Sanctum | Satu-satunya lapisan yang mengakses database |
| Database | PostgreSQL 15 + PostGIS 3.3 (Supabase self-hosted via Coolify) | Hanya diakses oleh Laravel |
| Storage | Supabase Storage self-hosted, bucket publik `umkm-products` | Diakses Laravel memakai service key |
| Infrastruktur | Ubuntu 24.04 LTS, Docker, Coolify, Nginx, Let's Encrypt, UFW | Konfigurasi dikelola via Coolify |
| GIS | Leaflet.js, react-leaflet, Leaflet.markercluster, OpenStreetMap | Tile OSM wajib mencantumkan atribusi |
| Video | react-player (embed YouTube) | Video tidak pernah disajikan dari VPS |
| Checkout | WhatsApp Direct Link (`https://wa.me/<nomor>?text=...`) | Tidak ada payment gateway |

### Aturan keras
1. **Next.js tidak pernah terhubung langsung ke PostgreSQL.** Tidak boleh menggunakan Prisma, query Supabase JS untuk data, atau Server Actions yang menyentuh database. Seluruh data diambil dari Laravel melalui `/api/v1`.
2. **Laravel adalah batas otorisasi.** Setiap endpoint admin dilindungi `auth:sanctum` dan policy. RLS PostgreSQL tetap diaktifkan sebagai lapisan pertahanan tambahan.
3. **Login admin memakai Sanctum (session SPA), bukan Supabase Auth.** Container Supabase Auth (GoTrue) boleh dinonaktifkan untuk menghemat RAM.
4. **Service key Supabase hanya ada di server.** Tidak boleh masuk ke bundle browser atau `NEXT_PUBLIC_*`.
5. **Port administrasi tidak boleh terbuka ke publik:** PostgreSQL (5432), Supabase Studio, Kong admin, dan dashboard Coolify hanya dapat diakses lewat SSH tunnel atau allowlist IP.
6. **Dilarang:** Google Maps API, Mapbox, Midtrans, Xendit, Stripe, layanan dengan tagihan per pemakaian (metered), dan layanan yang memerlukan kartu kredit untuk fitur dasar.

---

## 3. Deployment Topology

Satu domain utama dengan pembagian jalur (path routing) di Nginx:

| Jalur | Tujuan | Keterangan |
|---|---|---|
| `https://<domain>/` | Next.js (port internal 3000) | Halaman publik dan admin |
| `https://<domain>/api/*` | Laravel (PHP-FPM via Nginx) | Data GeoJSON, UMKM, histori, auth admin |
| `https://storage.<domain>/` | Supabase Storage (lewat Kong) | Hanya bucket publik, read-only |
| SSH tunnel / allowlist | Coolify dashboard, Supabase Studio | Tidak pernah publik |

- Web dan API berada pada origin yang sama, sehingga **CORS tidak diperlukan** untuk browser.
- Next.js memanggil Laravel di sisi server melalui alamat internal Docker (variabel `API_INTERNAL_URL`).

---

## 4. GIS & Mapping Rules

- **Pusat peta default:** Pengadangan Barat (`Latitude: -8.6277, Longitude: 116.4258`, Zoom: 14).
- **Batas wilayah valid (bounding box desa):** Lat -8.6500 s.d. -8.6000, Long 116.4000 s.d. 116.4500. Koordinat di luar kotak ini ditolak oleh validasi Laravel.
- **Kode warna marker:**
  - 🟢 Pertanian & Perkebunan: `#10b981`
  - 🔵 Kerajinan & Tenun: `#3b82f6`
  - 🟡 Kuliner & Olahan: `#f59e0b`
  - 🟣 Jasa & Bengkel: `#8b5cf6`
  - 🔴 Peternakan: `#ef4444`
- **Penyimpanan geometri:** `geometry(Point, 4326)` untuk titik lahan dan UMKM; `geometry(LineString, 4326)` untuk rute wisata; `geometry(MultiPolygon, 4326)` untuk batas dusun.
- **Pengambilan data peta:** Laravel mengembalikan GeoJSON. Frontend tidak menghitung ulang geometri di browser untuk data yang bisa dihitung di PostGIS.
- **Clustering:** gunakan Leaflet.markercluster bila titik lebih dari 50 pada satu tampilan.
- **SSR safety:** seluruh komponen Leaflet wajib dimuat dengan `dynamic(() => import(...), { ssr: false })`.

---

## 5. Frontend Rules

- **Data publik:** dimuat di Server Component dengan `fetch` ke Laravel dan `next: { revalidate: 300 }` (ISR). Halaman publik tidak boleh memanggil Laravel per permintaan pengguna tanpa cache.
- **Data admin:** dimuat di Client Component dengan `credentials: 'include'`.
- **Sitemap:** dihasilkan dari daftar UMKM berstatus PUBLISHED.
- **Gambar:** dikompres ke WebP di sisi klien sebelum diunggah. Maksimal 2 MB per berkas.
- **Konten sejarah dan video:** teks dikurasi dari pemangku adat; video hanya berupa embed YouTube.
- **Tidak ada gambar placeholder.** Gunakan grafis SVG bertema desa atau ilustrasi yang sesuai domain.

---

## 6. Resource Budget (RAM 8 GB)

- **Target pemakaian normal:** total di bawah 6,5 GB. Swap 4 GB dikonfigurasi sejak awal.
- **Batas memori per container** wajib diatur di Coolify. Tidak ada service tanpa batas.
- **Sebelum deploy layanan baru:** ukur dengan `docker stats` dan catat hasilnya di dokumen proyek.
- **Ambang peringatan:** RAM di atas 80% selama lebih dari 24 jam, atau swap terpakai terus-menerus. Jika terjadi, hentikan penambahan layanan dan siapkan rencana upgrade paket VPS.
- **Proyek lain di server yang sama:** tidak boleh menambahkan stack Supabase kedua, database kedua, atau service berat tanpa peninjauan ulang kapasitas.

---

## 7. Database & Laravel Conventions

- **Sumber kebenaran skema:** migrasi Laravel. Ekstensi PostGIS, kolom geometri, indeks `USING GIST`, dan trigger ditulis di migrasi memakai `DB::statement`. File `supabase/schema.sql` hanya referensi cadangan.
- **Nama tabel:** snake_case, jamak (`umkm_products`, `dusun_boundaries`).
- **Setiap tabel:** `created_at`, `updated_at`.
- **Relasi produk ke UMKM:** `ON DELETE CASCADE`.
- **Penghapusan UMKM:** gunakan status ARCHIVED, bukan hapus permanen, agar data historis panen tetap utuh.
- **Validasi:** Form Request. **Output JSON:** API Resource. Tidak ada model dikembalikan langsung ke klien.
- **Enum kategori:** AGRICULTURE, CRAFTS, CULINARY, SERVICES, LIVESTOCK.

---

## 8. Security & Auth Standards

- **Rute admin:** `/admin/*` di Next.js mengecek sesi melalui `GET /api/v1/auth/user`. Seluruh endpoint admin di Laravel memakai `auth:sanctum` dan policy.
- **Dilarang:** menyimpan token atau status login di `localStorage`. Pemeriksaan autentikasi di klien tidak pernah dianggap cukup.
- **Unggahan:** Laravel memvalidasi tipe MIME (jpeg, png, webp), ukuran maksimal 2 MB, dan mengonversi ke WebP di sisi server. Pengecekan di klien hanya untuk pengalaman pengguna.
- **Rate limiting:** endpoint publik dan login dibatasi lewat throttle Laravel.
- **Secrets:** hanya di environment variable Coolify. Tidak boleh masuk Git.
- **Hardening server:** login SSH hanya dengan kunci, UFW membuka 22, 80, dan 443 saja, fail2ban aktif, pembaruan keamanan otomatis (`unattended-upgrades`).
- **Backup:** dump PostgreSQL harian dan salinan bucket Storage disimpan di luar VPS. Uji pemulihan dilakukan sekali sebulan.

---

## 9. Operations

- **Jendela pemeliharaan bulanan:** patch Linux, pembaruan image Docker, dan pemeriksaan backup.
- **Perpanjangan VPS:** harga normal Rp232.900/bln setelah promo berakhir. Anggarannya disiapkan sebelum masa sewa habis.
- **Dokumentasi:** setiap perubahan konfigurasi server dicatat di `RINCIAN.md`.

---

## 10. UI/UX Design Aesthetics

- **Warna utama:** Emerald & Forest Green (`#059669`, `#047857`, `#064e3b`), melambangkan pertanian dan alam desa.
- **Aksen:** Warm Gold / Amber (`#d97706`, `#f59e0b`) untuk sorotan kuliner dan CTA utama.
- **Sekunder:** Teal & Deep Slate (`#0f766e`, `#0f172a`).
- **Kartu:** glassmorphism (`backdrop-blur-md`, `bg-white/80` atau `bg-slate-900/80`), sudut `rounded-2xl`, mikro-interaksi halus.
- **Tipografi:** Inter, Outfit, atau Plus Jakarta Sans.

---

## 11. Aturan Kerja untuk Agen AI

1. Jika permintaan bertentangan dengan Section 2 (aturan keras), hentikan dan jelaskan konflik sebelum mengubah kode.
2. Setiap perubahan stack wajib memperbarui seluruh dokumen pendukung (`AGENTS.md`, `SKILL.md`, `ARCHITECTURE.md`, `RINCIAN.md`, dan RAB) dalam satu tahap.
3. Jangan menambah dependensi berbayar atau layanan baru tanpa persetujuan.

---

## Changelog

- **v2.0:** Mengganti model zero-cost (Next.js di Vercel, Supabase Cloud Free, tanpa VPS) dengan arsitektur single-VPS Hostinger KVM 2 untuk seluruh komponen. Keputusan didasari kebutuhan menjalankan beberapa proyek di satu infrastruktur dan masa kerja 6 bulan. Biaya berulang kini bergantung pada VPS.
- **v1.0:** Arsitektur zero-cost awal.
