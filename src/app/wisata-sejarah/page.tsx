import React from 'react';
import type { Metadata } from 'next';
import { BookOpen, CheckCircle2, Compass, Landmark, QrCode, ScrollText, Sparkles } from 'lucide-react';
import HistoricTrailWrapper from '@/components/map/HistoricTrailWrapper';
import HeritageSiteGrid from '@/components/heritage/HeritageSiteGrid';
import EmptyState from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getHeritageTrail } from '@/lib/data/queries';
import { REVALIDATE_SECONDS } from '@/lib/supabase/public';

/**
 * Portal wisata sejarah & religi - the trail overview.
 *
 * Server-rendered: the narrative excerpts and the site list are the content,
 * and they should be in the HTML for both the visitor and for search engines.
 * Only the trail map (Leaflet) and the QR dialog ship JavaScript, and both are
 * deferred until they are needed.
 */
export const revalidate = REVALIDATE_SECONDS;

export const metadata: Metadata = {
  title: 'Portal Wisata Sejarah & Religi',
  description:
    'Napak tilas situs sejarah dan religi Desa Pengadangan Barat, Lombok Timur: peta rute ziarah kronologis, narasi otentik pemangku adat, dan plakat QR Code di setiap situs.',
  alternates: { canonical: '/wisata-sejarah' },
};

export default async function WisataSejarahPortalPage() {
  const sites = await getHeritageTrail();

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <section className="glass-panel relative space-y-6 overflow-hidden rounded-3xl border border-amber-500/30 p-8 text-center sm:p-14">
        <div
          className="ambient-glow pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="ambient-glow pointer-events-none absolute bottom-0 left-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-700/80 bg-amber-950/90 px-4 py-2 text-xs font-semibold text-amber-300 shadow-xl">
            <ScrollText className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Destinasi Wisata Sejarah &amp; Religi Berbasis TI</span>
          </div>

          <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            Napak Tilas Sejarah &amp; Religi{' '}
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 bg-clip-text text-transparent">
              Gumi Pengadangan Barat
            </span>
          </h1>

          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Transformasi situs religi konvensional menjadi destinasi wisata sejarah berbasis
            teknologi informasi. Jelajahi titik-titik ziarah bersejarah lengkap dengan narasi
            otentik hasil riset bersama sesepuh desa dan fitur Peta Rute Historic Trail.
          </p>

          {sites.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a href="#historic-trail">
                <Button variant="accent" size="md">
                  <Compass className="h-4 w-4" aria-hidden="true" /> Lihat Peta Rute Ziarah (
                  {sites.length} Titik)
                </Button>
              </a>
              <a href="#daftar-situs">
                <Button variant="secondary" size="md">
                  <BookOpen className="h-4 w-4 text-amber-400" aria-hidden="true" /> Baca Narasi
                  Sejarah
                </Button>
              </a>
            </div>
          )}
        </div>
      </section>

      {sites.length === 0 ? (
        <EmptyState
          icon={<Landmark className="h-7 w-7" aria-hidden="true" />}
          title="Situs sejarah belum dipublikasikan"
          description="Rute ziarah dan narasi sejarah akan tampil di sini setelah pengelola desa mempublikasikan data situs melalui portal admin."
        />
      ) : (
        <>
          <section id="historic-trail" className="scroll-mt-24 space-y-4">
            <HistoricTrailWrapper sites={sites} />
          </section>

          <section className="glass-panel space-y-4 rounded-3xl border border-slate-800 p-6 sm:p-8">
            <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                  <QrCode className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Pindaian QR Code Plakat Fisik di Lokasi Situs
                  </h2>
                  <p className="mt-1 max-w-xl text-xs text-slate-400">
                    Setiap situs sejarah dilengkapi plakat fisik QR Code. Wisatawan yang memindai QR
                    Code di lokasi akan langsung terhubung ke halaman informasi imersif situs
                    tersebut.
                  </p>
                </div>
              </div>

              <Badge variant="amber" className="px-3 py-1.5 text-xs">
                <CheckCircle2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" /> Terintegrasi TI
              </Badge>
            </div>
          </section>

          <section id="daftar-situs" className="scroll-mt-24 space-y-8">
            <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-800 pb-4 md:flex-row md:items-end">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                  <Sparkles className="h-4 w-4" aria-hidden="true" /> Narasi Otentik Pemangku Adat
                </div>
                <h2 className="text-2xl font-black text-white sm:text-3xl">
                  {sites.length} Destinasi Situs Bersejarah Desa Pengadangan Barat
                </h2>
                <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                  Diurutkan berdasarkan tata urutan ziarah tradisi leluhur masyarakat desa.
                </p>
              </div>
            </div>

            <HeritageSiteGrid sites={sites} />
          </section>
        </>
      )}
    </div>
  );
}
