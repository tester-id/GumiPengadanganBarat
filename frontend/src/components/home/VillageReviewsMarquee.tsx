'use client';

import React from 'react';
import Image from 'next/image';
import { Landmark, MessageSquareQuote, ShieldCheck, Sprout } from 'lucide-react';
import type { HeritageSite, UmkmCommodity } from '@/lib/types';

export type ReviewStakeholderRole = 'PEMERINTAH_DESA' | 'SESEPuh_ADAT' | 'UMKM_PETANI';

export interface VillageReviewItem {
  id: string;
  quote: string;
  author: string;
  roleLabel: string;
  roleBadge: string;
  roleType: ReviewStakeholderRole;
  avatarUrl?: string | null;
}

interface VillageReviewsMarqueeProps {
  heritageSites: HeritageSite[];
  commodities: UmkmCommodity[];
}

function buildReviewsFromDatabase(
  heritageSites: HeritageSite[],
  commodities: UmkmCommodity[]
): VillageReviewItem[] {
  const kerembong =
    heritageSites.find((s) => s.slug === 'aik-kerembong-batu-gong') ?? heritageSites[0];
  const sandubaya =
    heritageSites.find((s) => s.slug === 'makam-sandubaya') ?? heritageSites[1] ?? heritageSites[0];

  const belimbing =
    commodities.find((c) => c.slug === 'belimbing-madu') ?? commodities[0];
  const ayamTelur =
    commodities.find((c) => c.slug === 'ayam-telur') ?? commodities[1] ?? commodities[0];

  const reviews: VillageReviewItem[] = [
    {
      id: 'review-kades',
      quote:
        'Inisiatif pemetaan potensi tiap dusun dan jejak sejarah desa dalam satu portal seperti ini sangat positif. Harapannya ke depan sistem ini bisa terus dikembangkan untuk memudahkan pendataan serta pelayanan informasi desa.',
      author: 'H. Mahli Said, S.Pd.',
      roleLabel: 'Penjabat (Pj.) Kepala Desa Pengadangan Barat',
      roleBadge: 'Perangkat Desa',
      roleType: 'PEMERINTAH_DESA',
      avatarUrl: null,
    },
    {
      id: 'review-elder-kerembong',
      quote: kerembong
        ? `Pendokumentasian cerita ${kerembong.name} dan Masjid Kuno di Dusun Timur beserta titik lokasinya merupakan langkah yang baik. Semoga sistem ini terus disempurnakan agar generasi muda dan peziarah lebih mudah mengenal sejarah dan adabnya.`
        : 'Pendokumentasian cerita Hutan Sakral Kerembong dan Batu Gong beserta titik lokasinya merupakan langkah yang baik. Semoga sistem ini terus disempurnakan agar generasi muda dan peziarah lebih mudah mengenal sejarah dan adabnya.',
      author: 'Pemangku Adat & Sesepuh Kerembong',
      roleLabel: kerembong?.address ?? 'Kawasan Hutan Sakral Kerembong, Dusun Timur',
      roleBadge: 'Tokoh Adat & Sejarah',
      roleType: 'SESEPuh_ADAT',
      avatarUrl: kerembong?.imageUrl || kerembong?.galleryImages?.[0] || null,
    },
    {
      id: 'review-umkm-1',
      quote: belimbing
        ? `Adanya katalog dan peta lokasi untuk komoditas ${belimbing.name} sangat membantu mengenalkan hasil kebun warga. Jika sistem ini terus dikembangkan dan berjalan penuh, tentu akan sangat memudahkan calon pembeli mencari lokasi kebun dan menghubungi kami.`
        : 'Adanya katalog dan peta lokasi komoditas sangat membantu mengenalkan hasil kebun warga. Jika sistem ini terus dikembangkan dan berjalan penuh, tentu akan sangat memudahkan calon pembeli mencari lokasi kebun dan menghubungi kami.',
      author: belimbing?.ownerName ?? 'Bapak Kawil Dasan Tiga',
      roleLabel: belimbing
        ? `Petani ${belimbing.name} • ${belimbing.address ?? 'Dusun Dasan Tiga'}`
        : 'Petani & UMKM • Dusun Dasan Tiga',
      roleBadge: 'Petani & UMKM',
      roleType: 'UMKM_PETANI',
      avatarUrl: belimbing?.galleryImages?.[0] ?? null,
    },
    {
      id: 'review-elder-sandubaya',
      quote: sandubaya
        ? `Rancangan alur napak tilas ke ${sandubaya.name} ini sudah bagus untuk mengenalkan sejarah masuknya Islam di Pengadangan Barat, dengan tetap menjaga kekhidmatan dan tata krama kawasan makam.`
        : 'Rancangan alur napak tilas digital ini sudah bagus untuk mengenalkan sejarah awal Pengadangan Barat, dengan tetap menjaga kekhidmatan dan tata krama kawasan makam.',
      author: 'Sesepuh & Penjaga Makam Sandubaya',
      roleLabel: sandubaya?.address ?? 'Kompleks Makam Keramat Sandubaya, Dusun Lauk',
      roleBadge: 'Tokoh Adat & Sejarah',
      roleType: 'SESEPuh_ADAT',
      avatarUrl: sandubaya?.imageUrl || sandubaya?.galleryImages?.[0] || null,
    },
    {
      id: 'review-umkm-2',
      quote: ayamTelur
        ? `Tampilan informasi hasil panen dan profil usaha ${ayamTelur.name} warga sudah cukup jelas dan informatif. Harapannya platform ini bisa segera rampung dan dimanfaatkan secara luas untuk membantu pemasaran produk segar desa.`
        : 'Tampilan informasi hasil panen dan profil usaha warga sudah cukup jelas dan informatif. Harapannya platform ini bisa segera rampung dan dimanfaatkan secara luas untuk membantu pemasaran produk segar desa.',
      author: ayamTelur?.ownerName ?? 'Bapak Kawil Panggungan',
      roleLabel: ayamTelur
        ? `Pelaku Usaha ${ayamTelur.name} • ${ayamTelur.address ?? 'Dusun Panggungan'}`
        : 'Petani & UMKM • Dusun Panggungan',
      roleBadge: 'Petani & UMKM',
      roleType: 'UMKM_PETANI',
      avatarUrl: ayamTelur?.galleryImages?.[0] ?? null,
    },
  ];

  return reviews;
}

