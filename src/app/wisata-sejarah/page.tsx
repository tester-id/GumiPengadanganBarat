'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_HERITAGE_SITES } from '@/lib/heritage-data';
import { HeritageSite } from '@/lib/types';
import HistoricTrailWrapper from '@/components/map/HistoricTrailWrapper';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { fadeUpVariant, staggerContainerVariant } from '@/lib/motion';
import {
  ScrollText,
  MapPin,
  QrCode,
  ArrowRight,
  Sparkles,
  Compass,
  Navigation,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

export default function WisataSejarahPortalPage() {
  const [selectedQrSite, setSelectedQrSite] = useState<HeritageSite | null>(null);
  const [sites, setSites] = useState<HeritageSite[]>(INITIAL_HERITAGE_SITES);

  useEffect(() => {
    const fetchHeritageFromSupabase = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('heritage_sites')
          .select('*')
          .order('order_in_trail', { ascending: true });

        if (!error && data && data.length > 0) {
          const mapped: HeritageSite[] = data.map((item: any) => ({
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
            galleryImages: item.image_url ? [item.image_url] : ['https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80'],
            videoUrl: item.video_url,
            qrCodeValue: `https://gumipengadanganbarat.desa.id/wisata-sejarah/${item.slug}`,
          }));
          setSites(mapped);
        }
      } catch (e) {
        console.warn('Fallback to local heritage data:', e);
      }
    };

    fetchHeritageFromSupabase();
  }, []);

  const sortedSites = [...sites].sort((a, b) => a.orderInTrail - b.orderInTrail);

  return (
    <div className="space-y-16 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* PARALLAX HERO - WISATA SEJARAH BERBASIS IT */}
      <section className="relative rounded-3xl overflow-hidden glass-panel p-8 sm:p-14 border border-amber-500/30 text-center space-y-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-950/90 border border-amber-700/80 text-amber-300 text-xs font-semibold shadow-xl backdrop-blur-md">
            <ScrollText className="w-4 h-4 text-amber-400" />
            <span>Destinasi Wisata Sejarah & Religi Berbasis IT Desa</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Napak Tilas Sejarah & Religi{' '}
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 bg-clip-text text-transparent">
              Gumi Pengadangan Barat
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Transformasi situs religi konvensional menjadi destinasi wisata sejarah berbasis teknologi informasi. Jelajahi 5 titik ziarah bersejarah lengkap dengan narasi otentik riset bersama sesepuh desa dan fitur Peta Rute Historic Trail.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a href="#historic-trail">
              <Button variant="accent" size="md">
                <Compass className="w-4 h-4" /> Lihat Peta Rute Ziarah ({sortedSites.length} Titik)
              </Button>
            </a>

            <a href="#daftar-situs">
              <Button variant="secondary" size="md">
                <BookOpen className="w-4 h-4 text-amber-400" /> Baca Narasi Sejarah
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* SECTION C: HISTORIC TRAIL MAP */}
      <section id="historic-trail" className="scroll-mt-24 space-y-4">
        <HistoricTrailWrapper sites={sortedSites} />
      </section>

      {/* QR CODE PHYSICAL PLAQUE INFORMATION BANNER */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <QrCode className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">Pindaian QR Code Plakat Fisik di Lokasi Situs</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Setiap situs sejarah dilengkapi plakat fisik QR Code. Wisatawan yang memindai QR Code di lokasi fisik akan langsung terhubung ke halaman informasi audio/visual imersif ini tanpa hambatan.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="amber" className="text-xs py-1.5 px-3">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> 100% IT-Integrated
            </Badge>
          </div>
        </div>
      </section>

      {/* KRONOLOGI & NARRATIVE CARDS GRID */}
      <section id="daftar-situs" className="scroll-mt-24 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> Narasi Otentik Pemangku Adat
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {sortedSites.length} Destinasi Situs Bersejarah Desa Pengadangan Barat
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Diurutkan berdasarkan tata urutan ziarah tradisi leluhur masyarakat desa.
            </p>
          </div>
        </div>

        <motion.div
          variants={staggerContainerVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {sortedSites.map((site) => (
            <motion.div key={site.id} variants={fadeUpVariant}>
              <Card className="h-full flex flex-col justify-between group hover:border-amber-500/40">
                <div className="space-y-4">
                  {/* Image Cover */}
                  <div className="relative w-full h-48 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
                    <Image
                      src={site.galleryImages[0] || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80'}
                      alt={site.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 z-10">
                      <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-500 text-slate-950 shadow-md">
                        Titik {site.orderInTrail} Ziarah
                      </span>
                    </div>
                  </div>

                  {/* Header Title & Subcategory */}
                  <CardHeader className="p-0 border-none space-y-1">
                    <span className="text-[11px] text-amber-400 font-bold uppercase tracking-wider">
                      {site.subcategory}
                    </span>
                    <CardTitle className="text-lg group-hover:text-amber-400 transition-colors">
                      {site.name}
                    </CardTitle>
                  </CardHeader>

                  {/* Narrative excerpt */}
                  <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                    {site.shortDescription}
                  </p>

                  {/* Highlights list */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                    {site.historicalHighlights?.slice(0, 2).map((item, idx) => (
                      <div key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                  <Link href={`/wisata-sejarah/${site.slug}`} className="flex-1">
                    <Button variant="accent" size="sm" className="w-full justify-center">
                      Baca Narasi Lengkap <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSelectedQrSite(site)}
                    className="p-2 bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-amber-400 rounded-xl transition-colors"
                    title="Tampilkan QR Code Plakat"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>

                  <a
                    href={site.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-emerald-400 rounded-xl transition-colors"
                    title="Buka Navigasi Google Maps"
                  >
                    <Navigation className="w-4 h-4" />
                  </a>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* QR CODE MODAL */}
      <Dialog
        isOpen={!!selectedQrSite}
        onClose={() => setSelectedQrSite(null)}
        title="Plakat Digital QR Code Situs Sejarah"
      >
        {selectedQrSite && (
          <div className="text-center space-y-4 py-2">
            <div className="p-4 bg-white rounded-2xl w-56 h-56 mx-auto flex items-center justify-center border-4 border-amber-500 shadow-2xl">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                  selectedQrSite.qrCodeValue
                )}`}
                alt={`QR Code ${selectedQrSite.name}`}
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h4 className="font-bold text-white text-base">{selectedQrSite.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Cetak plakat QR Code ini dan pasang di prasasti fisik area situs.
              </p>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-left text-xs font-mono text-amber-300 truncate">
              {selectedQrSite.qrCodeValue}
            </div>
          </div>
        )}
      </Dialog>

    </div>
  );
}
