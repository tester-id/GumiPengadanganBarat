## 🗺 1. Teknologi Penerapan Fitur Spesifik## A. Visualisasi Spasial (Choropleth & Cluster Map)
Fitur ini mempermudah investor melihat sebaran total produksi komoditas per dusun sekaligus detail titik lahan tanpa membuat browser melambat.

* Teknologi: Leaflet.js dikombinasikan dengan library Leaflet.markercluster dan komponen react-leaflet.
* Mekanisme Cluster Map: Saat investor memperkecil peta (zoom out), ratusan penanda (marker) lahan petani kopi/cengkeh kecil akan otomatis melebur menjadi satu lingkaran kluster interaktif yang menampilkan jumlah total lahan di wilayah tersebut.
* Mekanisme Choropleth Map: Menggunakan file GeoJSON batas dusun. Kelompok lahan komoditas akan diwarnai secara tematik berdasarkan gradasi kepadatan hasil panen (misal: Hijau Tua untuk produksi tinggi >10 ton, Hijau Muda untuk produksi rendah <2 ton).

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

## E. Arsitektur page
* Portal Komoditas & Peta Spasial: https://domain
   * Portal Wisata & Scan QR Code: https://domain/histories/[slug-situs]
   * Portal Detail UMKM: https://domain/umkm/[slug-umkm]