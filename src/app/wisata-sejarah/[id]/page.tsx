'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { INITIAL_HERITAGE_SITES } from '@/lib/heritage-data';
import HistoricTrailWrapper from '@/components/map/HistoricTrailWrapper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import {
  MapPin,
  ArrowLeft,
  Share2,
  Navigation,
  QrCode,
  CheckCircle2,
  ImageIcon,
  Video,
  ScrollText,
  Compass,
  Sparkles,
  BookOpen,
} from 'lucide-react';

export default function HeritageSiteDetailPage() {
  const params = useParams();
  const idOrSlug = params?.id as string;

  // Find site by id or slug or fallback to first
  const site =
    INITIAL_HERITAGE_SITES.find((s) => s.id === idOrSlug || s.slug === idOrSlug) ||
    INITIAL_HERITAGE_SITES[0];

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const yHero = useTransform(smoothProgress, [0, 1], ['0%', '35%']);
  const scaleHero = useTransform(smoothProgress, [0, 1], [1, 1.1]);
  const opacityHero = useTransform(smoothProgress, [0, 0.8], [1, 0.2]);

  // Lightbox Modal & QR Modal state
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);

  return (
    <div className="min-h-screen pb-24 space-y-12">
      
      {/* PARALLAX HERO BANNER */}
      <div ref={heroRef} className="relative h-[65vh] min-h-[450px] overflow-hidden flex items-end">
        
        {/* Parallax Background Cover Image */}
        <motion.div
          style={{ y: yHero, scale: scaleHero, opacity: opacityHero }}
          className="absolute inset-0 z-0 bg-slate-950"
        >
          {site.galleryImages && site.galleryImages.length > 0 ? (
            <Image
              src={site.galleryImages[0]}
              alt={site.name}
              fill
              priority
              className="object-cover opacity-50 blur-xs"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-amber-950 via-slate-950 to-emerald-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        </motion.div>

        {/* Floating Header Controls */}
        <div className="absolute top-6 left-4 sm:left-8 right-4 sm:right-8 z-20 flex justify-between items-center max-w-7xl mx-auto">
          <Link href="/wisata-sejarah">
            <Button variant="secondary" size="sm" className="bg-slate-950/80 border-slate-800 backdrop-blur-md">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Portal Sejarah
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowQrModal(true)}
              className="bg-slate-950/80 border-slate-800 backdrop-blur-md text-amber-400"
            >
              <QrCode className="w-4 h-4" /> QR Plakat
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: site.name,
                    text: site.shortDescription,
                    url: window.location.href,
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Link situs sejarah berhasil disalin!');
                }
              }}
              className="bg-slate-950/80 border border-slate-800 backdrop-blur-md text-slate-300"
            >
              <Share2 className="w-4 h-4" /> Bagikan
            </Button>
          </div>
        </div>

        {/* Hero Title & Information Pill */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
            className="space-y-4 max-w-3xl"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500 text-slate-950 shadow-md">
                Titik {site.orderInTrail} Napak Tilas
              </span>
              <Badge variant="amber">{site.subcategory}</Badge>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              {site.name}
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed line-clamp-2">
              {site.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 pt-1">
              <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <MapPin className="w-4 h-4" /> {site.address}
              </span>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a href={site.googleMapsUrl} target="_blank" rel="noreferrer">
                <Button variant="accent" size="md">
                  <Navigation className="w-4 h-4" /> Buka Navigasi Google Maps
                </Button>
              </a>

              <a href="#narasi-sejarah">
                <Button variant="secondary" size="md">
                  <BookOpen className="w-4 h-4 text-amber-400" /> Baca Tuturan Sejarah
                </Button>
              </a>
            </div>
          </motion.div>
        </div>

      </div>

      {/* STICKY ONE-PAGER NAVIGATION BAR */}
      <div className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4 overflow-x-auto py-3 text-xs font-bold text-slate-400">
          <a href="#narasi-sejarah" className="hover:text-amber-400 transition-colors whitespace-nowrap">
            Narasi Adat Desa
          </a>
          <span>•</span>
          <a href="#fakta-sejarah" className="hover:text-amber-400 transition-colors whitespace-nowrap">
            Fakta & Artefak Sejarah
          </a>
          <span>•</span>
          <a href="#peta-rute" className="hover:text-amber-400 transition-colors whitespace-nowrap">
            Peta Rute Spasial
          </a>
          <span>•</span>
          <a href="#galeri-foto" className="hover:text-amber-400 transition-colors whitespace-nowrap">
            Galeri Dokumentasi ({site.galleryImages.length})
          </a>
          <span>•</span>
          <a href="#video-dokumenter" className="hover:text-amber-400 transition-colors whitespace-nowrap">
            Video Dokumenter
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* SECTION D: NARASI SEJARAH VALID LOKAL */}
        <section id="narasi-sejarah" className="scroll-mt-24 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <ScrollText className="w-4 h-4" /> Narasi Kurasi Pemangku Adat & Sesepuh Desa
              </div>
              <CardTitle className="text-2xl">Sejarah & Filosofi {site.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {site.fullNarrative.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* FAKTA KUNCI & ARTEFAK BERSEJARAH */}
        <section id="fakta-sejarah" className="scroll-mt-24 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Highlights Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" /> Poin Fakta Sejarah Kunci
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {site.historicalHighlights.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Key Artifacts Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-400" /> Artefak & Peninggalan Utama
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {site.keyArtifactsOrRelics && site.keyArtifactsOrRelics.length > 0 ? (
                  site.keyArtifactsOrRelics.map((artifact, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      <span className="font-semibold">{artifact}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    Cagar peninggalan alam yang menyatu dengan lingkungan sakral desa.
                  </p>
                )}
              </CardContent>
            </Card>

          </div>
        </section>

        {/* SECTION C: PETA RUTE SPASIAL (LEAFLET HISTORIC TRAIL) */}
        <section id="peta-rute" className="scroll-mt-24 space-y-4">
          <div className="flex justify-between items-end border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
                <Compass className="w-4 h-4" /> Peta Rute Napak Tilas Ziarah
              </div>
              <h2 className="text-2xl font-black text-white">Posisi Geospasial Titik {site.orderInTrail}</h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Lat: {site.latitude.toFixed(4)}, Lng: {site.longitude.toFixed(4)}
            </span>
          </div>

          <HistoricTrailWrapper sites={INITIAL_HERITAGE_SITES} activeSiteId={site.id} />
        </section>

        {/* SECTION D: GALERI FOTO LIGHTBOX */}
        <section id="galeri-foto" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
            <ImageIcon className="w-4 h-4" /> Galeri Foto Sejarah (Supabase Storage)
          </div>
          <h2 className="text-2xl font-black text-white">Dokumentasi Visual Situs & Artefak</h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {site.galleryImages.map((imgUrl, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.03 }}
                onClick={() => setSelectedPhoto(imgUrl)}
                className="relative h-56 rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 cursor-pointer group shadow-lg"
              >
                <Image
                  src={imgUrl}
                  alt={`${site.name} photo ${index + 1}`}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                  Perbesar Foto Artefak
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* SECTION D: INTEGRASI VIDEO DOKUMENTER (0% VPS LOAD) */}
        <section id="video-dokumenter" className="scroll-mt-24 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                <Video className="w-4 h-4" /> Integrated Video Documentary
              </div>
              <CardTitle className="text-xl">Wawancara Eksklusif Sesepuh Desa</CardTitle>
            </CardHeader>
            <CardContent>
              {site.videoUrl ? (
                <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-slate-800">
                  <iframe
                    src={site.videoUrl}
                    title={`Video Dokumenter ${site.name}`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="h-48 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 text-xs">
                  Video dokumenter tuturan lisan sedang disunting oleh tim media desa.
                </div>
              )}
            </CardContent>
          </Card>
        </section>

      </div>

      {/* LIGHTBOX PHOTO DIALOG */}
      <Dialog
        isOpen={!!selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        title="Dokumentasi Visual Situs Sejarah"
      >
        {selectedPhoto && (
          <div className="relative w-full h-[65vh] max-h-[550px] rounded-2xl overflow-hidden bg-slate-950">
            <Image src={selectedPhoto} alt="Zoom Photo" fill className="object-contain" />
          </div>
        )}
      </Dialog>

      {/* QR CODE PLAQUE MODAL */}
      <Dialog
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title="Plakat QR Code Fisik Situs Sejarah"
      >
        <div className="text-center space-y-4 py-2">
          <div className="p-4 bg-white rounded-2xl w-56 h-56 mx-auto flex items-center justify-center border-4 border-amber-500 shadow-2xl">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                site.qrCodeValue
              )}`}
              alt={`QR Code ${site.name}`}
              className="w-full h-full object-contain"
            />
          </div>

          <div>
            <h4 className="font-bold text-white text-base">{site.name}</h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Pasang plakat fisik QR Code ini di batu prasasti situs agar wisatawan dapat langsung memindainya!
            </p>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-left text-xs font-mono text-amber-300 truncate">
            {site.qrCodeValue}
          </div>
        </div>
      </Dialog>

    </div>
  );
}
