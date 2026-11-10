# ROADMAP.md - Pelacakan Perubahan & Rencana Pengembangan Iteratif

**Proyek:** Gumi Pengadangan Barat (Portal GIS Geospasial, E-Katalog Komoditas & Wisata Sejarah Desa)  
**Lokasi:** Desa Pengadangan Barat, Kec. Pringgabaya, Kab. Lombok Timur, NTB  
**Versi Arsitektur:** v2.0 (Single-VPS Monorepo: Next.js 14 + Laravel 11 + Supabase Self-Hosted di Hostinger KVM 2)  
**Terakhir Diperbarui:** November 2026  

---

## 1. Status Milestone Proyek

```mermaid
flowchart LR
    M0["Milestone 0: Prototype v1.0<br>(Next.js + Server Actions)"] -->|Migrasi Arsitektur| M1["Milestone 1: Monorepo v2.0<br>(Next.js + Laravel 11 + PostGIS)"]
    M1 -->|Iterasi Saat Ini| M2["Milestone 2: Data Seeding &<br>GIS Interactive Polish"]
    M2 --> M3["Milestone 3: Docker &<br>Staging Verification"]
    M3 --> M4["Milestone 4: VPS Provisioning &<br>Coolify Deployment"]
    M4 --> M5["Milestone 5: Handover Desa &<br>SOP Pemeliharaan"]

    style M0 fill:#334155,stroke:#64748b,color:#fff
    style M1 fill:#059669,stroke:#10b981,color:#fff
    style M2 fill:#d97706,stroke:#f59e0b,color:#fff
    style M3 fill:#1e293b,stroke:#475569,color:#fff
    style M4 fill:#1e293b,stroke:#475569,color:#fff
    style M5 fill:#1e293b,stroke:#475569,color:#fff
```

| Milestone | Deskripsi | Status | Tanggal / Target |
|---|---|---|---|
| **Milestone 0** | Prototipe zero-cost (Next.js 14, Supabase JS, Leaflet prototype) | Selesai | Oktober 2026 |
| **Milestone 1** | Migrasi Arsitektur v2.0 (Monorepo, Laravel 11 Sanctum & PostGIS, Next.js Decoupled) | Selesai | November 2026 |
| **Milestone 2** | Seeding Data Riil Desa, Polish Interaktif GIS Map, & Admin UX | **Sedang Berjalan (Current Focus)** | Sprint 1 |
| **Milestone 3** | Docker Compose Stack, Optimasi Budget RAM 8 GB, & Pre-flight Staging | Menunggu | Sprint 2 |
| **Milestone 4** | Hardening VPS Ubuntu 24.04, Coolify Setup, Domain & SSL Let's Encrypt | Menunggu | Sprint 3 |
| **Milestone 5** | Pelatihan Admin Desa (Pemdes), UAT Pemangku Adat, & Backup Otomatis | Menunggu | Sprint 4 |

---

## 2. Riwayat Perubahan (Changelog Terkini)

### [v2.0.0] - November 2026 - Migrasi Monorepo Single-VPS (Commit: `2dbacaa`)
- **Struktur Repositori:** Mengadopsi struktur monorepo dengan folder `frontend/` (Next.js 14) dan `backend/` (Laravel 11).
- **Backend API & GIS Gatekeeper:**
  - Inisialisasi Laravel 11 dengan PHP 8.3-FPM dan routing API versi `/api/v1`.
  - Migrasi skema database PostgreSQL 15 + PostGIS 3.3 (`dusun`, `umkm_commodities`, `products`, `heritage_sites`, `production_records`).
  - Spatial index GIST, spatial trigger otomatis untuk field `geom`, dan PostGIS RPC function `dusun_production_geojson()`.
  - Autentikasi sesi SPA admin menggunakan **Laravel Sanctum** dengan rate limiting (5 percobaan/menit).
  - Validasi ketat Form Request: Bounding box desa (`-8.6500` s.d. `-8.6000`, `116.4000` s.d. `116.4500`), format WhatsApp `628...`, dan validasi transisi status `DRAFT` -> `PUBLISHED` -> `ARCHIVED`.
  - Endpoint unggahan gambar dengan konversi server-side ke format WebP (maksimal 2 MB).
  - Pengujian otomatis PHPUnit Feature Test (`GumiApiTest`) dengan 6 skenario dan 51 assertions berhasil 100%.
- **Frontend Decoupling:**
  - Menghapus ketergantungan Prisma, Supabase JS client/server auth, dan Server Actions yang menyentuh database secara langsung.
  - Mengarahkan seluruh pemanggilan data ke Laravel `/api/v1` via Next.js ISR (`revalidate: 300`).
  - Implementasi komunikasi server-side Docker melalui environment variable `API_INTERNAL_URL`.
  - Route middleware Next.js (`frontend/src/middleware.ts`) memvalidasi sesi admin langsung ke `GET /api/v1/auth/user`.
  - Client helper admin terpadu (`frontend/src/lib/admin-client.ts`) untuk sesi login dan operasi CRUD modal.
  - Next.js standalone build berhasil 100% (10/10 rute terkompilasi).
