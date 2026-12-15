'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Landmark, Navigation, QrCode } from 'lucide-react';
import type { HeritageSite } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import QrPlaqueDialog from './QrPlaqueDialog';

interface HeritageSiteGridProps {
  sites: HeritageSite[];
}

/**
 * The site cards. A Client Component only because of the QR dialog - everything
 * else is static markup.
 *
 * The scroll-reveal stagger this grid used to have is gone on purpose. Framer
 * writes an animation's `initial` state into the server HTML, so a
 * `whileInView` fade meant every card shipped at `opacity: 0` and stayed
 * invisible until hydration finished - the narrative content of the page,
 * hidden behind a bundle download on exactly the connection least able to
 * afford it. The cards now render visible from the first byte.
 */
export default function HeritageSiteGrid({ sites }: HeritageSiteGridProps) {
  const [qrSite, setQrSite] = useState<HeritageSite | null>(null);

  return (
    <>
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sites.map((site, index) => {
          const coverImage = site.imageUrl || site.galleryImages?.[0];
          return (
          <li key={site.id}>
            <Card className="group flex h-full flex-col justify-between hover:border-amber-500/40">
              <div className="space-y-4">
                <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 sm:h-48">
                  {coverImage ? (
                    <Image
                      src={coverImage}
                      alt={site.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      // Only the first row can be above the fold here.
                      priority={index < 3}
                      loading={index < 3 ? undefined : 'lazy'}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-600">
                      <Landmark className="h-10 w-10" aria-hidden="true" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-black text-slate-950 shadow-md">
                    Titik {site.orderInTrail} Ziarah
                  </span>
                </div>

                <CardHeader className="space-y-1 border-none p-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    {site.subcategory}
                  </span>
                  <CardTitle className="text-lg transition-colors group-hover:text-amber-400">
                    {site.name}
                  </CardTitle>
                </CardHeader>

                <p className="line-clamp-3 text-xs leading-relaxed text-slate-300">
                  {site.shortDescription}
                </p>

                {site.address && (
                  <p className="border-t border-slate-800/80 pt-2 text-[11px] leading-relaxed text-slate-400">
                    {site.address}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800 pt-4">
                {/* Canonical detail route per ARCHITECTURE.md section E. */}
                <Link href={`/histories/${site.slug}`} className="flex-1">
                  <Button variant="accent" size="sm" className="w-full justify-center">
                    Baca Narasi Lengkap{' '}
                    <ArrowRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </Link>

                <button
                  type="button"
                  onClick={() => setQrSite(site)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-amber-400 transition-colors hover:border-amber-500/50"
                  aria-label={`Tampilkan QR Code plakat ${site.name}`}
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                </button>

                {site.googleMapsUrl && (
                  <a
                    href={site.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-emerald-400 transition-colors hover:border-emerald-500/50"
                    aria-label={`Buka navigasi Google Maps ke ${site.name}`}
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </Card>
          </li>
          );
        })}
      </ul>

      <QrPlaqueDialog
        isOpen={qrSite !== null}
        onClose={() => setQrSite(null)}
        siteName={qrSite?.name ?? ''}
        value={qrSite?.qrCodeValue ?? ''}
      />
    </>
  );
}