const ROLE_STYLES: Record<
  ReviewStakeholderRole,
  {
    badgeClass: string;
    quoteColor: string;
    ringClass: string;
    icon: React.ReactNode;
  }
> = {
  PEMERINTAH_DESA: {
    badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    quoteColor: 'text-emerald-400/50',
    ringClass: 'border-emerald-500/40 bg-emerald-950/90 text-emerald-300',
    icon: <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  SESEPuh_ADAT: {
    badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    quoteColor: 'text-amber-400/50',
    ringClass: 'border-amber-500/40 bg-amber-950/90 text-amber-300',
    icon: <Landmark className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  UMKM_PETANI: {
    badgeClass: 'border-teal-500/30 bg-teal-500/10 text-teal-300',
    quoteColor: 'text-teal-400/50',
    ringClass: 'border-teal-500/40 bg-teal-950/90 text-teal-300',
    icon: <Sprout className="h-3.5 w-3.5" aria-hidden="true" />,
  },
};

function getInitials(name: string): string {
  return name
    .replace(/^(Bapak|Ibu)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function VillageReviewsMarquee({
  heritageSites,
  commodities,
}: VillageReviewsMarqueeProps) {
  const reviews = buildReviewsFromDatabase(heritageSites, commodities);
  // Duplicate sequence twice so translate3d(-50%) loops seamlessly.
  const loopedReviews = [...reviews, ...reviews];

  return (
    <section
      aria-labelledby="evaluasi-pengguna-heading"
      className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8"
    >
      {/* Centered Header */}
      <div className="mx-auto max-w-2xl space-y-2 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-950/70 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
          <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
          Evaluasi &amp; Suara Warga Desa
        </div>
        <h2
          id="evaluasi-pengguna-heading"
          className="text-2xl font-black tracking-tight text-white sm:text-3xl"
        >
          Apa Kata Perangkat Desa, Sesepuh &amp; Petani
        </h2>
        <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
          Tanggapan dan harapan dari pemerintah desa, pemangku adat situs sejarah, serta pelaku
          tani dan UMKM lokal Pengadangan Barat terhadap pengembangan portal ini.
        </p>
      </div>

      {/* Infinite Marquee with Left/Right Alpha Mask */}
      <div className="marquee-wrapper marquee-mask relative w-full overflow-hidden py-2">
        <div className="animate-marquee-slow gap-5 pr-5">
          {loopedReviews.map((item, idx) => {
            const isClone = idx >= reviews.length;
            const style = ROLE_STYLES[item.roleType];

            return (
              <article
                key={`${item.id}-${idx}`}
                aria-hidden={isClone ? true : undefined}
                className="glass-card flex w-[310px] shrink-0 flex-col justify-between rounded-2xl border border-slate-800/80 p-6 shadow-lg sm:w-[360px]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-serif text-4xl font-black leading-none ${style.quoteColor}`}>
                      &ldquo;
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badgeClass}`}
                    >
                      {style.icon}
                      {item.roleBadge}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3.5 border-t border-slate-800/80 pt-4">
                  <div
                    className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border ${style.ringClass}`}
                  >
                    {item.avatarUrl ? (
                      <Image
                        src={item.avatarUrl}
                        alt={item.author}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-xs font-extrabold tracking-wide">
                        {getInitials(item.author)}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-white">{item.author}</h3>
                    <p className="line-clamp-1 text-[11px] text-slate-400">{item.roleLabel}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