- **Dokumentasi & Standar:**
  - Sinkronisasi `AGENTS.md`, `ARCHITECTURE.md`, `RINCIAN.md`, `SKILL.md`, serta RAB KVM 2.

---

## 3. Tahapan Pengembangan Iteratif (Iterative Phases)

### 📌 FASE 2: Data Seeding, Peta Geospasial Riil, & Polish UI/UX (Fokus Saat Ini)
Tujuan: Mengisi sistem dengan data spasial dan komoditas autentik Desa Pengadangan Barat serta menyempurnakan interaksi antarmuka pengguna di perangkat seluler.

- [ ] **2.1. Seeding Data Geospasial Riil Pengadangan Barat**
  - [ ] Poligon batas dusun riil (MultiPolygon GeoJSON untuk dusun-dusun di Desa Pengadangan Barat: Dasan Baru, Gubuk Timuq, Gubuk Bagek, dll).
  - [ ] Titik koordinat lahan pertanian utama (kopi robusta, cengkeh, vanili, kakao, tembakau) yang presisi di dalam bounding box desa.
  - [ ] LineString rute napak tilas wisata sejarah religi yang menghubungkan titik-titik petilasan/makam bersejarah secara kronologis.
  - [ ] Database Seeder Laravel lengkap (`DusunSeeder`, `UmkmCommoditySeeder`, `HeritageSiteSeeder`, `ProductionRecordSeeder`).
- [ ] **2.2. Penyempurnaan Visualisasi GIS & Mobile Map UX**
  - [ ] Layer Choropleth interaktif pada Leaflet: pewarnaan poligon dusun berbasis agregasi PostGIS (gradasi hijau tua >10 ton hingga hijau muda <2 ton) dengan legend dan hover tooltip informatif.
  - [ ] Tuning Leaflet Marker Cluster dengan pin SVG custom berdasar kategori warna resmi (`#10b981`, `#3b82f6`, `#f59e0b`, `#8b5cf6`, `#ef4444`).
  - [ ] Implementasi `MapGestureGuard`: deteksi sentuhan mobile untuk mencegah jebakan scroll satu jari (mengharuskan gestur dua jari untuk interaksi peta).
- [ ] **2.3. Halaman Parallax Sejarah & Plakat QR Fisik**
  - [ ] Uji responsivitas Parallax One-Pager pada koneksi seluler 3G/4G (optimasi bundle WebP dan lazy-load embed YouTube).
  - [ ] Fitur cetak plakat QR Code akrilik (`QrPlaqueDialog`) dengan layout siap cetak (high-contrast, logo desa, nomor perhentian rute).
- [ ] **2.4. Fitur Interaktif Admin Panel**
  - [ ] *Coordinate Picker* interaktif pada modal admin: admin desa dapat mengklik titik pada peta mini Leaflet untuk mengisi latitude/longitude secara otomatis.
  - [ ] Notifikasi umpan balik (Toast notification) dan penanda field error dari respons validasi FormRequest Laravel.
  - [ ] Fitur tombol toggle cepat status publikasi (`DRAFT` <-> `PUBLISHED` <-> `ARCHIVED`).

---

### 📌 FASE 3: Kontainerisasi, Docker Compose, & Validasi Anggaran RAM
Tujuan: Menyiapkan resep kontainerisasi produksi yang hemat daya dan memverifikasi batas memori 8 GB RAM Hostinger KVM 2.

- [ ] **3.1. Pembuatan Multi-stage Dockerfile**
  - [ ] Dockerfile `frontend/`: mode `standalone` Node.js 20 Alpine, optimasi memori `NODE_OPTIONS=--max-old-space-size=512`.
  - [ ] Dockerfile `backend/`: PHP 8.3-FPM Alpine + Nginx internal, optimasi `pm = dynamic`, `pm.max_children = 5`, `memory_limit = 256M`.
- [ ] **3.2. Integrasi Docker Compose Lokal & Staging**
  - [ ] `docker-compose.yml` mencakup service: `frontend`, `backend`, `supabase-db` (Postgres 15 + PostGIS), `supabase-storage`, dan `reverse-proxy` (Nginx).
  - [ ] Konfigurasi path routing Nginx: `/` -> Next.js, `/api/*` -> Laravel, `/storage/*` -> Supabase Storage.
- [ ] **3.3. Profiling Pemakaian RAM (`docker stats`)**
  - [ ] Uji beban lokal untuk memverifikasi pemakaian total RAM di bawah target perencanaan 4,5 GB (maksimal toleransi 6,5 GB).
  - [ ] Skrip inisialisasi Linux Swap 4 GB (`vm.swappiness = 10`) untuk pengamanan lonjakan beban.

