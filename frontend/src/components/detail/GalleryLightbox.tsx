'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';

interface GalleryLightboxProps {
  images: string[];
  altPrefix: string;
}

/**
 * ARCHITECTURE.md section D - the interactive photo grid.
 *
 * The thumbnails are real `next/image` elements with a `sizes` hint, so a phone
 * downloads roughly a 180 px-wide file per tile rather than the 1200 px
 * original the previous grid requested (it declared `fill` with no `sizes`,
 * which makes next/image assume the full viewport width).
 *
 * The full-size image is only requested once a tile is opened, and arrow keys
 * move between shots without closing the dialog.
 */
export default function GalleryLightbox({ images, altPrefix }: GalleryLightboxProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const step = useCallback(
    (delta: number) => {
      setOpenIndex((current) => {
        if (current === null) return current;
        // Wrap around so the arrows never dead-end.
        return (current + delta + images.length) % images.length;
      });
    },
    [images.length]
  );

  useEffect(() => {
    if (openIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openIndex, step]);

  if (images.length === 0) {
    return (
      <div className="glass-panel flex flex-col items-center gap-2 rounded-3xl py-10 text-center text-slate-500">
        <ImageIcon className="h-8 w-8" aria-hidden="true" />
        <p className="text-xs">Belum ada foto dokumentasi yang diunggah.</p>
      </div>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {images.map((imageUrl, index) => (
          <li key={imageUrl}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              className="group relative block h-36 w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:h-48"
              aria-label={`Perbesar foto ${index + 1} dari ${images.length}`}
            >
              <Image
                src={imageUrl}
                alt={`${altPrefix} - foto ${index + 1}`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                loading="lazy"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-slate-950/40 text-xs font-bold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                Perbesar Foto
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog
        isOpen={openIndex !== null}
        onClose={() => setOpenIndex(null)}
        title={openIndex !== null ? `Foto ${openIndex + 1} dari ${images.length}` : undefined}
      >
        {openIndex !== null && (
          <div className="space-y-3">
            <div className="relative h-[55vh] max-h-[520px] w-full overflow-hidden rounded-2xl bg-slate-950">
              <Image
                src={images[openIndex]}
                alt={`${altPrefix} - foto ${openIndex + 1}`}
                fill
                sizes="(max-width: 768px) 92vw, 720px"
                className="object-contain"
              />
            </div>

            {images.length > 1 && (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-300 transition-colors hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-300 transition-colors hover:text-white"
                >
                  Berikutnya <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </>
  );
}
