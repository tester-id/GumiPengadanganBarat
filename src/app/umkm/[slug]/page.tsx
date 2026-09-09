import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Facebook,
  Globe,
  ImageIcon,
  Instagram,
  MapPin,
  Navigation,
  Phone,
  ShoppingBag,
  Sparkles,
  Store,
  Video,
  Youtube,
} from 'lucide-react';
import MapWrapper from '@/components/map/MapWrapper';
import ProductCard from '@/components/katalog/ProductCard';
import GalleryLightbox from '@/components/detail/GalleryLightbox';
import ParallaxBanner from '@/components/detail/ParallaxBanner';
import ShareButton from '@/components/detail/ShareButton';
import VideoEmbed from '@/components/detail/VideoEmbed';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { REVALIDATE_SECONDS } from '@/lib/supabase/public';
import {
  getCommodityBySlug,
  getCommoditySlugs,
  getProductsByUmkmId,
} from '@/lib/data/queries';

/**
 * `/umkm/[slug]` - the portal detail page named in ARCHITECTURE.md section E.
 *
 * The route segment is `[slug]`, not `[id]`. That mattered: the old
 * `/histories/[slug]` route re-exported this page's component, which read
 * `params.id`, so on `/histories/...` the id was `undefined` and every scanned
 * QR code silently rendered whichever record happened to be first in the array.
 *
 * Server-rendered and pre-built per slug, so a visitor standing in front of the
 * shop with one bar of signal gets HTML from the edge cache rather than an
 * empty shell plus two Supabase round trips.
 */
export const revalidate = REVALIDATE_SECONDS;
/** A slug published after the last build still renders, then gets cached. */
export const dynamicParams = true;

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await getCommoditySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const umkm = await getCommodityBySlug(params.slug);
  if (!umkm) return { title: 'UMKM tidak ditemukan' };

  const description =
    umkm.description ??
    `Profil ${umkm.name} milik ${umkm.ownerName} di Desa Pengadangan Barat, Lombok Timur.`;

  return {
    title: umkm.name,
    description,
    alternates: { canonical: `/umkm/${umkm.slug}` },
    openGraph: {
      title: umkm.name,
      description,
      images: umkm.galleryImages?.[0] ? [umkm.galleryImages[0]] : undefined,
    },
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  AGRICULTURE: 'Pertanian & Perkebunan',
  CRAFTS: 'Kerajinan & Tenun',
  CULINARY: 'Kuliner & Olahan',
  SERVICES: 'Jasa & Bengkel',
  LIVESTOCK: 'Peternakan',
  HERITAGE: 'Wisata Sejarah & Religi',
};

