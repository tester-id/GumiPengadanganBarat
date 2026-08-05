'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, ShoppingBag, Shield, Menu, X, Compass } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo with Real logo.jpeg */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="relative w-11 h-11 rounded-2xl overflow-hidden border-2 border-emerald-500/40 shadow-lg shadow-emerald-950/50 group-hover:scale-105 group-hover:border-emerald-400 transition-all duration-300">
              <Image
                src="/logo.jpeg"
                alt="Logo Desa Pengadangan Barat"
                fill
                priority
                className="object-cover"
              />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-white group-hover:text-emerald-400 transition-colors block leading-tight">
                Gumi Pengadangan
              </span>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                Barat GIS & Katalog
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/"
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-900 transition-colors flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-emerald-400" />
              Beranda
            </Link>

            <Link
              href="/#gis-map"
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-900 transition-colors flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-emerald-400" />
              Peta GIS UMKM
            </Link>

            <Link
              href="/katalog"
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-900 transition-colors flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              E-Katalog Produksi
            </Link>

            <Link
              href="/admin/dashboard"
              className="ml-3 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-400 to-amber-400 hover:from-emerald-300 hover:to-amber-300 transition-all shadow-md shadow-emerald-950 flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              Dashboard Admin
            </Link>
          </nav>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {isOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950/95 px-4 pt-2 pb-6 space-y-2">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-200 hover:bg-slate-900"
          >
            <Compass className="w-5 h-5 text-emerald-400" />
            Beranda
          </Link>
          <Link
            href="/#gis-map"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-200 hover:bg-slate-900"
          >
            <MapPin className="w-5 h-5 text-emerald-400" />
            Peta GIS UMKM
          </Link>
          <Link
            href="/katalog"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-200 hover:bg-slate-900"
          >
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            E-Katalog Produksi
          </Link>
          <Link
            href="/admin/dashboard"
            onClick={() => setIsOpen(false)}
            className="flex items-center justify-center gap-2 mt-4 px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-500 text-slate-950 font-bold"
          >
            <Shield className="w-5 h-5" />
            Dashboard Admin
          </Link>
        </div>
      )}
    </header>
  );
}
