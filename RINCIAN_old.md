Berikut adalah rincian cetak biru (blueprint) arsitektur teknologi terlengkap untuk proyek Digital Mapping Komoditas & Wisata Sejarah Desa. Seluruh sistem ini dikonfigurasi secara modular agar berjalan super ringan, responsif, dan stabil di atas server ekonomis Biznet Gio NEO Lite XS 1.1 (1 Core CPU, 1 GB RAM, 60 GB SSD) dengan biaya operasional bulanan seminimal mungkin.
------------------------------
## 💻 1. Arsitektur Komponen & Stack Teknologi Utama
Untuk menghemat konsumsi RAM pada VPS NEO Lite XS 1.1, kita menggunakan pendekatan Jamstack / Decoupled Architecture. VPS tidak melakukan rendering HTML (tidak menggunakan Node.js/Next.js di VPS), melainkan hanya bertugas sebagai mesin API berbasis PHP yang sangat efisien.

| Komponen | Teknologi | Penempatan Hosting | Fungsi & Efisiensi Resource |
|---|---|---|---|
| Frontend Web | Next.js 15+ & Tailwind CSS | Vercel (Free Tier) | Rp0. Menangani seluruh rendering visual, peta interaktif, dan animasi di sisi browser pengguna (Client-Side Rendering). |
| Backend Engine | Laravel 11 (PHP 8.3) | Biznet Gio NEO Lite XS 1.1 | Rp59.000/bulan. Server always-on yang bertugas mengolah logika bisnis, autentikasi admin, dan menyediakan data API GeoJSON. |
| Database & Spatial Engine | PostgreSQL + Ekstensi PostGIS | Supabase (Free Tier) | Rp0. Menyimpan data koordinat geografis komoditas dan rute sejarah. PostGIS menangani kalkulasi spasial tingkat lanjut. |
| Media Storage | Cloud Storage Bucket | Supabase Storage (Free Tier) | Rp0. Tempat menyimpan aset foto resolusi tinggi untuk galeri sejarah, membebaskan kapasitas SSD 60GB milik VPS. |

------------------------------
## 🗺 2. Teknologi Penerapan Fitur Spesifik## A. Visualisasi Spasial (Choropleth & Cluster Map)
Fitur ini mempermudah investor melihat sebaran total produksi komoditas per dusun sekaligus detail titik lahan tanpa membuat browser melambat.

* Teknologi: Leaflet.js dikombinasikan dengan library Leaflet.markercluster dan komponen react-leaflet.
* Mekanisme Cluster Map: Saat investor memperkecil peta (zoom out), ratusan penanda (marker) lahan petani kopi/cengkeh kecil akan otomatis melebur menjadi satu lingkaran kluster interaktif yang menampilkan jumlah total lahan di wilayah tersebut.
* Mekanisme Choropleth Map: Menggunakan file GeoJSON batas dusun dari Laravel. Kelompok lahan komoditas akan diwarnai secara tematik berdasarkan gradasi kepadatan hasil panen (misal: Hijau Tua untuk produksi tinggi >10 ton, Hijau Muda untuk produksi rendah <2 ton).

## B. Histori & Tren Produksi
Menampilkan validitas data komoditas dari tahun ke tahun untuk meyakinkan investor besar sebelum melakukan pembelian atau kontrak kerja sama.

* Teknologi: Recharts atau Chart.js di dalam Next.js.
* Mekanisme: Laravel menyediakan endpoint API berisi data historis volume panen tahunan. Di frontend Next.js, data ini dirender menjadi grafik garis (Line Chart ShadcnUI) interaktif dan grafik batang (Bar Chart ShadcnUI) multi-komoditas yang mendukung filter dinamis berdasarkan jenis komoditas atau nama kelompok tani.

## C. Peta Rute Wisata Sejarah (Historic Trail Mapping)
Menuntun wisatawan menelusuri napak tilas sejarah lokal dari satu situs religi ke situs lainnya secara berurutan.

* Teknologi: Leaflet.js Polyline Drawing + PostGIS ST_LineString.
* Mekanisme: Koordinat jalur perjalanan (urutan titik koordinat A ke B ke C) disimpan di database Supabase sebagai objek spasial. Leaflet akan menggambar garis rute perjalanan wisata (historic trail) di atas peta OpenStreetMap. Setiap titik perhentian dilengkapi dengan nomor urut kronologis sejarah yang interaktif saat di-klik.

