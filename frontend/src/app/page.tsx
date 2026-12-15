import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Globe,
  Landmark,
  ScrollText,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import ParallaxHero from '@/components/home/ParallaxHero';
import VillageReviewsMarquee from '@/components/home/VillageReviewsMarquee';
import MapWrapper from '@/components/map/MapWrapper';
import ProductCard from '@/components/katalog/ProductCard';
import ProductionTrendSection from '@/components/stats/ProductionTrendSection';
import EmptyState from '@/components/ui/EmptyState';
import { REVALIDATE_SECONDS } from '@/lib/data/queries';
import { VILLAGE_CENTER, VILLAGE_DEFAULT_ZOOM } from '@/lib/env';
import {
  getDusunProduction,
  getHeritageTrail,
  getProductionRecords,
  getPublishedCommodities,
  getPublishedProducts,
} from '@/lib/data/queries';

/**
 * Homepage - a Server Component.
 *
 * It used to be `'use client'` end to end: the browser downloaded an empty
 * shell, hydrated React, then issued three Supabase queries from the phone
 * before anything real appeared. On a village 3G connection that is four
 * sequential round trips before first meaningful paint, and the data arrived
 * over the *client* Supabase library, so its bundle was on the critical path too.
 *
 * Now the queries run on the server, in parallel, and the result is cached as
 * static HTML for `REVALIDATE_SECONDS`. The phone receives finished markup;
 * only the hero animation, the map and the charts ship JavaScript, and the
 * latter two are viewport-gated.
 */
export const revalidate = REVALIDATE_SECONDS;

/** How many cards the homepage previews before linking to the full page. */
const HOME_PRODUCT_LIMIT = 8;
const HOME_HERITAGE_LIMIT = 5;

