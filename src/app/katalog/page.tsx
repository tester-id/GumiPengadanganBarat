import React from 'react';
import type { Metadata } from 'next';
import { ShoppingBag } from 'lucide-react';
import ProductGrid from '@/components/katalog/ProductGrid';
import { getPublishedProducts } from '@/lib/data/queries';
import { REVALIDATE_SECONDS } from '@/lib/supabase/public';

/**
 * E-Katalog. Server-rendered for the same reason as the homepage: the previous
 * version shipped an empty page plus the Supabase client, then queried from the
 * phone. The filtering UI below is still interactive - only `ProductGrid` is a
 * Client Component, and the cards it renders are server-shaped markup.
 */
export const revalidate = REVALIDATE_SECONDS;

export const metadata: Metadata = {
  title: 'E-Katalog Produk & Komoditas Desa',
  description:
    'Beras organik, kopi robusta Rinjani Selatan, kain tenun Sasak asli, susu kambing etawa, dan ragam produk lokal pilihan warga Desa Pengadangan Barat.',
};

export default async function KatalogPage() {
  const products = await getPublishedProducts();

  return (
    <div className="mx-auto min-h-screen max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <header className="glass-panel relative space-y-4 overflow-hidden rounded-3xl border border-slate-800 p-8 sm:p-12">
        <div
          className="ambient-glow pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="inline-flex items-center gap-2 rounded-full border border-amber-800 bg-amber-950/80 px-3 py-1 text-xs font-bold text-amber-400">
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>E-Katalog Resmi Pengadangan Barat</span>
        </div>

        <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
          Katalog Produksi Desa &amp; Komoditas Usaha
          {products.length > 0 && ` (${products.length} Produk)`}
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Temukan beras organik, kopi robusta Rinjani Selatan, kain tenun Sasak asli, susu kambing
          etawa, dan ragam produk lokal pilihan warga desa. Pemesanan langsung ke pemilik usaha
          melalui WhatsApp, tanpa perantara.
        </p>
      </header>

      <ProductGrid products={products} />
    </div>
  );
}
