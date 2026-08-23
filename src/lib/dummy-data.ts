import { UmkmCommodity, Product } from './types';

export const INITIAL_UMKMS: UmkmCommodity[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    slug: 'tani-makmur-pengadangan',
    name: 'Tani Makmur Pengadangan',
    category: 'AGRICULTURE',
    ownerName: 'H. Amaq Sutrisno',
    phoneNumber: '6281234567890',
    latitude: -8.6277,
    longitude: 116.4258,
    description: 'Kelompok tani penghasil beras organik premium, jagung manis, dan sayuran segar langsung dari sawah Pengadangan Barat dengan sistem pengairan mata air alami Gunung Rinjani.',
    address: 'Dusun Barat, Desa Pengadangan Barat, Anjani, Lombok Timur',
    establishedYear: '2014',
    operatingHours: 'Senin - Sabtu (07.00 - 17.00 WITA)',
    galleryImages: [
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=1200&q=80'
    ],
    socialLinks: {
      instagram: 'https://instagram.com/tanimakmur_pengadangan',
      youtube: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
      facebook: 'https://facebook.com/tanimakmur.pengadangan'
    },
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    slug: 'tenun-ikat-sasak-tradisional',
    name: 'Tenun Ikat Sasak Tradisional',
    category: 'CRAFTS',
    ownerName: 'Ibu Inaq Maryam',
    phoneNumber: '6281987654321',
    latitude: -8.6290,
    longitude: 116.4280,
    description: 'Kerajinan tenun ikat songket khas Sasak buatan tangan asli menggunakan benang katun dan pewarna alam herbal tradisional yang diwariskan secara turun temurun.',
    address: 'Dusun Lauk, Desa Pengadangan Barat, Anjani, Lombok Timur',
    establishedYear: '2008',
    operatingHours: 'Setiap Hari (08.00 - 18.00 WITA)',
    galleryImages: [
      'https://images.unsplash.com/photo-1606744888344-493238951221?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=1200&q=80'
    ],
    socialLinks: {
      instagram: 'https://instagram.com/tenunsasak_pengadangan',
      tiktok: 'https://tiktok.com/@tenunsasak_pengadangan'
    },
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    slug: 'dapur-kopi-kuliner-sasak',
    name: 'Dapur Kopi & Kuliner Sasak',
    category: 'CULINARY',
    ownerName: 'Papuq Ridwan',
    phoneNumber: '6285234567891',
    latitude: -8.6255,
    longitude: 116.4230,
    description: 'Olahan Kopi Robusta lereng Rinjani Selatan dan masakan khas Sasak seperti Ares, Beberuk Terong, Plecing Kangkung segar, dan Ayam Taliwang bumbu rempah pilihan.',
    address: 'Dusun Utara, Desa Pengadangan Barat, Anjani, Lombok Timur',
    establishedYear: '2019',
    operatingHours: 'Setiap Hari (10.00 - 22.00 WITA)',
    galleryImages: [
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80'
    ],
    socialLinks: {
      instagram: 'https://instagram.com/dapurkopi_pengadangan',
      tiktok: 'https://tiktok.com/@dapurkopi_pengadangan'
    },
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    slug: 'ternak-kambing-etawa-barokah',
    name: 'Ternak Kambing Etawa Barokah',
    category: 'LIVESTOCK',
    ownerName: 'Bapak Ruslan',
    phoneNumber: '6287765432109',
    latitude: -8.6310,
    longitude: 116.4245,
    description: 'Peternakan kambing etawa bibit unggul, kambing kurban, serta penyedia susu kambing etawa murni harian tanpa pengawet yang diperah higienis setiap pagi.',
    address: 'Dusun Daya, Desa Pengadangan Barat, Anjani, Lombok Timur',
    establishedYear: '2016',
    operatingHours: 'Setiap Hari (06.00 - 17.00 WITA)',
    galleryImages: [
      'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1200&q=80'
    ],
    socialLinks: {
      instagram: 'https://instagram.com/etawabarokah_pengadangan',
      facebook: 'https://facebook.com/etawabarokah.pengadangan'
    }
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    slug: 'bengkel-las-komunitas-jaya',
    name: 'Bengkel & Las Komunitas Jaya',
    category: 'SERVICES',
    ownerName: 'Mas Agus',
    phoneNumber: '6289654321987',
    latitude: -8.6240,
    longitude: 116.4270,
    description: 'Jasa perbaikan mesin alat pertanian (traktor, mesin perontok padi), pembuatan pagar, kanopi, perkakas besi khas desa, dan pengelasan profesional.',
    address: 'Dusun Timur, Desa Pengadangan Barat, Anjani, Lombok Timur',
    establishedYear: '2015',
    operatingHours: 'Senin - Sabtu (08.00 - 17.00 WITA)',
    galleryImages: [
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80'
    ]
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    umkmId: '11111111-1111-1111-1111-111111111111',
    productName: 'Beras Organik Pandan Wangi 5kg',
    price: 75000,
    imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    description: 'Beras putih pulen hasil panen sawah alami Pengadangan Barat tanpa pestisida kimia.',
    category: 'AGRICULTURE',
    isAvailable: true,
    umkm: INITIAL_UMKMS[0],
  },
  {
    id: 'prod-2',
    umkmId: '22222222-2222-2222-2222-222222222222',
    productName: 'Kain Tenun Subahnale Original',
    price: 450000,
    imageUrl: 'https://images.unsplash.com/photo-1606744888344-493238951221?auto=format&fit=crop&w=800&q=80',
    description: 'Kain songket tradisional Sasak dengan motif legendaris Subahnale full tenun benang benang pilihan.',
    category: 'CRAFTS',
    isAvailable: true,
    umkm: INITIAL_UMKMS[1],
  },
  {
    id: 'prod-3',
    umkmId: '33333333-3333-3333-3333-333333333333',
    productName: 'Kopi Robusta Pengadangan 250g',
    price: 35000,
    imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    description: 'Biji kopi pilihan yang dipetik merah dari kebun kopi desa, sangrai medium dark aroma kuat.',
    category: 'CULINARY',
    isAvailable: true,
    umkm: INITIAL_UMKMS[2],
  },
  {
    id: 'prod-4',
    umkmId: '44444444-4444-4444-4444-444444444444',
    productName: 'Susu Kambing Etawa Segar 1L',
    price: 30000,
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
    description: 'Susu kambing murni tanpa campuran air/pengawet. Bagus untuk kesehatan paru-paru dan imunitas.',
    category: 'LIVESTOCK',
    isAvailable: true,
    umkm: INITIAL_UMKMS[3],
  },
  {
    id: 'prod-5',
    umkmId: '11111111-1111-1111-1111-111111111111',
    productName: 'Jagung Manis Super (Per 1kg)',
    price: 12000,
    imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
    description: 'Jagung manis dipetik pagi hari, manis alami cocok untuk direbus atau olahan bakwan.',
    category: 'AGRICULTURE',
    isAvailable: true,
    umkm: INITIAL_UMKMS[0],
  },
  {
    id: 'prod-6',
    umkmId: '33333333-3333-3333-3333-333333333333',
    productName: 'Sambal Beberuk Terong Sasak (Jar 200g)',
    price: 25000,
    imageUrl: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80',
    description: 'Sambal khas Sasak terasi mentah segar dipadu terong bulat dan kacang panjang.',
    category: 'CULINARY',
    isAvailable: true,
    umkm: INITIAL_UMKMS[2],
  },
];
