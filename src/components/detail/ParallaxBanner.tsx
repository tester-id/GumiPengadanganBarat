'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { usePrefersLightMotion } from '@/lib/motion';

interface ParallaxBannerProps {
  imageUrl?: string | null;
  alt: string;
  /** Tailwind gradient classes used when there is no cover photo. */
  fallbackGradient?: string;
  /** Floating controls pinned to the top of the banner (back / share). */
  topBar?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Cover banner for the detail pages (ARCHITECTURE.md section D).
 *
 * Parallax is desktop-only for the same reason as the homepage hero: three
 * scroll-linked transforms on a large image is exactly the workload that makes
 * a phone drop frames. `usePrefersLightMotion` also honours
 * `prefers-reduced-motion`.
 *
 * The image is `priority` because it is the LCP element on these pages, and it
 * carries an explicit `sizes` of `100vw` - the old markup omitted `sizes` on a
 * `fill` image, which is the same default but silently, so it was easy to
 * regress.
 */
export default function ParallaxBanner({
  imageUrl,
  alt,
  fallbackGradient = 'from-emerald-950 via-slate-950 to-amber-950',
  topBar,
  children,
}: ParallaxBannerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const lightMotion = usePrefersLightMotion();

  return (
    <div ref={ref} className="relative flex h-[58vh] min-h-[400px] items-end overflow-hidden">
      {lightMotion ? (
        <div className="absolute inset-0 z-0 bg-slate-950">
          <BannerImage imageUrl={imageUrl} alt={alt} fallbackGradient={fallbackGradient} />
        </div>
      ) : (
        <ParallaxLayer containerRef={ref}>
          <BannerImage imageUrl={imageUrl} alt={alt} fallbackGradient={fallbackGradient} />
        </ParallaxLayer>
      )}

      {topBar && (
        <div className="absolute left-4 right-4 top-6 z-20 mx-auto flex max-w-7xl items-center justify-between gap-3 sm:left-8 sm:right-8">
          {topBar}
        </div>
      )}

      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}

function BannerImage({
  imageUrl,
  alt,
  fallbackGradient,
}: {
  imageUrl?: string | null;
  alt: string;
  fallbackGradient: string;
}) {
  return (
    <>
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-45"
        />
      ) : (
        <div className={`h-full w-full bg-gradient-to-br ${fallbackGradient}`} />
      )}
      <div
        className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-transparent"
        aria-hidden="true"
      />
    </>
  );
}

function ParallaxLayer({
  containerRef,
  children,
}: {
  containerRef: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}) {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const y = useTransform(smooth, [0, 1], ['0%', '30%']);
  const scale = useTransform(smooth, [0, 1], [1, 1.08]);

  return (
    <motion.div style={{ y, scale }} className="absolute inset-0 z-0 bg-slate-950">
      {children}
    </motion.div>
  );
}
