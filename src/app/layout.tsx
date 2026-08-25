import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { SITE_ORIGIN } from '@/lib/data/mappers';

/**
 * Self-hosted via next/font: the file is emitted into the build and served from
 * the same origin, so there is no extra DNS lookup + TLS handshake to
 * fonts.googleapis.com on a slow mobile connection, and `size-adjust` fallback
 * metrics are generated automatically so swapping the font in does not shift
 * the layout. Previously `--font-sans` named Inter but nothing ever loaded it,
 * so every device silently rendered system-ui.
 */
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
  // Only the weights the design actually uses. Each extra weight is a separate
  // file on the wire.
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: 'Gumi Pengadangan Barat - GIS Geospasial & E-Katalog Desa',
    template: '%s | Gumi Pengadangan Barat',
  },
  description:
    'Platform GIS Geospasial dan E-Katalog Komoditas Desa Pengadangan Barat, Lombok Timur. Peta interaktif UMKM lokal, produk unggulan, dan pemesanan langsung WhatsApp.',
  keywords: [
    'Pengadangan Barat',
    'Lombok Timur',
    'GIS Desa',
    'Peta UMKM Lombok',
    'E-Katalog Desa',
    'Produk Alami Desa',
    'Kain Tenun Sasak',
    'Kopi Robusta Pengadangan',
    'Wisata Sejarah Lombok',
  ],
  authors: [{ name: 'Pemerintah Desa Pengadangan Barat' }],
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Gumi Pengadangan Barat',
    url: SITE_ORIGIN,
  },
  icons: {
    icon: '/logo.jpeg',
    shortcut: '/logo.jpeg',
    apple: '/logo.jpeg',
  },
};

/**
 * `viewport` is a separate export in the App Router; putting these keys inside
 * `metadata` silently drops them. `maximumScale` is deliberately absent -
 * blocking pinch-zoom on a village information portal fails WCAG 1.4.4.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#064e3b',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} scroll-smooth`}>
      <head>
        {/*
          OpenStreetMap tiles are the single largest network cost on the map
          pages. Warming the connection during HTML parse removes ~300 ms of
          DNS + TLS from the first tile on a 3G phone.
        */}
        <link rel="preconnect" href="https://a.tile.openstreetmap.org" crossOrigin="" />
        <link rel="dns-prefetch" href="https://b.tile.openstreetmap.org" />
        <link rel="dns-prefetch" href="https://c.tile.openstreetmap.org" />
      </head>
      <body className="bg-slate-950 text-slate-100 flex flex-col min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[999] focus:rounded-xl focus:bg-emerald-500 focus:px-4 focus:py-2 focus:font-bold focus:text-slate-950"
        >
          Lompat ke konten utama
        </a>
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
