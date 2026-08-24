'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { MapPin, ShoppingBag, Leaf, ChevronDown, Sparkles, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ParallaxHeroProps {
  totalUmkms: number;
  totalProducts: number;
  totalHeritageSites?: number;
}

export default function ParallaxHero({ totalUmkms, totalProducts, totalHeritageSites = 5 }: ParallaxHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // High performance scroll driven parallax hooks
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Spring physics smoothing for 60 FPS performance
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Parallax depth transformations
  const yBg = useTransform(smoothProgress, [0, 1], ['0%', '40%']);
  const yMid = useTransform(smoothProgress, [0, 1], ['0%', '25%']);
  const yFore = useTransform(smoothProgress, [0, 1], ['0%', '10%']);
  const opacityHero = useTransform(smoothProgress, [0, 0.8], [1, 0]);
  const scaleLogo = useTransform(smoothProgress, [0, 1], [1, 0.85]);

  return (
    <div
      ref={containerRef}
      className="relative min-h-[92vh] flex flex-col justify-center items-center overflow-hidden pt-8 pb-16"
    >
      {/* LAYER 0 (BACKGROUND PARALLAX) - Deep ambient glows & mesh */}
      <motion.div style={{ y: yBg }} className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent rounded-full blur-[150px]" />
        <div className="absolute top-[30%] right-[-5%] w-[450px] h-[450px] bg-amber-500/10 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] left-[-5%] w-[450px] h-[450px] bg-emerald-600/10 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(#059669_1px,transparent_1px)] [background-size:32px_32px] opacity-15" />
      </motion.div>

      {/* LAYER 1 (MIDGROUND PARALLAX) - Logo & Floating Badge */}
      <motion.div
        style={{ y: yMid, opacity: opacityHero, scale: scaleLogo }}
        className="relative z-10 text-center max-w-5xl mx-auto px-4 sm:px-6 space-y-6"
      >
        <div className="flex flex-col items-center gap-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="relative group cursor-pointer"
          >
            <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 opacity-80 blur-md transition duration-500 group-hover:opacity-100 animate-pulse" />
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-emerald-400/90 shadow-2xl bg-slate-950 flex items-center justify-center">
              <Image
                src="/logo.jpeg"
                alt="Logo Resmi Gumi Pengadangan Barat"
                fill
                priority
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 300 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-950/90 border border-emerald-700/80 text-emerald-300 text-xs font-semibold shadow-xl backdrop-blur-md"
          >
            <Leaf className="w-4 h-4 text-emerald-400 animate-bounce" />
            <span>Official GIS Portal & Ekonomi Desa Pengadangan Barat</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400 ml-0.5" />
          </motion.div>
        </div>

        {/* Hero Title */}
        <motion.h1
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25, type: 'spring', stiffness: 250 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1]"
        >
          Jelajahi Wisata Sejarah & UMKM Lokal{' '}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent drop-shadow-sm">
            Gumi Pengadangan Barat
          </span>
        </motion.h1>

        {/* Hero Subtitle */}
        <motion.p
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35, type: 'spring' }}
          className="text-slate-300 text-base sm:text-lg lg:text-xl max-w-2xl mx-auto leading-relaxed"
        >
          Platform pemetaan geospasial presisi berbasis Leaflet OpenStreetMap, destinasi wisata sejarah religi berbasis teknologi informasi, dan E-Katalog digital UMKM desa.
        </motion.p>
      </motion.div>

      {/* LAYER 2 (FOREGROUND PARALLAX) - CTA & Live Stats */}
      <motion.div
        style={{ y: yFore }}
        className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-10 text-center"
      >
        {/* Buttons - Touch targets >= 48px */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/wisata-sejarah" className="w-full sm:w-auto">
            <Button variant="primary" size="lg" className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold border-amber-400/50">
              <ScrollText className="w-5 h-5" />
              Wisata Sejarah & Religi ({totalHeritageSites})
            </Button>
          </Link>

          <Link href="#gis-map" className="w-full sm:w-auto">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              <MapPin className="w-5 h-5 text-emerald-400" />
              Buka Peta GIS Geospasial
            </Button>
          </Link>
        </motion.div>

        {/* Dynamic Live Stat Cards */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <div className="glass-panel p-4 rounded-2xl border border-emerald-500/30 hover:border-emerald-400 transition-all hover:scale-[1.03] backdrop-blur-xl">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 block">{totalUmkms} Usaha</span>
            <span className="text-xs text-slate-400 font-medium mt-0.5 block">UMKM Terdaftar</span>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-amber-500/30 hover:border-amber-400 transition-all hover:scale-[1.03] backdrop-blur-xl">
            <span className="text-2xl sm:text-3xl font-black text-amber-400 block">{totalProducts} Item</span>
            <span className="text-xs text-slate-400 font-medium mt-0.5 block">Produk E-Katalog</span>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-teal-500/30 hover:border-teal-400 transition-all hover:scale-[1.03] backdrop-blur-xl">
            <span className="text-2xl sm:text-3xl font-black text-teal-400 block">5 Dusun</span>
            <span className="text-xs text-slate-400 font-medium mt-0.5 block">Wilayah Pemetaan</span>
          </div>

          <Link href="/wisata-sejarah" className="block">
            <div className="glass-panel p-4 rounded-2xl border border-amber-500/40 hover:border-amber-400 transition-all hover:scale-[1.03] backdrop-blur-xl cursor-pointer">
              <span className="text-2xl sm:text-3xl font-black text-amber-400 block">{totalHeritageSites} Situs</span>
              <span className="text-xs text-slate-400 font-medium mt-0.5 block">Wisata Sejarah & Religi</span>
            </div>
          </Link>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="pt-4 inline-flex flex-col items-center gap-1 text-slate-500 text-xs cursor-pointer hover:text-emerald-400"
        >
          <span>Scroll ke bawah</span>
          <ChevronDown className="w-4 h-4 text-emerald-400" />
        </motion.div>
      </motion.div>
    </div>
  );
}
