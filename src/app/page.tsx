'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ParallaxHero from '@/components/home/ParallaxHero';
import MapWrapper from '@/components/map/MapWrapper';
import ProductGrid from '@/components/katalog/ProductGrid';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_UMKMS, INITIAL_PRODUCTS } from '@/lib/dummy-data';
import { INITIAL_HERITAGE_SITES } from '@/lib/heritage-data';
import { UmkmCommodity, Product, HeritageSite } from '@/lib/types';
import {
  MapPin,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  Globe,
  Compass,
  ScrollText,
  TrendingUp,
  Landmark,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export default function HomePage() {
  const [umkms, setUmkms] = useState<UmkmCommodity[]>(INITIAL_UMKMS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [heritageSites, setHeritageSites] = useState<HeritageSite[]>(INITIAL_HERITAGE_SITES);

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        const supabase = createClient();

        // 1. Fetch Heritage Sites
        const { data: dbHeritage, error: heritageErr } = await supabase
          .from('heritage_sites')
          .select('*')
          .order('order_in_trail', { ascending: true });

        if (!heritageErr && dbHeritage && dbHeritage.length > 0) {
          const mappedHeritage: HeritageSite[] = dbHeritage.map((item: any) => ({
            id: item.id,
            slug: item.slug,
            name: item.name,
            category: 'HERITAGE',
            subcategory: item.subcategory,
            orderInTrail: item.order_in_trail,
            latitude: item.latitude,
            longitude: item.longitude,
            address: item.address,
            shortDescription: item.short_desc,
            fullNarrative: item.full_narrative,
            historicalHighlights: [item.short_desc],
            keyArtifactsOrRelics: [],
            googleMapsUrl: item.google_maps_url,
            galleryImages: item.image_url ? [item.image_url] : [],
            videoUrl: item.video_url,
            qrCodeValue: `https://gumipengadanganbarat.desa.id/wisata-sejarah/${item.slug}`,
          }));
          setHeritageSites(mappedHeritage);
        }

        // 2. Fetch UMKM Commodities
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

        // 3. Fetch Products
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
  const totalHeritage = heritageSites.length;

  return (
    <div className="space-y-16 pb-20">
      
      {/* HIGH-PERFORMANCE FRAMER MOTION PARALLAX HERO */}
      <ParallaxHero totalUmkms={totalUmkms} totalProducts={totalProducts} totalHeritageSites={totalHeritage} />

      {/* FEATURE 1: DESTINASI WISATA SEJARAH & RELIGI BERBASIS TI */}
      <section id="wisata-sejarah-home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Landmark className="w-4 h-4" />
              Destinasi Wisata Sejarah & Religi Berbasis TI
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Napak Tilas 5 Situs Bersejarah Pengadangan Barat
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Mengubah situs religi konvensional menjadi destinasi wisata sejarah berbasis teknologi informasi & peta ziarah presisi.
            </p>
          </div>

          <Link
            href="/wisata-sejarah"
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 group py-1"
          >
            Jelajahi Portal Wisata Sejarah ({totalHeritage} Titik Ziarah) <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Featured Heritage Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {heritageSites.slice(0, 5).map((site) => (
            <Link
              key={site.id}
              href={`/wisata-sejarah/${site.slug}`}
              className="glass-card rounded-2xl overflow-hidden border border-amber-500/20 hover:border-amber-400/60 transition-all hover:scale-[1.02] flex flex-col justify-between group"
            >
              <div className="relative h-36 w-full bg-slate-900 overflow-hidden">
                {site.galleryImages && site.galleryImages[0] ? (
                  <Image
                    src={site.galleryImages[0]}
                    alt={site.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-900 flex items-center justify-center text-slate-600">
                    <Landmark className="w-10 h-10" />
                  </div>
                )}
                <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-lg">
                  {site.orderInTrail}
                </div>
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                    Titik {site.orderInTrail} Ziarah
                  </span>
                  <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2">
                    {site.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mt-1">
                    {site.shortDescription}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-semibold text-amber-400">
                  <span>Lihat Dokumen TI</span>
                  <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURE 2: INTERACTIVE GIS MAP SECTION */}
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

      {/* FEATURE 3: HIGH-CONVERSION E-KATALOG SECTION */}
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
                Mendorong Kemandirian Ekonomi, Wisata & Digitalisasi Desa
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Pemerintah Desa Pengadangan Barat berkomitmen memfasilitasi pelestarian sejarah religi berbasis TI dan memfasilitasi pelaku UMKM lokal melalui pemetaan geospasial presisi.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm">
                  <Compass className="w-4 h-4" /> Pemetaan Presisi
                </div>
                <p className="text-slate-400">Titik koordinat akurat memudahkan pembeli & peziarah menemukan lokasi fisik.</p>
              </div>
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold text-sm">
                  <ScrollText className="w-4 h-4" /> Wisata Sejarah TI
                </div>
                <p className="text-slate-400">Pengembangan wisata sejarah & religi interaktif berbasis teknologi informasi.</p>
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
                <p className="text-slate-400">Informasi publik komoditas & cagar budaya yang dapat diakses kapan saja.</p>
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