---

### 📌 FASE 4: Deployment Server VPS Hostinger KVM 2 & Konfigurasi Coolify
Tujuan: Meluncurkan sistem ke server produksi Hostinger KVM 2 dengan standar keamanan tinggi dan nol biaya berulang pihak ketiga.

- [ ] **4.1. Hardening Sistem Operasi Ubuntu 24.04 LTS**
  - [ ] Konfigurasi login SSH hanya menggunakan SSH Key (menonaktifkan autentikasi password dan root login).
  - [ ] Konfigurasi firewall UFW: hanya membuka port 22 (SSH), 80 (HTTP), dan 443 (HTTPS).
  - [ ] Instalasi dan aktivasi `fail2ban` serta `unattended-upgrades` untuk pembaruan keamanan otomatis.
- [ ] **4.2. Instalasi & Konfigurasi Coolify**
  - [ ] Setup Coolify di VPS dengan batas memori ketat per kontainer.
  - [ ] Konfigurasi stack Supabase self-hosted via template Coolify (PostgreSQL, Storage, Kong). Menonaktifkan container Supabase Auth (GoTrue) untuk efisiensi RAM.
  - [ ] Konfigurasi port internal database (5432) dan dashboard hanya dapat diakses melalui SSH Tunnel.
- [ ] **4.3. Domain, DNS, & Let's Encrypt SSL**
  - [ ] Konfigurasi DNS A record domain utama ke IP VPS Hostinger.
  - [ ] Konfigurasi subdomain `storage.<domain>` untuk bucket publik Supabase Storage.
  - [ ] Otomasi sertifikat SSL Let's Encrypt via Nginx / Coolify.
- [ ] **4.4. Migrasi & Verifikasi Produksi**
  - [ ] Eksekusi migrasi skema dan seeder produksi melalui perintah Artisan di container Laravel.
  - [ ] Uji coba login admin Sanctum dan pengunggahan berkas WebP di domain produksi.

---

### 📌 FASE 5: Operasional Desa, Backup Otomatis, & Pemeliharaan Jangka Panjang
Tujuan: Menjamin keberlanjutan sistem di tangan pengurus desa Pengadangan Barat dan kesiapan mitigasi bencana data.

- [ ] **5.1. Otomasi Cadangan Data (Backup Strategy)**
  - [ ] Skrip cron harian untuk dump database PostgreSQL (`pg_dump`) dan sinkronisasi berkas media.
  - [ ] Pengiriman cadangan terenkripsi ke penyimpanan off-site (di luar VPS).
  - [ ] Simulasi uji pemulihan data (disaster recovery test) satu kali sebulan.
- [ ] **5.2. Pemantauan & Health Check**
  - [ ] Endpoint `/api/v1/health` di Laravel untuk monitoring status database, storage, dan disk space.
  - [ ] Peringatan dini jika penggunaan RAM melebihi 80% selama lebih dari 24 jam.
- [ ] **5.3. Pelatihan & Serah Terima (Handover)**
  - [ ] Penyusunan Buku Panduan Admin Desa ringkas (Bahasa Indonesia) untuk input komoditas, pembaruan panen, dan penambahan produk UMKM.
  - [ ] Validasi narasi situs sejarah dan izin publikasi bersama pemangku adat dan Pemerintah Desa Pengadangan Barat.
- [ ] **5.4. Monitoring Siklus Sewa & RAB**
  - [ ] Kalender pengingat perpanjangan sewa VPS sebelum masa promo 6 bulan berakhir (evaluasi biaya normal Rp232.900/bln).

---

## 4. Langkah Segera Berikutnya (Immediate Next Steps)

Untuk melanjutkan iterasi secara terarah, langkah teknis prioritas yang siap dieksekusi adalah:

1. **Membuat Seeder Komoditas & Batas Wilayah Pengadangan Barat (`Fase 2.1`)**:
   - Menulis seeder Laravel di `backend/database/seeders/` yang menyajikan data dusun riil (Dasan Baru, Gubuk Timuq, dsb), komoditas kopi/cengkeh dengan titik koordinat valid di bounding box desa, serta situs sejarah napak tilas.
2. **Penyempurnaan Komponen Peta Leaflet (`Fase 2.2`)**:
   - Mengintegrasikan styling marker cluster dan custom pin warna SVG sesuai kategori komoditas.
   - Menambahkan gesture guard agar pengguna mobile nyaman membaca halaman tanpa terjebak scroll peta.
3. **Penyusunan Resep Docker Compose Multi-Container (`Fase 3.2`)**:
   - Menyediakan `docker-compose.yml` agar tim pengembang dapat menjalankan seluruh stack (Next.js, Laravel, PostgreSQL/PostGIS) dengan satu perintah `docker compose up`.
