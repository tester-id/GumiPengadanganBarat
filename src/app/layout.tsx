import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Gumi Pengadangan Barat - GIS Geospasial & E-Katalog Desa',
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
  ],
  authors: [{ name: 'Pemerintah Desa Pengadangan Barat' }],
  icons: {
    icon: '/logo.jpeg',
    shortcut: '/logo.jpeg',
    apple: '/logo.jpeg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className="bg-slate-950 text-slate-100 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
