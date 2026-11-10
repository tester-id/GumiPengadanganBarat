import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Category, Product } from '@/lib/types';
import { CheckCircle, ExternalLink, MessageSquare, ShoppingBag, Store } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  /**
   * Set on the first row above the fold. Everything else stays lazy, which is
   * the single biggest image win on a catalogue page.
   */
  priority?: boolean;
}

const CATEGORY_BADGES: Record<Category, { className: string; label: string }> = {
  AGRICULTURE: { className: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400', label: 'Pertanian' },
  CRAFTS: { className: 'bg-blue-500/10 border-blue-500/30 text-blue-400', label: 'Kerajinan' },
  CULINARY: { className: 'bg-amber-500/10 border-amber-500/30 text-amber-400', label: 'Kuliner' },
  SERVICES: { className: 'bg-purple-500/10 border-purple-500/30 text-purple-400', label: 'Jasa' },
  LIVESTOCK: { className: 'bg-rose-500/10 border-rose-500/30 text-rose-400', label: 'Peternakan' },
  HERITAGE: { className: 'bg-amber-500/10 border-amber-500/30 text-amber-400', label: 'Wisata Sejarah' },
};

const priceFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/**
 * Deliberately NOT a client component. It has no state and no event handlers -
 * every interaction is a plain link - so rendering it on the server keeps it
 * out of the JS bundle entirely. On the homepage that is ~8 cards of markup
 * with zero hydration cost.
 */
export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const category = product.category ?? 'AGRICULTURE';
  const badge = CATEGORY_BADGES[category] ?? CATEGORY_BADGES.AGRICULTURE;
  const formattedPrice = priceFormatter.format(product.price);

  const umkm = product.umkm;
  const umkmName = umkm?.name ?? 'UMKM Pengadangan Barat';
  const detailHref = umkm?.slug ? `/umkm/${umkm.slug}` : null;

  /*
    The old card fell back to a hard-coded phone number and a hard-coded UUID
    when `product.umkm` was missing, so a data problem silently produced a
    "Pesan via WA" button pointing at a stranger. Without a real contact the
    button is now replaced by an honest disabled state.
  */
  const waLink = umkm?.phoneNumber
    ? `https://wa.me/${umkm.phoneNumber}?text=${encodeURIComponent(
        `Halo ${umkm.ownerName} (${umkmName}),\n\n` +
          `Saya tertarik memesan produk berikut dari E-Katalog Gumi Pengadangan Barat:\n` +
          `- Produk: *${product.productName}*\n` +
          `- Harga: *${formattedPrice}*\n\n` +
          `Mohon informasi ketersediaan stok dan alamat pengirimannya. Terima kasih!`
      )}`
    : null;

  return (
    <article className="glass-card group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/80">
      <div className="relative h-48 w-full overflow-hidden bg-slate-900 sm:h-52">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.productName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            priority={priority}
            loading={priority ? undefined : 'lazy'}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-900 text-slate-600">
            <ShoppingBag className="h-12 w-12" aria-hidden="true" />
          </div>
        )}

        <div className="absolute left-3 top-3 z-10">
          <span className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${badge.className}`}>
            {badge.label}
          </span>
        </div>

        <div className="absolute right-3 top-3 z-10">
          {product.isAvailable ? (
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              <CheckCircle className="h-3 w-3" aria-hidden="true" /> Ready
            </span>
          ) : (
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-400">
              Pre-Order
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
        <div className="space-y-2">
          {detailHref ? (
            <Link
              href={detailHref}
              className="group/link inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{umkmName}</span>
              <ExternalLink
                className="h-3 w-3 opacity-0 transition-opacity group-hover/link:opacity-100"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{umkmName}</span>
            </span>
          )}

          <h3 className="line-clamp-2 text-lg font-bold text-white transition-colors group-hover:text-emerald-400">
            {product.productName}
          </h3>

          {product.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">{product.description}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
          <div>
            <span className="block text-[10px] text-slate-500">Harga Lokal</span>
            <span className="text-lg font-extrabold text-amber-400">{formattedPrice}</span>
          </div>

          {waLink ? (
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-950/60 transition-colors hover:from-emerald-400 hover:to-teal-400"
              aria-label={`Pesan ${product.productName} via WhatsApp`}
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Pesan via WA
            </a>
          ) : (
            <span className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-500">
              Kontak belum tersedia
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
