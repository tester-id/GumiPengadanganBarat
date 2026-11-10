# RINCIAN.md - Blueprint Teknis & Operasional Digital Mapping Desa Pengadangan Barat

**Versi:** 2.0 (single-VPS)
**Server:** Hostinger KVM 2 (2 vCPU, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth), Ubuntu 24.04 LTS

---

## 1. Keputusan Arsitektur

Seluruh komponen dijalankan di satu VPS. Pilihan ini diambil karena:

1. Beberapa proyek akan dijalankan di infrastruktur yang sama.
2. Tim pengembang dan riset tersedia secara internal, sehingga biaya jasa tidak lagi tercantum dalam anggaran.
3. Laravel dan Supabase self-hosted sudah dipilih untuk kebutuhan data dan API.

Konsekuensinya, pemeliharaan server menjadi tanggung jawab tim internal. Daftar pemeliharaan ada di bagian 7.

---

## 2. Komponen & Penempatan

| Komponen | Teknologi | Penempatan | Catatan |
|---|---|---|---|
| Sistem operasi | Ubuntu 24.04 LTS | VPS | Pembaruan keamanan otomatis |
| Orkestrasi | Docker + Coolify | VPS | Deployment, SSL, environment variable |
| Reverse proxy | Nginx | VPS | Pintu masuk tunggal, path routing |
| Frontend | Next.js 14 (standalone) | Container Coolify | Tidak mengakses database |
| Backend API | Laravel 11, PHP 8.3-FPM | Container Coolify | Satu-satunya akses ke database |
| Database & spasial | PostgreSQL 15 + PostGIS 3.3 | Supabase self-hosted (Coolify) | Data koordinat, poligon, rute, panen |
| Penyimpanan berkas | Supabase Storage | Supabase self-hosted | Bucket `umkm-products` |
| Auth admin | Laravel Sanctum | Laravel | Supabase Auth boleh dinonaktifkan |
| Peta | Leaflet.js + OpenStreetMap | Browser pengunjung | Lisensi open source, tile OSM |
| Video | YouTube embed via react-player | Browser pengunjung | Tidak ada video di VPS |

---

## 3. Alokasi RAM (Estimasi Perencanaan)

> Angka berikut adalah **estimasi perencanaan**, bukan hasil pengukuran. Verifikasi dengan `docker stats` setelah deployment pertama dan perbarui tabel ini.

| Komponen | Estimasi RAM | Batas yang Diatur |
|---|---|---|
| Ubuntu, Docker, sistem dasar | ~0,6 GB | - |
| Coolify | ~0,4 GB | Batas di Coolify |
| Supabase self-hosted (PostgreSQL, Kong, Storage, REST, Meta; Auth dan Studio opsional) | ~2,5 GB | Batas per container, `shared_buffers` PostgreSQL diatur sesuai RAM |
| Laravel (PHP-FPM, `pm.max_children = 5`) | ~0,5 GB | Batas di Coolify |
| Next.js (standalone) | ~0,5 GB | `NODE_OPTIONS=--max-old-space-size=512` |
| Nginx | ~0,05 GB | - |
| **Total perkiraan** | **~4,5 GB** | |
| Cadangan (buffer) | ~3,5 GB | Swap 4 GB sebagai pengaman |

Jika Supabase Auth dan Studio dinonaktifkan, tersedia ruang tambahan untuk proyek kedua yang ringan. Proyek berat tetap memerlukan peninjauan ulang kapasitas.

---

## 4. Fitur Spesifik

Mekanisme detail setiap fitur ada di `ARCHITECTURE.md`:

- **A.** Choropleth dan cluster map, data GeoJSON dari PostGIS.
- **B.** Tren produksi dengan Recharts atau Chart.js dan shadcn/ui.
- **C.** Rute wisata sejarah sebagai LineString.
- **D.** Halaman parallax untuk scan QR, video dari YouTube.

---

## 5. Biaya Operasional

| Item | Biaya | Keterangan |
|---|---|---|
| Sewa VPS KVM 2, promo 6 bulan | Rp151.900/bln (Rp1.011.654 per 6 bulan termasuk PPN) | Harga promo, konfirmasi saat checkout |
| Sewa VPS normal | Rp232.900/bln (Rp1.551.114 per 6 bulan termasuk PPN) | Berlaku setelah promo |
| Domain | Promo tahun pertama, lalu ±Rp220.000/tahun | Sesuai bundling Hostinger |
| Software (Coolify, Supabase, Laravel, Next.js, Leaflet, OSM) | Rp0 | Open source |
| Tim pengembang, riset, pelatihan | Ditanggung internal | Tidak tercantum dalam RAB VPS |

---

## 6. Konfigurasi Penting

- **PHP-FPM:** `pm = dynamic`, `pm.max_children = 5`, `memory_limit = 256M`.
- **PostgreSQL:** `shared_buffers` disetel sekitar 512 MB, `max_connections` tidak lebih dari 50.
- **Swap:** 4 GB, `vm.swappiness = 10`.
- **Batas container:** semua service di Coolify memiliki batas memori. Tidak ada yang tanpa batas.

---

## 7. Jadwal Pemeliharaan

| Frekuensi | Tugas |
|---|---|
| Harian | Backup otomatis PostgreSQL dan bucket ke penyimpanan terpisah; cek status container |
| Mingguan | Tinjau penggunaan RAM dan swap; cek log error Laravel dan Nginx |
| Bulanan | Patch Linux dan pembaruan image Docker; uji pemulihan backup; cek sertifikat SSL |
| Sebelum promo berakhir | Perpanjangan VPS dan domain; siapkan anggaran |
| Triwulan | Tinjau kapasitas server dan rencana upgrade |

---

## 8. Diagram Alur

```
[INVESTOR / WISATAWAN / WARGA]
          │  HTTPS
          ▼
    [Nginx · VPS KVM 2]
    │            │             │
    ▼            ▼             ▼
[Next.js]   [Laravel API]  [Supabase Storage]
    │            │
    └─ fetch ───►│
                 ▼
     [Supabase PostgreSQL + PostGIS]
```
