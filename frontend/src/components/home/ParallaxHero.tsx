'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronDown, Leaf, MapPin, ScrollText, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePrefersLightMotion } from '@/lib/motion';

interface ParallaxHeroProps {
  totalUmkms: number;
  totalProducts: number;
  totalHeritageSites: number;
}

/**
 * ARCHITECTURE.md section D - the immersive parallax entry point.
 *
 * The parallax itself is desktop-only. Scroll-linked `useTransform` values run
 * a callback on every scroll frame and write three separate transforms; on a
 * phone that work lands on the same main thread that is servicing the touch
 * gesture, which is precisely what reads as scroll lag. `usePrefersLightMotion`
 * also covers `prefers-reduced-motion`, so the effect is opt-out on desktop too.
 *
 * Mounting the scroll machinery inside a child means the hooks are never even
 * created on a touch device - a conditional `style` prop would still leave the
 * listener attached.
 */
export default function ParallaxHero({
  totalUmkms,
  totalProducts,
  totalHeritageSites,
}: ParallaxHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lightMotion = usePrefersLightMotion();

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-[88vh] flex-col items-center justify-center overflow-hidden pb-16 pt-8"
    >
      {lightMotion ? (
        <StaticBackdrop />
      ) : (
        <ParallaxBackdrop containerRef={containerRef} />
      )}

      <div className="relative z-10 mx-auto max-w-5xl space-y-6 px-4 text-center sm:px-6">
        <div className="flex flex-col items-center gap-4">
          {/* Static for the same reason as the heading below: this logo is the
              LCP candidate on a phone, and a Framer entrance would render it
              into the HTML at opacity 0. */}
          <div className="group relative">
            <div
              className={`absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 opacity-80 blur-md transition duration-500 group-hover:opacity-100 ${
                lightMotion ? '' : 'animate-pulse'
              }`}
              aria-hidden="true"
            />
            <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-400/90 bg-slate-950 shadow-2xl sm:h-28 sm:w-28">
              <Image
                src="/logo.jpeg"
                alt="Logo Resmi Desa Pengadangan Barat"
                fill
                priority
                // Without `sizes`, next/image assumes 100vw for a `fill` image
                // and serves a ~1200 px asset for a 96 px box.
                sizes="112px"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-700/80 bg-emerald-950/90 px-4 py-2 text-xs font-semibold text-emerald-300 shadow-xl">
            <Leaf className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Portal GIS &amp; Ekonomi Desa Pengadangan Barat</span>
            <Sparkles className="ml-0.5 h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          </div>
        </div>

        {/*
          Deliberately NOT a motion element. Framer renders `initial` into the
          server HTML, so an `opacity: 0` entrance means this heading - the LCP
          element of the whole site - ships invisible and only appears once
          hydration completes. On a slow village connection that is a blank hero
          for seconds, and if the bundle fails it never appears at all.
        */}
        <h1 className="text-4xl font-black leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Jelajahi Wisata Sejarah &amp; UMKM Lokal{' '}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
            Gumi Pengadangan Barat
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg lg:text-xl">
          Platform pemetaan geospasial presisi berbasis Leaflet OpenStreetMap, destinasi wisata
          sejarah religi berbasis teknologi informasi, dan E-Katalog digital UMKM desa.
        </p>
      </div>

      <div className="relative z-20 mx-auto w-full max-w-5xl space-y-10 px-4 pt-8 text-center sm:px-6">
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/wisata-sejarah" className="w-full sm:w-auto">
            <Button
              variant="accent"
              size="lg"
              className="w-full border-amber-400/50 sm:w-auto"
            >
              <ScrollText className="h-5 w-5" aria-hidden="true" />
              Wisata Sejarah &amp; Religi ({totalHeritageSites})
            </Button>
          </Link>

          <Link href="#gis-map" className="w-full sm:w-auto">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              <MapPin className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              Buka Peta GIS Geospasial
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          <StatCard value={`${totalUmkms}`} unit="Usaha" label="UMKM Terdaftar" tone="emerald" />
          <StatCard value={`${totalProducts}`} unit="Item" label="Produk E-Katalog" tone="amber" />
          <StatCard value="5" unit="Dusun" label="Wilayah Pemetaan" tone="teal" />
          <Link href="/wisata-sejarah" className="block">
            <StatCard
              value={`${totalHeritageSites}`}
              unit="Situs"
              label="Wisata Sejarah & Religi"
              tone="amber"
            />
          </Link>
        </div>

        <motion.a
          href="#wisata-sejarah-home"
          animate={lightMotion ? undefined : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="inline-flex flex-col items-center gap-1 pt-4 text-xs text-slate-500 hover:text-emerald-400"
        >
          <span>Scroll ke bawah</span>
          <ChevronDown className="h-4 w-4 text-emerald-400" aria-hidden="true" />
        </motion.a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const TONE_CLASSES = {
  emerald: { border: 'border-emerald-500/30', text: 'text-emerald-400' },
  amber: { border: 'border-amber-500/30', text: 'text-amber-400' },
  teal: { border: 'border-teal-500/30', text: 'text-teal-400' },
} as const;

function StatCard({
  value,
  unit,
  label,
  tone,
}: {
  value: string;
  unit: string;
  label: string;
  tone: keyof typeof TONE_CLASSES;
}) {
  const classes = TONE_CLASSES[tone];
  return (
    <div className={`glass-panel h-full rounded-2xl border p-4 ${classes.border}`}>
      <span className={`block text-2xl font-black sm:text-3xl ${classes.text}`}>
        {value} {unit}
      </span>
      <span className="mt-0.5 block text-xs font-medium text-slate-400">{label}</span>
    </div>
  );
}

/** Flat decorative layer for touch devices and reduced-motion users. */
function StaticBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <div className="ambient-glow absolute left-1/2 top-[-10%] h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent blur-[110px]" />
      <div className="absolute inset-0 bg-[radial-gradient(#059669_1px,transparent_1px)] opacity-[0.12] [background-size:32px_32px]" />
    </div>
  );
}

/** Scroll-linked depth layer. Mounted on fine-pointer devices only. */
function ParallaxBackdrop({ containerRef }: { containerRef: React.RefObject<HTMLDivElement> }) {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const y = useTransform(smooth, [0, 1], ['0%', '35%']);

  return (
    <motion.div style={{ y }} className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <div className="ambient-glow absolute left-1/2 top-[-10%] h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent blur-[120px]" />
      <div className="ambient-glow absolute right-[-5%] top-[30%] h-[450px] w-[450px] rounded-full bg-amber-500/10 blur-[110px]" />
      <div className="ambient-glow absolute left-[-5%] top-[40%] h-[450px] w-[450px] rounded-full bg-emerald-600/10 blur-[110px]" />
      <div className="absolute inset-0 bg-[radial-gradient(#059669_1px,transparent_1px)] opacity-[0.15] [background-size:32px_32px]" />
    </motion.div>
  );
}
