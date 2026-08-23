import { HeritageSite } from './types';

export const INITIAL_HERITAGE_SITES: HeritageSite[] = [
  {
    id: 'heritage-1',
    slug: 'kerembong-batu-gong',
    name: 'Situs Kerembong & Batu Gong (Batu Alhamdulillah)',
    category: 'HERITAGE',
    subcategory: 'Hutan Sakral, Batu Keramat & Masjid Kuno',
    orderInTrail: 1,
    latitude: -8.6235,
    longitude: 116.4290,
    address: 'Kawasan Hutan Sakral Kerembong, Dusun Timur, Desa Pengadangan Barat',
    shortDescription: 'Hutan sakral bertuliskan inskripsi Alhamdulillah, batu berpukulan gema ginting gong, dan Masjid Kuno yang dipercaya berusia lebih tua dari Bayan.',
    fullNarrative: `Situs Kerembong merupakan kawasan hutan sakral yang sarat akan nilai spiritualitas dan sejarah kuno masyarakat Sasak di Pengadangan Barat. Menurut tuturan riset para sesepuh dan pemangku adat desa, kawasan Hutan Kerembong erat kaitannya dengan filosofi Kepiting—melambangkan perlindungan cangkang keteguhan imaniah dan pertahanan spiritual warga.

Di dalam kawasan ini terdapat cagar batu purbakala bertuliskan inskripsi bahasa Arab kuno (الحمد / Alhamdulillah) yang menjadi bukti penanda masuknya rasa syukur dan ajaran tauhid awal di wilayah Lombok Timur bagian tengah.

Salah satu daya tarik magis geospasial di tempat ini adalah "Batu Gong" (Baru Gong). Apabila permukaan batu keramat ini dipukul dengan kayu atau telapak tangan, suaranya akan bergema nyaring dan terdengar hingga jarak jauh menyerupai dentuman gema gong perunggu.

Dalam tradisi ritual lokal, Situs Kerembong menjadi titik awal perhentian pertama (tempat bernazar/makbul doa) bagi peziarah sebelum melanjutkan rute napak tilas ziarah spiritual ke Situs Makam Sangopati dan Makam Sandubaya. Selain itu, di area ini berdiri Masjid Kuno Kerembong yang menurut tutur lisan sesepuh desa berusia lebih tua ketimbang bangunan Masjid Kuno Bayan di Lombok Utara.`,
    historicalHighlights: [
      'Filosofi Hutan Kerembong (Simbol Kepiting & Perlindungan Benteng Lahir Batin)',
      'Artefak Batu Keramat Berinskripsi Kalimat Alhamdulillah (الحمد)',
      'Fenomena Akustik Unik Batu Gong (Suara Bergema Mirip Gong saat Dipukul)',
      'Titik Pertama Tempat Bernazar Sebelum Ziarah ke Sangopati & Sandubaya',
      'Masjid Kuno Kerembong (Berusia Lebih Tua dari Kompleks Bayan)'
    ],
    keyArtifactsOrRelics: [
      'Inskripsi Batu Alhamdulillah',
      'Batu Akustik Baru Gong',
      'Struktur Bangunan Kayu Masjid Kuno Kerembong'
    ],
    googleMapsUrl: 'https://maps.app.goo.gl/hBxCPNzLzPRMEgfJA',
    galleryImages: [
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590077428593-a55bb07c4665?auto=format&fit=crop&w=1200&q=80'
    ],
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    qrCodeValue: 'https://gumipengadanganbarat.desa.id/wisata-sejarah/kerembong-batu-gong'
  },
  {
    id: 'heritage-2',
    slug: 'makam-sandubaya',
    name: 'Situs Makam Sandubaya (Sembah Ulun)',
    category: 'HERITAGE',
    subcategory: 'Makam Pertama & Tempat Bersemedi (Abad ke-11)',
    orderInTrail: 2,
    latitude: -8.6295,
    longitude: 116.4215,
    address: 'Kompleks Makam Keramat Sandubaya, Dusun Lauk, Desa Pengadangan Barat',
    shortDescription: 'Makam peristirahatan pembawa ajaran Islam pertama abad ke-11 dan tempat bersemedi bersejarah para senopati ulama.',
    fullNarrative: `Situs Makam Sandubaya adalah tempat suci peristirahatan terakhir sosok yang dipercaya oleh tokoh adat sebagai penerima ajaran Islam generasi paling awal di Pulau Lombok, diperkirakan membentang sejak abad ke-11 Masehi.

Kawasan ini pada masa lampau merupakan tempat bersemedi dan bertafakur para ustadz dan senopati untuk mendekatkan diri kepada Sang Pencipta. Berdasarkan salah satu tutur tradisi lisan, sosok yang dimakamkan di sini merupakan salah satu Senopati penganut ajaran Sembah Ulun (Sembalun) pascalintas persengketaan dengan pemangku adat kawasan dataran tinggi.

Ziarah di Makam Sandubaya memiliki makna simbolis filosofis mendalam mengenai daur perjalanan manusia dari Kelahiran menuju Kematian (Kelahiran -> Kematian). Atmosfer keheningan dan keasrian pepohonan tua di kompleks makam ini menjadikannya pusat wisata religi bertafakur yang sangat dihormati warga desa.`,
    historicalHighlights: [
      'Makam Islam Generasi Pertama di Kawasan Pengadangan Barat (Abad ke-11)',
      'Petilasan Tempat Bersemedi dan Bertafakur Para Pemimpin Adat',
      'Jejak Tradisi Senopati Sembah Ulun / Sembalun',
      'Filosofi Refleksi Spiritual Sumbu Kehidupan (Kelahiran menuju Kematian)'
    ],
    keyArtifactsOrRelics: [
      'Nisan Batu Candi Kuno Sandubaya',
      'Pohon Kuno Keramat Penjaga Makam'
    ],
    googleMapsUrl: 'https://maps.app.goo.gl/LM2tm9xQqYw7js3RA',
    galleryImages: [
      'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1200&q=80'
    ],
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    qrCodeValue: 'https://gumipengadanganbarat.desa.id/wisata-sejarah/makam-sandubaya'
  },
  {
    id: 'heritage-3',
    slug: 'makam-songopati',
    name: 'Situs Makam Songopati (Sangu Mati)',
    category: 'HERITAGE',
    subcategory: 'Makam Keramat 1 Keluarga & Bukti Sejarah Desa Induk',
    orderInTrail: 3,
    latitude: -8.6315,
    longitude: 116.4260,
    address: 'Area Pemakaman Keramat Songopati, Dusun Barat, Desa Pengadangan Barat',
    shortDescription: 'Makam keramat keluarga (Sangu Mati) pembawa bukti otentik bahwa Pengadangan Barat berdiri lebih awal dari Pengadangan Induk.',
    fullNarrative: `Makam Songopati menyimpan fakta kebudayaan yang unik di mana dalam kompleks makam umum terdapat 2 makam keramat khusus (Sistem 1 Makam = 1 Keluarga). Situs ini menjadi saksi bisu perkembangan sistem kepercayaan lokal bertahap, mulai dari masa kepercayaan Lakar Tunggal, berkembang ke fase Samarkaton -> Tuaq Nunggal, hingga puncaknya meyakini ajaran Tauhid Syahadatain.

Secara etimologi sejarah lokal, kata "Songopati" berasal dari frasa Sasak/Jawa Kuno "Sangu Mati" atau "Sengu Meninggal", yang memiliki makna filosofis: Bekal Amal Kebajikan Utama yang Dibawa Seseorang Saat Meninggal Dunia.

Keberadaan Situs Makam Songopati ini sekaligus menguatkan temuan sejarah lisan sesepuh desa bahwa wilayah Pengadangan Barat memiliki umur sejarah pemukiman yang lebih tua (berdiri lebih dulu) ketimbang Desa Pengadangan Induk.`,
    historicalHighlights: [
      'Etimologi Nama Songopati (Dari Kata Sangu Mati / Bekal Amal Dibawa Meninggal)',
      'Jejak Evolusi Kepercayaan: Lakar Tunggal -> Samarkaton -> Tuaq Nunggal -> Syahadatain',
      'Bukti Historis Autentik: Pengadangan Barat Berdiri Lebih Dulu dari Pengadangan Induk',
      'Struktur Unik 2 Makam Keramat Khusus Satu Keluarga di Makam Umum'
    ],
    keyArtifactsOrRelics: [
      'Dua Batu Nisan Keramat Songopati',
      'Prasasti Makam Keluarga Utama'
    ],
    googleMapsUrl: 'https://maps.app.goo.gl/7y9BtEcBJMA95McMA',
    galleryImages: [
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80'
    ],
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    qrCodeValue: 'https://gumipengadanganbarat.desa.id/wisata-sejarah/makam-songopati'
  },
  {
    id: 'heritage-4',
    slug: 'bibi-cilinaya',
    name: 'Situs Bibi Cilinaya & Pohon Bile Kembar',
    category: 'HERITAGE',
    subcategory: 'Pohon Kembar Sakral & Sastra Klasik Datu Daha Datu Keling',
    orderInTrail: 4,
    latitude: -8.6260,
    longitude: 116.4310,
    address: 'Kawasan Pohon Kembar Cilinaya, Dusun Daya, Desa Pengadangan Barat',
    shortDescription: 'Situs pohon bile kembar sakral penyimpan latar naskah sastra klasik Sasak Datu Daha, Datu Keling, dan Raden Panji.',
    fullNarrative: `Situs Bibi Cilinaya ditandai dengan keberadaan Pohon Bile Kembar yang tumbuh unik berdampingan secara alami sejak ratusan tahun lalu. Tempat ini merupakan situs budaya yang memadu aspek alam spiritual dan sastra klasik Sasak.

Masyarakat setempat mengaitkan situs ini dengan tuturan naskah kuno lakon sastra Cilinaya, Datu Daha, Datu Keling, serta Raden Panji. Pohon Bile Kembar dianggap melambangkan kesetiaan dan keseimbangan hubungan alam dengan manusia.

Bagi pengunjung dan peneliti budaya, Situs Bibi Cilinaya menawarkan daya tarik keasrian alam pedesaan sekaligus lorong waktu menuju kisah kesusastraan Sasak masa silam.`,
    historicalHighlights: [
      'Keberadaan Pohon Bile Kembar Alami Ratusan Tahun',
      'Latar Cerita Kesusastraan Kuno Sasak Bibi Cilinaya & Raden Panji',
      'Jejak Hubungan Kebudayaan Kerajaan Datu Daha & Datu Keling',
      'Simbol Keseimbangan Alam & Kesetiaan Budaya Sasak'
    ],
    keyArtifactsOrRelics: [
      'Pohon Bile Kembar Raksasa',
      'Situs Rumah Adat Cilinaya'
    ],
    googleMapsUrl: 'https://maps.app.goo.gl/s5EstN1xayb2cs3u9',
    galleryImages: [
      'https://images.unsplash.com/photo-1511497584788-8767611136f6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80'
    ],
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    qrCodeValue: 'https://gumipengadanganbarat.desa.id/wisata-sejarah/bibi-cilinaya'
  },
  {
    id: 'heritage-5',
    slug: 'wisata-air-mencerit',
    name: 'Wisata Mata Air Mencerit',
    category: 'HERITAGE',
    subcategory: 'Mata Air Alami Sakral & Wisata Tirta Penyucian',
    orderInTrail: 5,
    latitude: -8.6210,
    longitude: 116.4240,
    address: 'Kawasan Mata Air Mencerit, Dusun Utara, Desa Pengadangan Barat',
    shortDescription: 'Destinasi wisata tirta mata air alami yang jernih dan suci sebagai penutup rute perjalanan ziarah sejarah religi.',
    fullNarrative: `Wisata Air Mencerit merupakan destinasi pemandian dan mata air alami yang memancar segar di kawasan utara Desa Pengadangan Barat. Airnya jernih mengalir langsung dari kantung resapan air pegunungan Rinjani Selatan.

Dalam rute perjalanan napak tilas sejarah religi, Wisata Air Mencerit menjadi titik perhentian terakhir (Titik ke-5) yang melambangkan pembersihan dan penyucian diri lahir batin usai melakukan ziarah ke situs-situs bersejarah sebelumnya.

Kini tempat ini dikembangkan menjadi destinasi wisata berbasis lingkungan dan sejarah, menawarkan kolam pemandian alami yang asri bagi wisatawan keluarga dan para peziarah.`,
    historicalHighlights: [
      'Mata Air Alami Pegunungan Rinjani yang Jernih dan Suci',
      'Titik Penutup (Penyucian Lahir Batin) Rute Perjalanan Ziarah Sejarah',
      'Kawasan Konservasi Air Tradisional Masyarakat Pengadangan Barat',
      'Destinasi Ekowisata Tirta Berbasis Komunitas Desa'
    ],
    keyArtifactsOrRelics: [
      'Pancuran Kayu Alami Mencerit',
      'Kolam Pengairan Kuno Mencerit'
    ],
    googleMapsUrl: 'https://maps.app.goo.gl/vSxcE2NC1xUPxNak8',
    galleryImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80'
    ],
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    qrCodeValue: 'https://gumipengadanganbarat.desa.id/wisata-sejarah/wisata-air-mencerit'
  }
];
