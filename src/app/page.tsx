'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ParallaxHero from '@/components/home/ParallaxHero';
import MapWrapper from '@/components/map/MapWrapper';
import ProductGrid from '@/components/katalog/ProductGrid';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_UMKMS, INITIAL_PRODUCTS } from '@/lib/dummy-data';
import { UmkmCommodity, Product } from '@/lib/types';
import {
  MapPin,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  Globe,
  Compass,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';

export default function HomePage() {
  const [umkms, setUmkms] = useState<UmkmCommodity[]>(INITIAL_UMKMS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        const supabase = createClient();

        // 1. Fetch UMKM Commodities
        const { data: dbUmkms, error: umkmErr } = await supabase
          .from('umkm_commodities')
          .select('*')
          .order('created_at', { ascending: false });

        if (!umkmErr && dbUmkms && dbUmkms.length > 0) {
          const mappedUmkms: UmkmCommodity[] = dbUmkms.map((item: any) => ({
            id: item.id,
            slug: item.slug || item.id,
            name: item.name,
            category: item.category,
            ownerName: item.owner_name,
            phoneNumber: item.phone_number,
            latitude: item.latitude,
            longitude: item.longitude,
            description: item.description,
            address: item.address,
          }));
          setUmkms(mappedUmkms);
        }

        // 2. Fetch Products
        const { data: dbProducts, error: prodErr } = await supabase
          .from('products')
          .select('*, umkm_commodities(*)')
          .order('created_at', { ascending: false });

        if (!prodErr && dbProducts && dbProducts.length > 0) {
          const mappedProds: Product[] = dbProducts.map((item: any) => ({
            id: item.id,
            umkmId: item.umkm_id,
            productName: item.product_name,
            price: item.price,
            imageUrl: item.image_url,
            description: item.description,
            category: item.category,
            isAvailable: item.is_available,
            umkm: item.umkm_commodities
              ? {
                  id: item.umkm_commodities.id,
                  slug: item.umkm_commodities.slug || item.umkm_commodities.id,
                  name: item.umkm_commodities.name,
                  category: item.umkm_commodities.category,
                  ownerName: item.umkm_commodities.owner_name,
                  phoneNumber: item.umkm_commodities.phone_number,
                  latitude: item.umkm_commodities.latitude,
                  longitude: item.umkm_commodities.longitude,
                }
              : null,
          }));
          setProducts(mappedProds);
        }
      } catch (e) {
        console.warn('Fallback to static initial data:', e);
      }
    };

    fetchHomepageData();
  }, []);

  const totalUmkms = umkms.length;
  const totalProducts = products.length;

  return (
    <div className="space-y-16 pb-20">
      
      {/* HIGH-PERFORMANCE FRAMER MOTION PARALLAX HERO */}
      <ParallaxHero totalUmkms={totalUmkms} totalProducts={totalProducts} />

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
              Klik pin penanda berwarna untuk melihat detail komoditas, nama pemilik, foto bucket, dan kontak WhatsApp.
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
        <MapWrapper commodities={umkms} center={[-8.6277, 116.4258]} zoom={14} />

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
        <ProductGrid products={products} />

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
