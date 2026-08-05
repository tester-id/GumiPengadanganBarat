import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import MapWrapper from '@/components/map/MapWrapper';
import ProductGrid from '@/components/katalog/ProductGrid';
import { INITIAL_UMKMS, INITIAL_PRODUCTS } from '@/lib/dummy-data';
import {
  MapPin,
  ShoppingBag,
  Leaf,
  ShieldCheck,
  ArrowRight,
  Globe,
  Compass,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';

export default function HomePage() {
  // Real dynamic dataset counts
  const totalUmkms = INITIAL_UMKMS.length;
  const totalProducts = INITIAL_PRODUCTS.length;

  return (
    <div className="space-y-16 pb-20">
      
      {/* HERO SECTION */}
      <section className="relative pt-8 sm:pt-14 pb-16 overflow-hidden">
        
        {/* Ambient background glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-40 right-10 w-[300px] h-[300px] bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          
          {/* Brand Logo & Badge */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative group cursor-pointer">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 opacity-75 blur transition duration-500 group-hover:opacity-100" />
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-emerald-400/80 shadow-2xl bg-slate-950 flex items-center justify-center">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Resmi Gumi Pengadangan Barat"
                  fill
                  priority
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-950/90 border border-emerald-700/80 text-emerald-300 text-xs font-semibold shadow-xl backdrop-blur-md">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>Official GIS Portal & Ekonomi Desa Pengadangan Barat</span>
            </div>
          </div>

          {/* Main Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight max-w-4xl mx-auto leading-[1.15]">
            Jelajahi Potensi UMKM & Komoditas Lokal{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
              Gumi Pengadangan Barat
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-slate-300 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed">
            Platform pemetaan geospasial presisi dan E-Katalog digital produk pertanian, tenun, kuliner, serta peternakan unggulan warga desa.
          </p>

          {/* CTA Buttons - Touch targets >= 48px */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="#gis-map"
              className="w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm rounded-2xl shadow-xl shadow-emerald-950/60 flex items-center justify-center gap-2.5 transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
            >
              <MapPin className="w-5 h-5" />
              Buka Peta GIS Geospasial
            </Link>

            <Link
              href="/katalog"
              className="w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 text-slate-200 hover:text-white font-bold text-sm rounded-2xl backdrop-blur-md flex items-center justify-center gap-2.5 transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
            >
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              Lihat E-Katalog Produk ({totalProducts})
            </Link>
          </div>

          {/* Real Dynamic Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6">
            <div className="glass-panel p-4 rounded-2xl text-center border border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
              <span className="text-2xl sm:text-3xl font-black text-emerald-400 block">{totalUmkms} Usaha</span>
              <span className="text-xs text-slate-400 font-medium mt-0.5 block">UMKM Terdaftar Real</span>
            </div>
            <div className="glass-panel p-4 rounded-2xl text-center border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <span className="text-2xl sm:text-3xl font-black text-amber-400 block">{totalProducts} Item</span>
              <span className="text-xs text-slate-400 font-medium mt-0.5 block">Produk Siap Pesan</span>
            </div>
            <div className="glass-panel p-4 rounded-2xl text-center border border-teal-500/20 hover:border-teal-500/40 transition-colors">
              <span className="text-2xl sm:text-3xl font-black text-teal-400 block">5 Dusun</span>
              <span className="text-xs text-slate-400 font-medium mt-0.5 block">Wilayah Pemetaan</span>
            </div>
            <div className="glass-panel p-4 rounded-2xl text-center border border-purple-500/20 hover:border-purple-500/40 transition-colors">
              <span className="text-2xl sm:text-3xl font-black text-purple-400 block">100% Direct</span>
              <span className="text-xs text-slate-400 font-medium mt-0.5 block">Order via WhatsApp</span>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURE 1: INTERACTIVE GIS MAP SECTION */}
      <section id="gis-map" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Globe className="w-4 h-4" />
              Peta GIS Geospasial Presisi
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Peta Interaktif Komoditas & UMKM Desa ({totalUmkms} Lokasi)
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Klik pin penanda berwarna untuk melihat detail komoditas, nama pemilik, dan kontak WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 bg-slate-900/90 px-3.5 py-2 rounded-xl border border-slate-800">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Pertanian</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Kuliner</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Tenun</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Peternakan</span>
          </div>
        </div>

        {/* GIS Map Component */}
        <MapWrapper commodities={INITIAL_UMKMS} center={[-8.6277, 116.4258]} zoom={14} />

      </section>

      {/* FEATURE 2: HIGH-CONVERSION E-KATALOG SECTION */}
      <section id="katalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
              <ShoppingBag className="w-4 h-4" />
              High-Conversion E-Katalog
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Produk Unggulan Hasil Panen & Kerajinan Desa
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Beli langsung dari petani dan pengrajin lokal tanpa perantara biaya tambahan.
            </p>
          </div>

          <Link
            href="/katalog"
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 group py-1"
          >
            Lihat Semua {totalProducts} Produk <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Product Grid Component */}
        <ProductGrid products={INITIAL_PRODUCTS} />

      </section>

      {/* PROFESSIONAL VILLAGE VALUE PROPOSITION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-8 sm:p-12 relative overflow-hidden border border-emerald-500/20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center relative z-10">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-bold">
                <ShieldCheck className="w-4 h-4" /> Komitmen Berkelanjutan Desa
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white">
                Mendorong Kemandirian Ekonomi & Digitalisasi Desa
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Pemerintah Desa Pengadangan Barat berkomitmen memfasilitasi setiap pelaku UMKM lokal agar terjangkau oleh pembeli luar daerah melalui peta interaktif geospasial dan katalog digital yang transparan.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm">
                  <Compass className="w-4 h-4" /> Pemetaan Presisi
                </div>
                <p className="text-slate-400">Titik koordinat akurat memudahkan pembeli menemukan lokasi fisik usaha.</p>
              </div>
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold text-sm">
                  <MessageSquare className="w-4 h-4" /> Transaksi Langsung
                </div>
                <p className="text-slate-400">Pemesanan terhubung langsung ke WhatsApp pemilik usaha tanpa biaya perantara.</p>
              </div>
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-teal-400 font-bold text-sm">
                  <TrendingUp className="w-4 h-4" /> Pemberdayaan UMKM
                </div>
                <p className="text-slate-400">Meningkatkan omzet dan jangkauan pemasaran produk unggulan warga.</p>
              </div>
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-purple-400 font-bold text-sm">
                  <Globe className="w-4 h-4" /> Portal Terpadu
                </div>
                <p className="text-slate-400">Informasi publik komoditas desa yang dapat diakses kapan saja dan di mana saja.</p>
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
