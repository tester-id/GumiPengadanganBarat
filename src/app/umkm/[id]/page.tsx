'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_UMKMS, INITIAL_PRODUCTS } from '@/lib/dummy-data';
import { UmkmCommodity, Product } from '@/lib/types';
import MapWrapper from '@/components/map/MapWrapper';
import ProductCard from '@/components/katalog/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import {
  MapPin,
  Phone,
  Store,
  Calendar,
  Clock,
  ArrowLeft,
  Share2,
  ExternalLink,
  Instagram,
  Youtube,
  Video,
  ShoppingBag,
  CheckCircle2,
  ImageIcon,
  Globe,
  Sparkles,
} from 'lucide-react';

export default function UmkmDetailPage() {
  const params = useParams();
  const idOrSlug = params?.id as string;

  // Local fallback initial search
  const localInitialUmkm =
    INITIAL_UMKMS.find((u) => u.slug === idOrSlug || u.id === idOrSlug) || INITIAL_UMKMS[0];
  const localInitialProducts = INITIAL_PRODUCTS.filter(
    (p) => p.umkmId === localInitialUmkm.id || p.umkm?.slug === localInitialUmkm.slug
  );

  const [umkm, setUmkm] = useState<UmkmCommodity>(localInitialUmkm);
  const [products, setProducts] = useState<Product[]>(localInitialProducts);

  useEffect(() => {
    const fetchUmkmFromSupabase = async () => {
      if (!idOrSlug) return;
      try {
        const supabase = createClient();
        
        // Query by slug OR by id
        const { data: dbUmkm, error } = await supabase
          .from('umkm_commodities')
          .select('*')
          .or(`slug.eq.${idOrSlug},id.eq.${idOrSlug}`)
          .single();

        if (!error && dbUmkm) {
          const mappedUmkm: UmkmCommodity = {
            id: dbUmkm.id,
            slug: dbUmkm.slug || dbUmkm.id,
            name: dbUmkm.name,
            category: dbUmkm.category,
            ownerName: dbUmkm.owner_name,
            phoneNumber: dbUmkm.phone_number,
            latitude: dbUmkm.latitude,
            longitude: dbUmkm.longitude,
            description: dbUmkm.description,
            address: dbUmkm.address,
            galleryImages: localInitialUmkm.galleryImages,
            socialLinks: localInitialUmkm.socialLinks,
            videoUrl: localInitialUmkm.videoUrl,
            establishedYear: localInitialUmkm.establishedYear,
            operatingHours: localInitialUmkm.operatingHours,
          };

          setUmkm(mappedUmkm);

          // Fetch products for this UMKM
          const { data: dbProds } = await supabase
            .from('products')
            .select('*')
            .eq('umkm_id', dbUmkm.id);

          if (dbProds && dbProds.length > 0) {
            const mappedProds: Product[] = dbProds.map((item: any) => ({
              id: item.id,
              umkmId: item.umkm_id,
              productName: item.product_name,
              price: item.price,
              imageUrl: item.image_url,
              description: item.description,
              category: item.category,
              isAvailable: item.is_available,
              umkm: mappedUmkm,
            }));
            setProducts(mappedProds);
          }
        }
      } catch (err) {
        console.warn('Fallback to local UMKM data:', err);
      }
    };

    fetchUmkmFromSupabase();
  }, [idOrSlug]);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const yHero = useTransform(smoothProgress, [0, 1], ['0%', '35%']);
  const scaleHero = useTransform(smoothProgress, [0, 1], [1, 1.1]);
  const opacityHero = useTransform(smoothProgress, [0, 0.8], [1, 0.2]);

  // Lightbox Modal state
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const formattedWaMessage = `Halo ${umkm.ownerName} (${umkm.name}), saya melihat profil usaha Anda di Portal GIS Pengadangan Barat. Saya bermaksud menanyakan produk/komoditas Anda.`;
  const waUrl = `https://wa.me/${umkm.phoneNumber}?text=${encodeURIComponent(formattedWaMessage)}`;

  return (
    <div className="min-h-screen pb-24 space-y-12">
      
      {/* SECTION 1: PARALLAX HERO BANNER */}
      <div ref={heroRef} className="relative h-[60vh] min-h-[420px] overflow-hidden flex items-end">
        
        {/* Scroll-Driven Parallax Background */}
        <motion.div
          style={{ y: yHero, scale: scaleHero, opacity: opacityHero }}
          className="absolute inset-0 z-0 bg-slate-950"
        >
          {umkm.galleryImages && umkm.galleryImages.length > 0 ? (
            <Image
              src={umkm.galleryImages[0]}
              alt={umkm.name}
              fill
              priority
              className="object-cover opacity-40 blur-xs"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-slate-950 to-amber-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        </motion.div>

        {/* Floating Controls */}
        <div className="absolute top-6 left-4 sm:left-8 right-4 sm:right-8 z-20 flex justify-between items-center max-w-7xl mx-auto">
          <Link href="/">
            <Button variant="secondary" size="sm" className="bg-slate-950/80 border-slate-800 backdrop-blur-md">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: umkm.name,
                  text: umkm.description || '',
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Link profil UMKM berhasil disalin!');
              }
            }}
            className="bg-slate-950/80 border border-slate-800 backdrop-blur-md text-slate-300"
          >
            <Share2 className="w-4 h-4" /> Bagikan Profil
          </Button>
        </div>

        {/* Hero Title & Details */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
            className="space-y-4 max-w-3xl"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge category={umkm.category}>{umkm.category}</Badge>
              {umkm.establishedYear && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900/90 text-slate-300 border border-slate-800 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-amber-400" /> Berdiri Sejak {umkm.establishedYear}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              {umkm.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300">
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Store className="w-4 h-4" /> Pemilik: {umkm.ownerName}
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <MapPin className="w-4 h-4 text-rose-400" /> {umkm.address}
              </span>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a href={waUrl} target="_blank" rel="noreferrer">
                <Button variant="primary" size="md">
                  <Phone className="w-4 h-4" /> Hubungi WhatsApp Penjual
                </Button>
              </a>

              <a href="#katalog-produk">
                <Button variant="secondary" size="md">
                  <ShoppingBag className="w-4 h-4 text-amber-400" /> Lihat Katalog Produk ({products.length})
                </Button>
              </a>
            </div>
          </motion.div>
        </div>

      </div>

      {/* STICKY ONE-PAGER NAVIGATION BAR */}
      <div className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4 overflow-x-auto py-3 text-xs font-bold text-slate-400">
          <a href="#overview" className="hover:text-emerald-400 transition-colors whitespace-nowrap">
            Overview
          </a>
          <span>•</span>
          <a href="#lokasi-gis" className="hover:text-emerald-400 transition-colors whitespace-nowrap">
            Peta Geospasial
          </a>
          <span>•</span>
          <a href="#galeri-bucket" className="hover:text-emerald-400 transition-colors whitespace-nowrap">
            Galeri Usaha ({umkm.galleryImages?.length || 0})
          </a>
          <span>•</span>
          <a href="#media-sosial" className="hover:text-emerald-400 transition-colors whitespace-nowrap">
            Media & Sosial
          </a>
          <span>•</span>
          <a href="#katalog-produk" className="hover:text-emerald-400 transition-colors whitespace-nowrap">
            Produk E-Katalog ({products.length})
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* SECTION 2: OVERVIEW & PROFIL UTAMA */}
        <section id="overview" className="scroll-mt-24 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4" /> Profil Komoditas Desa
              </div>
              <CardTitle>Tentang {umkm.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {umkm.description || 'Komoditas lokal unggulan warga Desa Pengadangan Barat.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 text-xs">
                <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 block font-medium">Pemilik Usaha</span>
                  <span className="font-bold text-white text-sm block">{umkm.ownerName}</span>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 block font-medium">Jam Operasional</span>
                  <span className="font-bold text-amber-400 text-sm block flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {umkm.operatingHours || 'Setiap Hari'}
                  </span>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 block font-medium">Status Verifikasi Desa</span>
                  <span className="font-bold text-emerald-400 text-sm block flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi GIS Resmi
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* SECTION 3: LOKASI GEOSPASIAL PRESISI (LEAFLET GIS) */}
        <section id="lokasi-gis" className="scroll-mt-24 space-y-4">
          <div className="flex justify-between items-end border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider mb-1">
                <Globe className="w-4 h-4" /> Geospasial OpenStreetMap
              </div>
              <h2 className="text-2xl font-black text-white">Lokasi Titik Fisik UMKM</h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Lat: {umkm.latitude.toFixed(4)}, Lng: {umkm.longitude.toFixed(4)}
            </span>
          </div>

          <MapWrapper
            commodities={[umkm]}
            center={[umkm.latitude, umkm.longitude]}
            zoom={16}
          />
        </section>

        {/* SECTION 4: GALERI FOTO BUCKET (SUPABASE STORAGE) */}
        <section id="galeri-bucket" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
            <ImageIcon className="w-4 h-4" /> Media & Dokumentasi Usaha
          </div>
          <h2 className="text-2xl font-black text-white">Galeri Foto Produk & Dokumentasi</h2>

          {umkm.galleryImages && umkm.galleryImages.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {umkm.galleryImages.map((imgUrl, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.03 }}
                  onClick={() => setSelectedPhoto(imgUrl)}
                  className="relative h-48 rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 cursor-pointer group shadow-lg"
                >
                  <Image
                    src={imgUrl}
                    alt={`${umkm.name} photo ${index + 1}`}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                    Perbesar Foto
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8 text-slate-500 space-y-2">
                <ImageIcon className="w-8 h-8 mx-auto" />
                <p className="text-xs">Belum ada foto galeri tambahan yang diunggah.</p>
              </CardContent>
            </Card>
          )}
        </section>

        {/* SECTION 5: MEDIA & SOSIAL MEDIA EMBED */}
        <section id="media-sosial" className="scroll-mt-24 space-y-6">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Video className="w-4 h-4" /> Media Digital & Jejaring Sosial
          </div>
          <h2 className="text-2xl font-black text-white">Video Dokumentasi & Akun Sosial Media</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Video Player Embed */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Video className="w-4 h-4 text-emerald-400" /> Video Profil Usaha
                </CardTitle>
              </CardHeader>
              <CardContent>
                {umkm.videoUrl ? (
                  <div className="relative w-full h-64 rounded-2xl overflow-hidden border border-slate-800">
                    <iframe
                      src={umkm.videoUrl}
                      title={`Video Profil ${umkm.name}`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="h-44 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 text-xs">
                    Video profil resmi belum diunggah.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Social Media Links Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-amber-400" /> Akun Sosial Media Terverifikasi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {umkm.socialLinks?.instagram && (
                  <a
                    href={umkm.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between text-xs text-slate-200 transition-colors group"
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      <Instagram className="w-4 h-4 text-rose-400" /> Instagram Resmi
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                  </a>
                )}

                {umkm.socialLinks?.youtube && (
                  <a
                    href={umkm.socialLinks.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between text-xs text-slate-200 transition-colors group"
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      <Youtube className="w-4 h-4 text-red-500" /> Channel YouTube
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                  </a>
                )}

                {!umkm.socialLinks?.instagram && !umkm.socialLinks?.youtube && (
                  <p className="text-xs text-slate-500 text-center py-4">
                    Belum ada tautan media sosial eksternal yang ditautkan.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* SECTION 6: E-KATALOG PRODUK TERKAIT */}
        <section id="katalog-produk" className="scroll-mt-24 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
                <ShoppingBag className="w-4 h-4" /> Katalog Komoditas Langsung
              </div>
              <h2 className="text-2xl font-black text-white">
                Produk yang Dijual oleh {umkm.name} ({products.length})
              </h2>
            </div>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={{ ...product, umkm }} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-10 text-slate-400 space-y-2">
                <ShoppingBag className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-sm font-semibold text-white">Belum ada produk terdaftar untuk UMKM ini.</p>
                <p className="text-xs text-slate-500">Hubungi langsung via WhatsApp untuk menanyakan stok ketersediaan komoditas.</p>
              </CardContent>
            </Card>
          )}
        </section>

      </div>

      {/* LIGHTBOX PHOTO DIALOG */}
      <Dialog
        isOpen={!!selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        title="Dokumentasi Foto Usaha"
      >
        {selectedPhoto && (
          <div className="relative w-full h-[60vh] max-h-[500px] rounded-2xl overflow-hidden bg-slate-950">
            <Image src={selectedPhoto} alt="Zoom Photo" fill className="object-contain" />
          </div>
        )}
      </Dialog>

    </div>
  );
}
