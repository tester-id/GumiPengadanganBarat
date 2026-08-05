'use client';

import React, { useState, useMemo } from 'react';
import { Product, Category } from '@/lib/types';
import ProductCard from './ProductCard';
import { Search, ShoppingBag, ArrowUpDown, XCircle } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'NEWEST' | 'PRICE_LOW' | 'PRICE_HIGH'>('NEWEST');

  // Hick's Law: Category item counts calculation
  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: products.length };
    products.forEach((p) => {
      if (p.category) {
        map[p.category] = (map[p.category] || 0) + 1;
      }
    });
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== 'ALL') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.productName.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.umkm?.name && p.umkm.name.toLowerCase().includes(q)) ||
          (p.umkm?.ownerName && p.umkm.ownerName.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'PRICE_LOW') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'PRICE_HIGH') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategory('ALL');
    setSearchQuery('');
    setSortBy('NEWEST');
  };

  return (
    <div className="space-y-8">
      
      {/* Search & Sorting Toolbar - Fitts's Law & Touch targets >= 44px */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-center">
        
        {/* Search Bar */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari produk unggulan desa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-slate-400 hover:text-white"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort & Category pills - Hick's Law (Clear Category Pills with Live Counts) */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 whitespace-nowrap ${
                selectedCategory === 'ALL'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-950'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              Semua ({counts.ALL || 0})
            </button>

            <button
              onClick={() => setSelectedCategory('AGRICULTURE')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 whitespace-nowrap ${
                selectedCategory === 'AGRICULTURE'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              Pertanian ({counts.AGRICULTURE || 0})
            </button>

            <button
              onClick={() => setSelectedCategory('CRAFTS')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 whitespace-nowrap ${
                selectedCategory === 'CRAFTS'
                  ? 'bg-blue-500 text-slate-950 font-bold shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              Tenun ({counts.CRAFTS || 0})
            </button>

            <button
              onClick={() => setSelectedCategory('CULINARY')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 whitespace-nowrap ${
                selectedCategory === 'CULINARY'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              Kuliner ({counts.CULINARY || 0})
            </button>

            <button
              onClick={() => setSelectedCategory('LIVESTOCK')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 whitespace-nowrap ${
                selectedCategory === 'LIVESTOCK'
                  ? 'bg-rose-500 text-slate-950 font-bold shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              Ternak ({counts.LIVESTOCK || 0})
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
            >
              <option value="NEWEST">Terbaru</option>
              <option value="PRICE_LOW">Harga Termurah</option>
              <option value="PRICE_HIGH">Harga Tertinggi</option>
            </select>
          </div>

        </div>

      </div>

      {/* Product Cards Grid - Doherty Threshold & Fitts's Law */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-4 border border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
            <ShoppingBag className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-white">Tidak ada produk ditemukan</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Coba ubah kata kunci pencarian atau ganti kategori filter di atas.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-xl transition-colors"
          >
            Reset Semua Filter
          </button>
        </div>
      )}

    </div>
  );
}