## D. Halaman Informasi Interaktif (Parallax One-Pager)
Halaman imersif yang otomatis terbuka ketika wisatawan melakukan pemindaian (scanning) QR Code fisik di area situs sejarah religi.

* Teknologi: Framer Motion (untuk animasi) + Tailwind CSS (untuk efek Parallax modern).
* Komponen Landing Page:
* Narasi Sejarah Valid: Teks sejarah lokal yang dikurasi langsung dari pemangku adat desa, ditampilkan dengan efek reveal animation saat digulir (scroll).
   * Galeri Foto Sejarah: Grid foto interaktif bertenaga Framer Motion Lightbox, menarik gambar bebas hambatan dari Supabase Storage.
   * Integrasi Video Dokumenter: Menggunakan komponen react-player untuk menanamkan (embed) video wawancara eksklusif detail cerita sejarah dari pemangku adat langsung dari YouTube, sehingga server VPS Anda sama sekali tidak terbebani oleh bandwidth pemutaran video (0% beban video di VPS).

## E. Arsitektur Domain
Menggunakan skema satu rumpun domain agar meningkatkan kredibilitas digital desa dan memudahkan manajemen SSL gratis dari Vercel & Cloudflare.

* Domain Utama: https://gumipengadanganbarat.my.id (Contoh beli di Niagahoster/Rumahweb seharga ~Rp15.000/tahun).
* Frontend Router (Next.js):
* Portal Komoditas & Peta Spasial: https://gumipengadanganbarat.my.id
   * Portal Wisata & Scan QR Code: https://gumipengadanganbarat.my.id/histories/[slug-situs]
   * Portal Detail UMKM: https://gumipengadanganbarat.my.id/umkm/[slug-umkm]
* Backend API (Laravel di VPS Biznet): Diarahkan melalui subdomain https://gumipengadanganbarat.my.id menggunakan konfigurasi A Record DNS yang menembak langsung IP Publik VPS Anda.

------------------------------
## 📦 3. Alokasi Penggunaan Resource VPS (NEO Lite XS 1.1)
Karena beban piringan peta, grafik, visualisasi efek parallax, dan pemutaran video youtube seluruhnya dijalankan di browser pengunjung (Client-Side) lewat Vercel, server Biznet Gio RAM 1 GB Anda akan teralokasi secara super efisien khusus mengelola data mentah:

* Sistem Operasi: Ubuntu 24.04 LTS Minimal Version [~150MB RAM]
* Web Server: Nginx (Dikonfigurasi sebagai Reverse Proxy untuk PHP-FPM) [~30MB RAM]
* Backend Runtime: PHP-FPM 8.3 dengan optimasi pm.max_children = 5 agar Laravel membatasi konsumsi memori saat melayani request data GeoJSON secara bersamaan [~180MB RAM]
* Sisa RAM Longgar (Buffer Memory): ~640MB RAM. Sisa memori yang sangat besar dan aman untuk menjamin server always-on tanpa mengalami risiko Force Close / Crash akibat kehabisan memori (Out of Memory).

------------------------------
## 🗺 4. Visualisasi Aliran Arsitektur Proyek
Sistem bekerja secara harmonis mengintegrasikan seluruh komponen tanpa membebani satu server tunggal:

[INVESTOR / WISATAWAN] ───► Mengakses Domain (.my.id) ───► [NEXT.JS di VERCEL]
                                                                  │
  ┌───────────────────────────────────────────────────────────────┘
  ├─► (Ambil Efek Parallax, Grafis Recharts, Video YouTube)
  │
  └─► (Request Data Spasial & Koordinat) ───► [VPS BIZNET GIO (Laravel API)]
                                                    │
                                                    ▼
                                            [SUPABASE DATABASE]
                                            (PostgreSQL + PostGIS)

Arsitektur modular ini memastikan bahwa meskipun web Anda diserbu oleh ribuan wisatawan secara bersamaan yang memindai QR Code di lokasi situs religi, performa web akan tetap instan dan VPS Rp59.000 Anda akan tetap dingin dan stabil.
Jika teman Anda ingin memulai tahap koding awal, apakah Anda memerlukan struktur rancangan skema tabel database (SQL PostGIS) di Supabase untuk menyimpan koordinat batas lahan komoditas dan rute wisata sejarah ini?

The Playwright version is also more future-proof because many sites increasingly render content after JavaScript execution rather than putting everything directly into the HTML. 