export default async function HomePage() {
  // Promise.all, not sequential awaits: five independent queries against the
  // same Postgres instance should cost one round trip's worth of latency.
  const [commodities, products, heritageSites, productionRecords, dusunProduction] =
    await Promise.all([
      getPublishedCommodities(),
      getPublishedProducts(HOME_PRODUCT_LIMIT),
      getHeritageTrail(),
      getProductionRecords(),
      getDusunProduction(),
    ]);

  return (
    <div className="space-y-16 pb-20">
      <ParallaxHero
        totalUmkms={commodities.length}
        totalProducts={products.length}
        totalHeritageSites={heritageSites.length}
      />

      {/* ---------------- Wisata sejarah & religi ---------------- */}
      <section
        id="wisata-sejarah-home"
        className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8"
      >
        <SectionHeader
          eyebrow="Destinasi Wisata Sejarah & Religi Berbasis TI"
          eyebrowIcon={<Landmark className="h-4 w-4" aria-hidden="true" />}
          eyebrowTone="amber"
          title={`Napak Tilas ${heritageSites.length} Situs Bersejarah Pengadangan Barat`}
          description="Mengubah situs religi konvensional menjadi destinasi wisata sejarah berbasis teknologi informasi & peta ziarah presisi."
          action={
            heritageSites.length > 0 ? (
              <Link
                href="/wisata-sejarah"
                className="group inline-flex items-center gap-1 py-1 text-xs font-bold text-amber-400 hover:text-amber-300"
              >
                Jelajahi Portal Wisata Sejarah
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            ) : null
          }
        />

        {heritageSites.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {heritageSites.slice(0, HOME_HERITAGE_LIMIT).map((site) => {
              const coverImage = site.imageUrl || site.galleryImages?.[0];
              return (
                <Link
                  key={site.id}
                  href={`/histories/${site.slug}`}
                  className="glass-card group flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-500/20 transition-colors hover:border-amber-400/60"
                >
                  <div className="relative h-32 w-full overflow-hidden bg-slate-900 sm:h-36">
                    {coverImage ? (
                      <Image
                        src={coverImage}
                        alt={site.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        loading="lazy"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-600">
                        <Landmark className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                    <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-xs font-black text-slate-950 shadow-lg">
                      {site.orderInTrail}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-2 p-4">
                    <div>
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-amber-400">
                        Titik {site.orderInTrail} Ziarah
                      </span>
                      <h3 className="line-clamp-2 text-sm font-bold text-white transition-colors group-hover:text-amber-300">
                        {site.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                        {site.shortDescription}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] font-semibold text-amber-400">
                      <span>Baca Narasi</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Landmark className="h-7 w-7" aria-hidden="true" />}
            title="Situs sejarah belum dipublikasikan"
            description="Narasi dan titik ziarah akan tampil di sini setelah pengelola desa mempublikasikan datanya melalui portal admin."
          />
        )}
      </section>

      {/* ---------------- Peta GIS ---------------- */}
      <section id="gis-map" className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Peta GIS Geospasial Presisi"
          eyebrowIcon={<Globe className="h-4 w-4" aria-hidden="true" />}
          eyebrowTone="emerald"
          title={`Peta Interaktif Komoditas & UMKM Desa (${commodities.length} Lokasi)`}
          description="Ketuk pin penanda berwarna untuk melihat detail komoditas, nama pemilik, dan kontak WhatsApp. Perkecil peta untuk melihat kluster sebaran lahan per wilayah."
        />

        {commodities.length > 0 ? (
          <MapWrapper
            commodities={commodities}
            dusunProduction={dusunProduction}
            center={[VILLAGE_CENTER.lat, VILLAGE_CENTER.lng]}
            zoom={VILLAGE_DEFAULT_ZOOM}
          />
        ) : (
          <EmptyState
            icon={<Globe className="h-7 w-7" aria-hidden="true" />}
            title="Belum ada titik UMKM yang dipublikasikan"
            description="Peta akan menampilkan pin lokasi setelah data UMKM dipublikasikan dari portal admin desa."
          />
        )}
      </section>

      {/* ---------------- Tren produksi ---------------- */}
      <section id="tren-produksi" className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Histori & Tren Produksi Komoditas"
          eyebrowIcon={<TrendingUp className="h-4 w-4" aria-hidden="true" />}
          eyebrowTone="teal"
          title="Validitas Data Panen Tahunan Desa"
          description="Volume panen tahunan per komoditas dan kelompok tani, sebagai dasar verifikasi bagi calon mitra dan investor sebelum melakukan kontrak kerja sama."
        />
        <ProductionTrendSection records={productionRecords} />
      </section>

      {/* ---------------- E-Katalog ---------------- */}
      <section id="katalog" className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="E-Katalog Produk Desa"
          eyebrowIcon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}
          eyebrowTone="amber"
          title="Produk Unggulan Hasil Panen & Kerajinan Desa"
          description="Beli langsung dari petani dan pengrajin lokal tanpa perantara biaya tambahan."
          action={
            products.length > 0 ? (
              <Link
                href="/katalog"
                className="group inline-flex items-center gap-1 py-1 text-xs font-bold text-emerald-400 hover:text-emerald-300"
              >
                Lihat Semua Produk
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            ) : null
          }
        />

        {products.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<ShoppingBag className="h-7 w-7" aria-hidden="true" />}
            title="Katalog masih kosong"
            description="Produk UMKM akan tampil di sini setelah pengelola desa mempublikasikannya."
          />
        )}
      </section>

      {/* ---------------- Komitmen desa ---------------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden rounded-3xl border border-emerald-500/20 p-8 sm:p-12">
          <div
            className="ambient-glow pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 md:grid-cols-2">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-800 bg-emerald-950 px-3 py-1 text-xs font-bold text-emerald-400">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Komitmen Berkelanjutan Desa
              </div>
              <h2 className="text-2xl font-black text-white sm:text-3xl">
                Mendorong Kemandirian Ekonomi, Wisata &amp; Digitalisasi Desa
              </h2>
              <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                Pemerintah Desa Pengadangan Barat berkomitmen memfasilitasi pelestarian sejarah
                religi berbasis TI dan memfasilitasi pelaku UMKM lokal melalui pemetaan geospasial
                presisi.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <ValueCard
                icon={<Compass className="h-4 w-4" aria-hidden="true" />}
                tone="text-emerald-400"
                title="Pemetaan Presisi"
                body="Titik koordinat akurat memudahkan pembeli & peziarah menemukan lokasi fisik."
              />
              <ValueCard
                icon={<ScrollText className="h-4 w-4" aria-hidden="true" />}
                tone="text-amber-400"
                title="Wisata Sejarah TI"
                body="Pengembangan wisata sejarah & religi interaktif berbasis teknologi informasi."
              />
              <ValueCard
                icon={<TrendingUp className="h-4 w-4" aria-hidden="true" />}
                tone="text-teal-400"
                title="Pemberdayaan UMKM"
                body="Meningkatkan omzet dan jangkauan pemasaran produk unggulan warga."
              />
              <ValueCard
                icon={<Globe className="h-4 w-4" aria-hidden="true" />}
                tone="text-purple-400"
                title="Portal Terpadu"
                body="Informasi publik komoditas & cagar budaya yang dapat diakses kapan saja."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Evaluasi Pengguna (Marquee) ---------------- */}
      <VillageReviewsMarquee heritageSites={heritageSites} commodities={commodities} />
    </div>
  );
}

/* ------------------------------------------------------------------ */

const EYEBROW_TONES = {
  emerald: 'text-emerald-400',
  amber: 'text-amber-400',
  teal: 'text-teal-400',
} as const;

function SectionHeader({
  eyebrow,
  eyebrowIcon,
  eyebrowTone,
  title,
  description,
  action,
}: {
  eyebrow: string;
  eyebrowIcon: React.ReactNode;
  eyebrowTone: keyof typeof EYEBROW_TONES;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-800 pb-4 md:flex-row md:items-end">
      <div>
        <div
          className={`mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${EYEBROW_TONES[eyebrowTone]}`}
        >
          {eyebrowIcon}
          {eyebrow}
        </div>
        <h2 className="text-2xl font-black text-white sm:text-3xl">{title}</h2>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">{description}</p>
      </div>
      {action}
    </div>
  );
}

function ValueCard({
  icon,
  tone,
  title,
  body,
}: {
  icon: React.ReactNode;
  tone: string;
  title: string;
  body: string;
}) {
  return (
    <div className="space-y-1 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
      <div className={`flex items-center gap-1.5 text-sm font-bold ${tone}`}>
        {icon} {title}
      </div>
      <p className="text-slate-400">{body}</p>
    </div>
  );
}
