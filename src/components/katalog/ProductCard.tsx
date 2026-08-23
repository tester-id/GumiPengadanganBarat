'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product, Category } from '@/lib/types';
import { ShoppingBag, MessageSquare, Store, CheckCircle, ExternalLink } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

const CATEGORY_BADGES: Record<Category, { bg: string; text: string }> = {
  AGRICULTURE: { bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400', text: 'Pertanian' },
  CRAFTS: { bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400', text: 'Kerajinan' },
  CULINARY: { bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400', text: 'Kuliner' },
  SERVICES: { bg: 'bg-purple-500/10 border-purple-500/30 text-purple-400', text: 'Jasa' },
  LIVESTOCK: { bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400', text: 'Peternakan' },
  HERITAGE: { bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400', text: 'Wisata Sejarah' },
};

export default function ProductCard({ product }: ProductCardProps) {
  const categoryInfo = product.category
    ? CATEGORY_BADGES[product.category]
    : CATEGORY_BADGES.AGRICULTURE;

  const formattedPrice = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(product.price);

  const ownerPhone = product.umkm?.phoneNumber || '6281234567890';
  const ownerName = product.umkm?.ownerName || 'Penjual Desa';
  const umkmName = product.umkm?.name || 'UMKM Pengadangan Barat';
  const umkmSlugOrId = product.umkm?.slug || product.umkmId || product.umkm?.id || '11111111-1111-1111-1111-111111111111';

  // Construct High-Conversion WhatsApp Message Template
  const waMessage = `Halo ${ownerName} (${umkmName}),\n\nSaya tertarik memesan produk berikut dari E-Katalog Gumi Pengadangan Barat:\n- Produk: *${product.productName}*\n- Harga: *${formattedPrice}*\n\nMohon informasi ketersediaan stok dan alamat pengirimannya. Terima kasih!`;
  const waLink = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group hover:shadow-2xl hover:shadow-emerald-950/40 transition-all duration-300 border border-slate-800/80">
      
      {/* Image Container */}
      <div className="relative w-full h-52 bg-slate-900 overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.productName}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-600">
            <ShoppingBag className="w-12 h-12" />
          </div>
        )}

        {/* Category Overlay */}
        <div className="absolute top-3 left-3 z-10">
          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border backdrop-blur-md ${categoryInfo.bg}`}>
            {categoryInfo.text}
          </span>
        </div>

        {/* Availability Badge */}
        <div className="absolute top-3 right-3 z-10">
          {product.isAvailable ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/90 text-slate-950 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Ready
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">
              Pre-Order
            </span>
          )}
        </div>
      </div>

      {/* Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          
          {/* Owner & UMKM Attribution - Click to detail using slug */}
          <Link
            href={`/umkm/${umkmSlugOrId}`}
            className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-medium group/link"
          >
            <Store className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{umkmName}</span>
            <ExternalLink className="w-3 h-3 opacity-0 group-hover/link:opacity-100 transition-opacity" />
          </Link>

          {/* Product Title */}
          <h3 className="font-bold text-lg text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
            {product.productName}
          </h3>

          {/* Description */}
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {product.description || 'Produk lokal berkualitas buatan warga Pengadangan Barat.'}
          </p>
        </div>

        {/* Price & Direct WhatsApp Button */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-slate-500 block">Harga Lokal</span>
            <span className="font-extrabold text-lg text-amber-400">{formattedPrice}</span>
          </div>

          <a
            href={waLink}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-950/60 flex items-center gap-1.5 transition-all group-hover:scale-105"
          >
            <MessageSquare className="w-4 h-4" />
            Pesan via WA
          </a>
        </div>

      </div>

    </div>
  );
}
