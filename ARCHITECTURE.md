# ARCHITECTURE.md - Digital Mapping Komoditas & Wisata Sejarah Desa Pengadangan Barat

**Versi:** 2.0 (single-VPS)
**Infrastruktur:** Hostinger KVM 2 (2 vCPU, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth)

---

## 0. Ringkasan Arsitektur

Seluruh sistem berjalan di satu VPS. Next.js melayani tampilan, Laravel melayani API dan logika bisnis, dan Supabase self-hosted menyediakan PostgreSQL + PostGIS serta penyimpanan berkas. Coolify mengelola deployment dan container. Nginx menjadi pintu masuk tunggal dengan pembagian jalur (path routing).

Alasan memilih satu VPS: beberapa proyek dijalankan di infrastruktur yang sama, dan tim pengembang sudah tersedia secara internal. Konsekuensinya, RAM 8 GB harus dikelola dengan disiplin (lihat `RINCIAN.md`).

---

## 1. Teknologi per Komponen

| Komponen | Teknologi | Lokasi | Fungsi |
|---|---|---|---|
| Frontend | Next.js 14 App Router, Tailwind CSS, Framer Motion | Container Coolify (Node.js, mode standalone) | Halaman publik, peta, dashboard admin |
| Backend API | Laravel 11, PHP 8.3, Sanctum | Container Coolify (PHP-FPM + Nginx internal) | API GeoJSON, UMKM, histori, auth admin, unggahan |
| Database | PostgreSQL 15 + PostGIS 3.3 | Supabase self-hosted (Coolify) | Koordinat, poligon dusun, rute, data panen |
| Storage | Supabase Storage self-hosted | Supabase self-hosted (Coolify) | Foto UMKM, galeri sejarah (WebP) |
| Infrastruktur | Ubuntu 24.04 LTS, Docker, Coolify, Nginx, Let's Encrypt, UFW | VPS | Deployment, SSL, keamanan jaringan |

---

## 2. Teknologi Penerapan Fitur Spesifik

### A. Visualisasi Spasial (Choropleth & Cluster Map)
Investor dapat melihat total produksi per dusun dan detail titik lahan tanpa membuat peramban melambat.

* **Teknologi:** Leaflet.js dengan Leaflet.markercluster dan react-leaflet. Data GeoJSON dari Laravel.
* **Cluster:** saat peta diperkecil, ratusan penanda lahan kopi dan cengkeh melebur menjadi satu lingkaran kluster yang menampilkan jumlah lahan di wilayah tersebut.
* **Choropleth:** batas dusun (MultiPolygon di PostGIS) diwarnai berdasarkan total panen. Hijau tua untuk produksi tinggi (>10 ton), hijau muda untuk produksi rendah (<2 ton).
* **Beban:** agregasi total per dusun dihitung di PostGIS (`ST_Contains` dan `SUM`), bukan di browser.

### B. Histori & Tren Produksi
Menampilkan data panen tahunan agar investor dapat memastikan validitas data sebelum kontrak kerja sama.

* **Teknologi:** Recharts atau Chart.js di dalam Next.js, komponen Line Chart dan Bar Chart dari shadcn/ui.
* **Mekanisme:** Laravel menyediakan `/api/v1/production/trends` dengan filter `commodity` dan `group` (nama kelompok tani). Next.js merender grafik garis dan batang multi-komoditas dengan filter dinamis.

### C. Peta Rute Wisata Sejarah (Historic Trail Mapping)
Menuntun wisatawan menelusuri napak tilas dari satu situs religi ke situs lain secara berurutan.

* **Teknologi:** Leaflet Polyline + PostGIS `geometry(LineString, 4326)`.
* **Mekanisme:** urutan titik disimpan sebagai LineString di PostgreSQL dan dikirim sebagai GeoJSON oleh Laravel. Setiap perhentian memiliki nomor urut kronologis yang tampil saat diklik.

### D. Halaman Informasi Interaktif (Parallax One-Pager)
Halaman yang terbuka otomatis saat wisatawan memindai QR Code di situs sejarah religi.

* **Teknologi:** Framer Motion (animasi) dan Tailwind CSS (efek parallax).
* **Narasi sejarah:** teks dikurasi langsung dari pemangku adat, dengan reveal animation saat digulir.
* **Galeri foto:** grid dengan Framer Motion Lightbox, gambar diambil dari Supabase Storage melalui `storage.<domain>`.
* **Video dokumenter:** react-player memuat embed YouTube. Video tidak disimpan atau disajikan dari VPS, sehingga beban bandwidth video di VPS nol.

---

## 3. Arsitektur Domain & Routing

Satu domain utama (contoh: `gumipengadanganbarat.my.id`, nama final mengikuti keputusan domain RAB).

| Alamat | Tujuan | Keterangan |
|---|---|---|
| `https://<domain>/` | Next.js | Portal komoditas dan peta spasial |
| `https://<domain>/histories/[slug-situs]` | Next.js | Halaman wisata dan scan QR |
| `https://<domain>/umkm/[slug-umkm]` | Next.js | Detail UMKM |
| `https://<domain>/admin` | Next.js (dilindungi sesi) | Dashboard admin desa |
| `https://<domain>/api/v1/*` | Laravel | API data, auth, unggahan |
| `https://storage.<domain>/` | Supabase Storage (lewat Kong) | Berkas publik read-only |

Web dan API berada pada origin yang sama, sehingga tidak diperlukan konfigurasi CORS untuk browser. Next.js memanggil Laravel di sisi server lewat jaringan internal Docker.

---

## 4. Alur Permintaan

```
[WARGA / INVESTOR / WISATAWAN]
          │
          ▼
   [Nginx di VPS, HTTPS]
     │                 │                      │
     ▼                 ▼                      ▼
[Next.js]        [Laravel API]        [Supabase Storage]
(halaman,         (logika, auth,       (foto, galeri,
 peta, admin)      GeoJSON)             via Kong)
     │                 │
     │  fetch internal │
     └────────────────►│
                       ▼
             [Supabase PostgreSQL + PostGIS]
             (koordinat, poligon, rute, panen)
```

Next.js tidak pernah terhubung ke PostgreSQL secara langsung.

---

## 5. Keamanan Jaringan

- **Port terbuka publik:** 22 (kunci SSH saja), 80, dan 443.
- **Port internal:** PostgreSQL 5432, Kong admin, dan Supabase Studio hanya dapat diakses melalui SSH tunnel.
- **Dashboard Coolify:** hanya melalui SSH tunnel atau allowlist IP.
- **SSL:** Let's Encrypt otomatis melalui Coolify dan Nginx.
- **Proteksi tambahan:** fail2ban, rate limit Laravel untuk endpoint publik dan login.
- **Backup:** dump PostgreSQL harian dan salinan bucket ke penyimpanan di luar VPS, dengan uji pemulihan bulanan.
