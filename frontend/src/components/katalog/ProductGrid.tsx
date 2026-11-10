'use client';

import React, { useDeferredValue, useMemo, useState } from 'react';
import { ArrowUpDown, Search, ShoppingBag, XCircle } from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
  /**
   * Cards rendered before the "load more" button appears. Mounting several
   * hundred cards at once is what makes a large catalogue janky on a phone -
   * each one carries an <Image>, so the browser also queues that many image
   * requests up front.
   */
  pageSize?: number;
}

const CATEGORY_LABELS: Record<Category, string> = {
  AGRICULTURE: 'Pertanian',
  CRAFTS: 'Kerajinan',
  CULINARY: 'Kuliner',
  LIVESTOCK: 'Peternakan',
  SERVICES: 'Jasa',
  HERITAGE: 'Wisata Sejarah',
};

const CATEGORY_ACTIVE_CLASS: Record<Category, string> = {
  AGRICULTURE: 'bg-emerald-500 text-slate-950',
  CRAFTS: 'bg-blue-500 text-slate-950',
  CULINARY: 'bg-amber-500 text-slate-950',
  LIVESTOCK: 'bg-rose-500 text-slate-950',
  SERVICES: 'bg-purple-500 text-slate-950',
  HERITAGE: 'bg-amber-600 text-slate-950',
};

const CATEGORY_ORDER: Category[] = [
  'AGRICULTURE',
  'CRAFTS',
  'CULINARY',
  'LIVESTOCK',
  'SERVICES',
  'HERITAGE',
];

type SortKey = 'NEWEST' | 'PRICE_LOW' | 'PRICE_HIGH';

export default function ProductGrid({ products, pageSize = 12 }: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('NEWEST');
  const [visibleCount, setVisibleCount] = useState(pageSize);

  // Keeps typing responsive: the input updates every keystroke, the (expensive)
  // filter+sort pass is allowed to lag behind and skip intermediate values.
  const deferredQuery = useDeferredValue(searchQuery);

  const counts = useMemo(() => {
    const map = new Map<Category, number>();
    for (const product of products) {
      if (product.category) map.set(product.category, (map.get(product.category) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = deferredQuery.trim().toLowerCase();

    const result = products.filter((product) => {
      if (selectedCategory !== 'ALL' && product.category !== selectedCategory) return false;
      if (query === '') return true;
      return (
        product.productName.toLowerCase().includes(query) ||
        (product.description ?? '').toLowerCase().includes(query) ||
        (product.umkm?.name ?? '').toLowerCase().includes(query) ||
        (product.umkm?.ownerName ?? '').toLowerCase().includes(query)
      );
    });

    // `products` is a prop; sorting it in place would mutate the parent's array
    // and make the NEWEST order (which relies on the server's ordering)
    // unrecoverable once the visitor has sorted by price even once.
    if (sortBy === 'PRICE_LOW') return [...result].sort((a, b) => a.price - b.price);
    if (sortBy === 'PRICE_HIGH') return [...result].sort((a, b) => b.price - a.price);
    return result;
  }, [products, selectedCategory, deferredQuery, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = filteredProducts.length > visibleCount;

  const applyCategory = (category: Category | 'ALL') => {
    setSelectedCategory(category);
    // Reset paging, otherwise switching filters leaves the visitor deep in a
    // list that no longer has that many results.
    setVisibleCount(pageSize);
  };

  const handleReset = () => {
    setSelectedCategory('ALL');
    setSearchQuery('');
    setSortBy('NEWEST');
    setVisibleCount(pageSize);
  };

  const pillBase =
    'min-h-[40px] whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors';
  const pillInactive = 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white';

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:w-96">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              inputMode="search"
              placeholder="Cari produk unggulan desa..."
              aria-label="Cari produk"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setVisibleCount(pageSize);
              }}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2.5 pl-10 pr-10 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-amber-500 focus:outline-none"
            />
            {searchQuery !== '' && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white"
              >
                <XCircle className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <label className="sr-only" htmlFor="sort-produk">
              Urutkan produk
            </label>
            <select
              id="sort-produk"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortKey)}
              className="min-h-[40px] rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-amber-500 focus:outline-none"
            >
              <option value="NEWEST">Terbaru</option>
              <option value="PRICE_LOW">Harga Termurah</option>
              <option value="PRICE_HIGH">Harga Tertinggi</option>
            </select>
          </div>
        </div>

        <div
          className="scroll-rail -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1"
          role="group"
          aria-label="Filter kategori produk"
        >
          <button
            type="button"
            onClick={() => applyCategory('ALL')}
            aria-pressed={selectedCategory === 'ALL'}
            className={`${pillBase} ${
              selectedCategory === 'ALL' ? 'bg-emerald-500 font-bold text-slate-950' : pillInactive
            }`}
          >
            Semua ({products.length})
          </button>

          {CATEGORY_ORDER.map((category) => {
            const count = counts.get(category) ?? 0;
            if (count === 0) return null;
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => applyCategory(category)}
                aria-pressed={isSelected}
                className={`${pillBase} ${
                  isSelected ? `${CATEGORY_ACTIVE_CLASS[category]} font-bold` : pillInactive
                }`}
              >
                {CATEGORY_LABELS[category]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <>
          <p className="text-xs text-slate-400" aria-live="polite">
            Menampilkan {visibleProducts.length} dari {filteredProducts.length} produk
          </p>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                // Only the first row is above the fold on any breakpoint.
                priority={index < 4}
              />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + pageSize)}
                className="min-h-[48px] rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-6 py-3 text-sm font-bold text-emerald-300 transition-colors hover:bg-emerald-500/20"
              >
                Muat {Math.min(pageSize, filteredProducts.length - visibleCount)} produk lagi
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="glass-panel space-y-4 rounded-3xl border border-slate-800 p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-400">
            <ShoppingBag className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-white">Tidak ada produk ditemukan</h3>
          <p className="mx-auto max-w-md text-sm text-slate-400">
            {products.length === 0
              ? 'Katalog produk desa belum diisi oleh pengelola.'
              : 'Coba ubah kata kunci pencarian atau ganti kategori filter di atas.'}
          </p>
          {products.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-amber-400 transition-colors hover:bg-slate-700"
            >
              Reset Semua Filter
            </button>
          )}
        </div>
      )}
    </div>
  );
}
