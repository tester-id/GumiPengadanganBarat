'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ChevronRight, Compass, MapPin, ScrollText, Shield, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NAV_LINKS = [
  { href: '/', label: 'Beranda', icon: Compass, color: 'text-emerald-400' },
  { href: '/#gis-map', label: 'Peta GIS UMKM', icon: MapPin, color: 'text-emerald-400' },
  { href: '/katalog', label: 'E-Katalog Produk', icon: ShoppingBag, color: 'text-amber-400' },
  { href: '/wisata-sejarah', label: 'Wisata Sejarah', icon: ScrollText, color: 'text-amber-400' },
] as const;

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 20;
    // Guarded so the render path is only entered on the two frames where the
    // header actually changes, not on every scroll frame.
    setIsScrolled((current) => (current === next ? current : next));
  });

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // A drawer that stays open while the page scrolls behind it is the classic
  // mobile-menu bug; locking the body is the fix.
  useEffect(() => {
    if (!isOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    // Hash links belong to the homepage; never highlight them elsewhere.
    if (href.includes('#')) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      /*
        Opaque on mobile, glass on desktop. A sticky `backdrop-blur-xl` bar has
        to re-blur a full-width strip of the page on every scroll frame, and it
        cannot be cached because the content behind it is what moves - it was
        the most expensive single element on the page while scrolling a phone.
      */
      className={`sticky top-0 z-50 border-b bg-slate-950 transition-[padding] duration-300 md:bg-slate-950/80 md:backdrop-blur-xl ${
        isScrolled
          ? 'border-slate-800/90 py-2 shadow-2xl shadow-emerald-950/20'
          : 'border-slate-800/50 py-3.5'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="group flex items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden rounded-2xl border-2 border-emerald-500/40 shadow-lg shadow-emerald-950/50 transition-colors group-hover:border-emerald-400 sm:h-11 sm:w-11">
              <Image
                src="/logo.jpeg"
                alt="Logo Desa Pengadangan Barat"
                fill
                priority
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-lg font-extrabold leading-tight tracking-tight text-white transition-colors group-hover:text-emerald-400 sm:text-xl">
                Gumi Pengadangan Barat
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 sm:text-[11px]">
                GIS &amp; Katalog
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1.5 md:flex" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'border border-emerald-800/80 bg-emerald-950/80 text-emerald-300'
                      : 'text-slate-300 hover:bg-slate-900/80 hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${link.color}`} aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}

            <Link href="/admin/dashboard" className="ml-2">
              <Button variant="primary" size="sm">
                <Shield className="h-4 w-4" aria-hidden="true" />
                Portal Admin
              </Button>
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            className="flex h-12 w-12 shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/90 text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 md:hidden"
          >
            <motion.span
              animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
              className="h-0.5 w-6 rounded-full bg-emerald-400"
            />
            <motion.span
              animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
              className="h-0.5 w-6 rounded-full bg-slate-300"
            />
            <motion.span
              animate={isOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
              className="h-0.5 w-6 rounded-full bg-amber-400"
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-nav"
            /*
              Animating opacity + Y, not `height: auto`. A height animation forces
              a layout pass on every frame of the open; a transform is composited.
            */
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute inset-x-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-slate-800 bg-slate-950 md:hidden"
          >
            <nav
              className="mx-auto max-w-7xl space-y-2.5 px-4 pb-6 pt-3"
              aria-label="Navigasi utama seluler"
            >
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={isActive(link.href) ? 'page' : undefined}
                    className="flex min-h-[48px] items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-sm font-bold text-slate-200 transition-colors active:scale-[0.98] hover:text-white"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className={`h-5 w-5 ${link.color}`} aria-hidden="true" />
                      {link.label}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  </Link>
                );
              })}

              <div className="pt-2">
                <Link href="/admin/dashboard" onClick={() => setIsOpen(false)}>
                  <Button variant="primary" size="md" className="w-full justify-center">
                    <Shield className="h-5 w-5" aria-hidden="true" />
                    Portal Admin Desa
                  </Button>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