export default async function UmkmDetailPage({ params }: PageProps) {
  const umkm = await getCommodityBySlug(params.slug);
  // 404 rather than falling back to the first record in a seed array, which is
  // what the previous page did - it showed a real, unrelated business under the
  // wrong URL.
  if (!umkm) notFound();

  const products = await getProductsByUmkmId(umkm.id);
  const gallery = umkm.galleryImages ?? [];
  const social = umkm.socialLinks ?? {};
  const hasSocial = Boolean(social.instagram || social.youtube || social.facebook || social.tiktok);

  const waUrl = `https://wa.me/${umkm.phoneNumber}?text=${encodeURIComponent(
    `Halo ${umkm.ownerName} (${umkm.name}), saya melihat profil usaha Anda di Portal GIS Pengadangan Barat. Saya bermaksud menanyakan produk/komoditas Anda.`
  )}`;

  const googleMapsTarget =
    umkm.googleMapsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${umkm.latitude},${umkm.longitude}`;

  return (
    <div className="min-h-screen space-y-12 pb-24">
      <ParallaxBanner
        imageUrl={gallery[0]}
        alt={umkm.name}
        topBar={
          <>
            <Link href="/">
              <Button variant="secondary" size="sm" className="border-slate-800 bg-slate-950/80">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Beranda
              </Button>
            </Link>
            <ShareButton
              title={umkm.name}
              text={umkm.description ?? undefined}
              label="Bagikan Profil"
            />
          </>
        }
      >
        <div className="mx-auto w-full max-w-7xl space-y-4 px-4 pb-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge category={umkm.category}>{CATEGORY_LABELS[umkm.category]}</Badge>
            {umkm.establishedYear && (
              <span className="rounded-full border border-slate-800 bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-slate-300">
                Berdiri sejak {umkm.establishedYear}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            {umkm.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300 sm:text-sm">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
              <Store className="h-4 w-4" aria-hidden="true" /> Pemilik: {umkm.ownerName}
            </span>
            {umkm.address && (
              <span className="flex items-center gap-1.5 text-slate-400">
                <MapPin className="h-4 w-4 text-rose-400" aria-hidden="true" /> {umkm.address}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <a href={waUrl} target="_blank" rel="noreferrer">
              <Button variant="primary" size="md">
                <Phone className="h-4 w-4" aria-hidden="true" /> Hubungi WhatsApp Penjual
              </Button>
            </a>
            {googleMapsTarget && (
              <a href={googleMapsTarget} target="_blank" rel="noreferrer">
                <Button variant="accent" size="md">
                  <Navigation className="h-4 w-4" aria-hidden="true" /> Navigasi Google Maps
                </Button>
              </a>
            )}
            {products.length > 0 && (
              <a href="#katalog-produk">
                <Button variant="secondary" size="md">
                  <ShoppingBag className="h-4 w-4 text-amber-400" aria-hidden="true" /> Lihat Katalog
                  ({products.length})
                </Button>
              </a>
            )}
          </div>
        </div>
      </ParallaxBanner>

      {/* Anchor nav: plain links, no JavaScript. `overscroll-behavior-x` keeps a
          sideways swipe here from triggering the browser's back gesture. */}
      <nav
        aria-label="Navigasi bagian halaman"
        className="sticky top-0 z-40 border-y border-slate-800/80 bg-slate-950/95"
      >
        <div className="scroll-rail mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-3 text-xs font-bold text-slate-400 sm:px-6 lg:px-8">
          <a href="#overview" className="whitespace-nowrap py-1 transition-colors hover:text-emerald-400">
            Overview
          </a>
          <a href="#lokasi-gis" className="whitespace-nowrap py-1 transition-colors hover:text-emerald-400">
            Peta Geospasial
          </a>
          <a href="#galeri" className="whitespace-nowrap py-1 transition-colors hover:text-emerald-400">
            Galeri ({gallery.length})
          </a>
          <a href="#media-sosial" className="whitespace-nowrap py-1 transition-colors hover:text-emerald-400">
            Media &amp; Sosial
          </a>
          <a href="#katalog-produk" className="whitespace-nowrap py-1 transition-colors hover:text-emerald-400">
            Produk ({products.length})
          </a>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        <section id="overview" className="scroll-mt-24 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Profil Komoditas Desa
              </div>
              <CardTitle>Tentang {umkm.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {umkm.description ?? 'Komoditas lokal unggulan warga Desa Pengadangan Barat.'}
              </p>

              <div className="grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-4 text-xs sm:grid-cols-3">
                <InfoTile label="Pemilik Usaha" value={umkm.ownerName} valueClass="text-white" />
                <InfoTile
                  label="Jam Operasional"
                  value={umkm.operatingHours ?? 'Hubungi pemilik'}
                  valueClass="text-amber-400"
                  icon={<Clock className="h-3.5 w-3.5" aria-hidden="true" />}
                />
                <InfoTile
                  label="Status Data Desa"
                  value="Terverifikasi & dipublikasikan"
                  valueClass="text-emerald-400"
                  icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="lokasi-gis" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Globe className="h-4 w-4" aria-hidden="true" /> Geospasial OpenStreetMap
              </div>
              <h2 className="text-2xl font-black text-white">Lokasi Titik Fisik UMKM</h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-slate-400">
                {umkm.latitude.toFixed(5)}, {umkm.longitude.toFixed(5)}
              </span>
              {googleMapsTarget && (
                <a
                  href={googleMapsTarget}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20"
                >
                  <Navigation className="h-3 w-3" aria-hidden="true" /> Petunjuk Arah Google Maps
                </a>
              )}
            </div>
          </div>

          <MapWrapper
            commodities={[umkm]}
            center={[umkm.latitude, umkm.longitude]}
            zoom={16}
          />
        </section>

        <section id="galeri" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <ImageIcon className="h-4 w-4" aria-hidden="true" /> Media &amp; Dokumentasi Usaha
          </div>
          <h2 className="text-2xl font-black text-white">Galeri Foto Produk &amp; Dokumentasi</h2>
          <GalleryLightbox images={gallery} altPrefix={umkm.name} />
        </section>

        <section id="media-sosial" className="scroll-mt-24 space-y-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
            <Video className="h-4 w-4" aria-hidden="true" /> Media Digital &amp; Jejaring Sosial
          </div>
          <h2 className="text-2xl font-black text-white">
            Video Dokumentasi &amp; Akun Sosial Media
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Video className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Video Profil Usaha
                </CardTitle>
              </CardHeader>
              <CardContent>
                {umkm.videoUrl ? (
                  <VideoEmbed url={umkm.videoUrl} title={`Video Profil ${umkm.name}`} />
                ) : (
                  <div className="flex h-44 items-center justify-center rounded-2xl border border-slate-800 bg-slate-950 text-xs text-slate-500">
                    Video profil resmi belum diunggah.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ExternalLink className="h-4 w-4 text-amber-400" aria-hidden="true" /> Akun Sosial
                  Media
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {hasSocial ? (
                  <>
                    <SocialLink
                      href={social.instagram}
                      label="Instagram Resmi"
                      icon={<Instagram className="h-4 w-4 text-rose-400" aria-hidden="true" />}
                    />
                    <SocialLink
                      href={social.youtube}
                      label="Channel YouTube"
                      icon={<Youtube className="h-4 w-4 text-red-500" aria-hidden="true" />}
                    />
                    <SocialLink
                      href={social.facebook}
                      label="Halaman Facebook"
                      icon={<Facebook className="h-4 w-4 text-blue-400" aria-hidden="true" />}
                    />
                    <SocialLink
                      href={social.tiktok}
                      label="Akun TikTok"
                      icon={<Video className="h-4 w-4 text-slate-200" aria-hidden="true" />}
                    />
                  </>
                ) : (
                  <p className="py-4 text-center text-xs text-slate-500">
                    Belum ada tautan media sosial yang ditautkan.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="katalog-produk" className="scroll-mt-24 space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" /> Katalog Komoditas Langsung
            </div>
            <h2 className="text-2xl font-black text-white">
              Produk yang Dijual oleh {umkm.name} ({products.length})
            </h2>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="space-y-2 py-10 text-center text-slate-400">
                <ShoppingBag className="mx-auto h-8 w-8 text-slate-600" aria-hidden="true" />
                <p className="text-sm font-semibold text-white">
                  Belum ada produk terdaftar untuk UMKM ini.
                </p>
                <p className="text-xs text-slate-500">
                  Hubungi langsung via WhatsApp untuk menanyakan ketersediaan komoditas.
                </p>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function InfoTile({
  label,
  value,
  valueClass,
  icon,
}: {
  label: string;
  value: string;
  valueClass: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="space-y-1 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
      <span className="block font-medium text-slate-500">{label}</span>
      <span className={`flex items-center gap-1 text-sm font-bold ${valueClass}`}>
        {icon}
        {value}
      </span>
    </div>
  );
}

function SocialLink({
  href,
  label,
  icon,
}: {
  href?: string;
  label: string;
  icon: React.ReactNode;
}) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group flex min-h-[48px] items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-200 transition-colors hover:bg-slate-900"
    >
      <span className="flex items-center gap-2 font-semibold">
        {icon} {label}
      </span>
      <ExternalLink
        className="h-3.5 w-3.5 text-slate-500 group-hover:text-emerald-400"
        aria-hidden="true"
      />
    </a>
  );
}
