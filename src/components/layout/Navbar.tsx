'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { MapPin, ShoppingBag, Shield, Compass, ChevronRight, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (latest > 20) {
      setIsScrolled(true);
    } else {
      setIsScrolled(false);
    }
  });

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: '/', label: 'Beranda', icon: Compass, color: 'text-emerald-400' },
    { href: '/#gis-map', label: 'Peta GIS UMKM', icon: MapPin, color: 'text-emerald-400' },
    { href: '/katalog', label: 'E-Katalog Produk', icon: ShoppingBag, color: 'text-amber-400' },
    { href: '/wisata-sejarah', label: 'Wisata Sejarah', icon: ScrollText, color: 'text-amber-400' },
  ];

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/90 shadow-2xl shadow-emerald-950/20 py-2'
          : 'bg-slate-950/70 backdrop-blur-md border-b border-slate-800/50 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Brand Logo with Parallax Glow */}
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 2 }}
              whileTap={{ scale: 0.95 }}
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden border-2 border-emerald-500/40 shadow-lg shadow-emerald-950/50 group-hover:border-emerald-400 transition-all duration-300"
            >
              <Image
                src="/logo.jpeg"
                alt="Logo Desa Pengadangan Barat"
                fill
                priority
                className="object-cover"
              />
            </motion.div>
            <div>
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white group-hover:text-emerald-400 transition-colors block leading-tight">
                Gumi Pengadangan
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                Barat GIS & Katalog
              </span>
            </div>
          </Link>

          {/* Desktop Navigation - Fitts's & Jakob's Law */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 shadow-inner'
                        : 'text-slate-300 hover:text-white hover:bg-slate-900/80'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${link.color}`} />
                    {link.label}
                  </motion.div>
                </Link>
              );
            })}

            <Link href="/admin/dashboard" className="ml-2">
              <Button variant="primary" size="sm">
                <Shield className="w-4 h-4" />
                Portal Admin
              </Button>
            </Link>
          </nav>

          {/* Mobile Animated Hamburger Button (Fitts's Law >= 48px touch target) */}
          <div className="flex md:hidden">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Navigation Menu"
              className="w-12 h-12 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col items-center justify-center gap-1.5 text-slate-200 focus:outline-none"
            >
              <motion.span
                animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                className="w-6 h-0.5 bg-emerald-400 rounded-full transition-transform"
              />
              <motion.span
                animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
                className="w-6 h-0.5 bg-slate-300 rounded-full transition-opacity"
              />
              <motion.span
                animate={isOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                className="w-6 h-0.5 bg-amber-400 rounded-full transition-transform"
              />
            </motion.button>
          </div>

        </div>
      </div>

      {/* Mobile Animated Drawer Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="md:hidden overflow-hidden border-b border-slate-800 bg-slate-950/95 backdrop-blur-2xl"
          >
            <motion.div
              initial="closed"
              animate="open"
              exit="closed"
              variants={{
                open: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
                closed: { transition: { staggerChildren: 0.05, staggerDirection: -1 } },
              }}
              className="px-4 pt-3 pb-6 space-y-2.5 max-w-7xl mx-auto"
            >
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <motion.div
                    key={link.href}
                    variants={{
                      open: { opacity: 1, x: 0 },
                      closed: { opacity: 0, x: -20 },
                    }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className="min-h-[48px] px-4 py-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between text-slate-200 hover:text-white font-bold text-sm transition-all active:scale-[0.98]"
                    >
                      <span className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${link.color}`} />
                        {link.label}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </Link>
                  </motion.div>
                );
              })}

              <motion.div
                variants={{
                  open: { opacity: 1, x: 0 },
                  closed: { opacity: 0, x: -20 },
                }}
                className="pt-2"
              >
                <Link href="/admin/dashboard" onClick={() => setIsOpen(false)}>
                  <Button variant="primary" size="md" className="w-full justify-center">
                    <Shield className="w-5 h-5" />
                    Portal Admin Desa
                  </Button>
                </Link>
              </motion.div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.header>
  );
}
