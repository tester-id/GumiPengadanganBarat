import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  ImageIcon,
  MapPin,
  Navigation,
  ScrollText,
  Video,
} from 'lucide-react';
import GalleryLightbox from '@/components/detail/GalleryLightbox';
import ParallaxBanner from '@/components/detail/ParallaxBanner';
import ShareButton from '@/components/detail/ShareButton';
import VideoEmbed from '@/components/detail/VideoEmbed';
import QrPlaqueLauncher from '@/components/heritage/QrPlaqueLauncher';
import HistoricTrailWrapper from '@/components/map/HistoricTrailWrapper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getHeritageBySlug, getHeritageSlugs, getHeritageTrail } from '@/lib/data/queries';
import { REVALIDATE_SECONDS } from '@/lib/data/queries';

/**
 * `/histories/[slug]` - the QR-code landing page from ARCHITECTURE.md section E.
 *
 * This route previously consisted of a single line:
 *
 *     export default HeritageSiteDetailPage;   // re-exported from wisata-sejarah/[id]
 *
 * The re-exported component read `useParams().id`, which does not exist on a
 * `[slug]` route, so it fell through to `INITIAL_HERITAGE_SITES[0]`. Every
 * physical plaque in the village, whatever site it was mounted at, opened the
 * same hard-coded record. It is now a real page that resolves its own slug.
 *
 * Statically generated per site: a wisatawan standing at a prasasti in the
 * village gets the page from the CDN edge, not from a cold Supabase query.
 */
export const revalidate = REVALIDATE_SECONDS;
export const dynamicParams = true;

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await getHeritageSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const site = await getHeritageBySlug(params.slug);
  if (!site) return { title: 'Situs sejarah tidak ditemukan' };

  return {
    title: site.name,
    description: site.shortDescription,
    alternates: { canonical: `/histories/${site.slug}` },
    openGraph: {
      title: site.name,
      description: site.shortDescription,
      images: site.galleryImages?.[0] ? [site.galleryImages[0]] : undefined,
    },
  };
}

export default async function HeritageSiteDetailPage({ params }: PageProps) {
  const site = await getHeritageBySlug(params.slug);
  if (!site) notFound();

  // The trail map needs every stop to draw the route, not just this one.
  const trail = await getHeritageTrail();

  /* The narrative is authored as plain text with blank-line paragraph breaks
     (see cleanMultiline in src/lib/validation.ts), so splitting on blank lines
     is the correct rendering. Never dangerouslySetInnerHTML here: this text is
     typed into a textarea by a village admin and stored verbatim. */
  const paragraphs = site.fullNarrative
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const nextStop = trail.find((stop) => stop.orderInTrail === site.orderInTrail + 1);
  const previousStop = trail.find((stop) => stop.orderInTrail === site.orderInTrail - 1);

  return (
    <div className="min-h-screen space-y-12 pb-24">
      <ParallaxBanner
        imageUrl={site.imageUrl || site.galleryImages?.[0]}
        alt={site.name}
        fallbackGradient="from-amber-950 via-slate-950 to-emerald-950"
        topBar={
          <>
            <Link href="/wisata-sejarah">
              <Button variant="secondary" size="sm" className="border-slate-800 bg-slate-950/80">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Portal Sejarah
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <QrPlaqueLauncher siteName={site.name} value={site.qrCodeValue} />
              <ShareButton title={site.name} text={site.shortDescription} />
            </div>
          </>
        }
      >
        <div className="mx-auto w-full max-w-7xl space-y-4 px-4 pb-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="amber">Titik {site.orderInTrail} Ziarah</Badge>
            <Badge variant="slate">{site.subcategory}</Badge>
          </div>

          <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            {site.name}
          </h1>

          <p className="max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {site.shortDescription}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {site.googleMapsUrl && (
              <a href={site.googleMapsUrl} target="_blank" rel="noreferrer">
                <Button variant="accent" size="md">
                  <Navigation className="h-4 w-4" aria-hidden="true" /> Navigasi ke Lokasi
                </Button>
              </a>
            )}
            <a href="#narasi">
              <Button variant="secondary" size="md">
                <BookOpen className="h-4 w-4 text-amber-400" aria-hidden="true" /> Baca Narasi
              </Button>
            </a>
          </div>
        </div>
      </ParallaxBanner>

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        <section id="narasi" className="scroll-mt-24 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <ScrollText className="h-4 w-4" aria-hidden="true" /> Narasi Sejarah Pemangku Adat
              </div>
              <CardTitle>Kisah {site.name}</CardTitle>
            </CardHeader>
            <CardContent>
              {/* max-w-prose: a full-width 1280 px line of body text is
                  unreadable, and on a phone the constraint costs nothing. */}
              <div className="max-w-prose space-y-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                {paragraphs.length > 0 ? (
                  paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
                ) : (
                  <p className="text-slate-500">Narasi lengkap belum tersedia.</p>
                )}
              </div>

              {site.address && (
                <p className="flex items-start gap-2 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>{site.address}</span>
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        {site.galleryImages && site.galleryImages.length > 0 && (
          <section id="galeri" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <ImageIcon className="h-4 w-4" aria-hidden="true" /> Galeri Foto Sejarah
            </div>
            <h2 className="text-2xl font-black text-white">Dokumentasi Visual Situs</h2>
            <GalleryLightbox images={site.galleryImages} altPrefix={site.name} />
          </section>
        )}

        {site.videoUrl && (
          <section id="video" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Video className="h-4 w-4" aria-hidden="true" /> Video Dokumenter
            </div>
            <h2 className="text-2xl font-black text-white">
              Wawancara Eksklusif Pemangku Adat Desa
            </h2>
            <div className="max-w-3xl">
              <VideoEmbed url={site.videoUrl} title={`Video dokumenter ${site.name}`} />
            </div>
          </section>
        )}

        <section id="rute" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <Compass className="h-4 w-4" aria-hidden="true" /> Posisi dalam Rute Ziarah
          </div>
          <h2 className="text-2xl font-black text-white">Peta Rute Napak Tilas</h2>
          <HistoricTrailWrapper sites={trail} activeSiteId={site.id} />
        </section>

        {(previousStop || nextStop) && (
          <nav
            aria-label="Navigasi titik ziarah"
            className="grid grid-cols-1 gap-4 border-t border-slate-800 pt-8 sm:grid-cols-2"
          >
            {previousStop ? (
              <Link
                href={`/histories/${previousStop.slug}`}
                className="glass-card rounded-2xl p-4 transition-colors hover:border-amber-500/40"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Titik {previousStop.orderInTrail} sebelumnya
                </span>
                <span className="mt-1 block font-bold text-white">{previousStop.name}</span>
              </Link>
            ) : (
              <div />
            )}

            {nextStop && (
              <Link
                href={`/histories/${nextStop.slug}`}
                className="glass-card rounded-2xl p-4 text-right transition-colors hover:border-amber-500/40 sm:col-start-2"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Titik {nextStop.orderInTrail} berikutnya
                </span>
                <span className="mt-1 block font-bold text-white">{nextStop.name}</span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
