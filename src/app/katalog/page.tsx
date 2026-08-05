import React from 'react';
import ProductGrid from '@/components/katalog/ProductGrid';
import { INITIAL_PRODUCTS } from '@/lib/dummy-data';
import { ShoppingBag, Leaf, Sparkles } from 'lucide-react';

export default function KatalogPage() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="glass-panel p-8 sm:p-12 rounded-3xl relative overflow-hidden border border-slate-800 space-y-4">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl" />
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-800 text-amber-400 text-xs font-bold">
          <ShoppingBag className="w-4 h-4" />
          <span>E-Katalog Resmi Pengadangan Barat</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Katalog Produksi Desa & Komoditas Usaha
        </h1>

        <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
          Temukan beras organik, kopi robusta Rinjani Selatan, kain tenun Sasak asli, susu kambing etawa, dan ragam produk lokal pilihan warga desa.
        </p>
      </div>

      {/* Full Product Grid */}
      <ProductGrid products={INITIAL_PRODUCTS} />

    </div>
  );
}
