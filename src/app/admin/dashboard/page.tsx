'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Edit2,
  ExternalLink,
  Loader2,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  ScrollText,
  Shield,
  ShoppingBag,
  Store,
  Trash2,
} from 'lucide-react';
import CommodityModal from '@/components/admin/CommodityModal';
import HeritageSiteModal from '@/components/admin/HeritageSiteModal';
import ProductModal from '@/components/admin/ProductModal';
import { TableSkeleton } from '@/components/admin/TableSkeleton';
import { createClient } from '@/lib/supabase/client';
import { ApiError, deleteEntity } from '@/lib/admin-client';
import { mapCommodity, mapHeritageSite, mapProduct } from '@/lib/data/mappers';
import type { HeritageSite, Product, PublicationStatus, UmkmCommodity } from '@/lib/types';

/**
 * Admin dashboard.
 *
 * Authentication is handled by `src/middleware.ts`, which redirects an
 * anonymous request to `/admin/login` before this module is ever served. The
 * previous version guarded itself with a `useEffect` redirect, which meant the
 * whole dashboard bundle shipped to anonymous visitors and admin chrome painted
 * for a moment before the redirect fired. What remains here is a session
 * *listener*, so a sign-out or an expiry in another tab moves this one too.
 *
 * Reads use the browser Supabase client (RLS shows the admin drafts as well as
 * published rows); writes go through `/api/*` so they pass `src/lib/validation.ts`.
 */

type TabKey = 'UMKM' | 'PRODUCTS' | 'HERITAGE';

const STATUS_BADGE: Record<PublicationStatus, string> = {
  PUBLISHED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  DRAFT: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
  ARCHIVED: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
};

const STATUS_LABEL: Record<PublicationStatus, string> = {
  PUBLISHED: 'Terbit',
  DRAFT: 'Draft',
  ARCHIVED: 'Arsip',
};

function StatusBadge({ status }: { status?: PublicationStatus }) {
  const value = status ?? 'DRAFT';
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[value]}`}
    >
      {STATUS_LABEL[value]}
    </span>
  );
}

const priceFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export default function AdminDashboardPage() {
  const router = useRouter();

  const [userEmail, setUserEmail] = useState('');
  const [umkms, setUmkms] = useState<UmkmCommodity[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [heritageSites, setHeritageSites] = useState<HeritageSite[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('UMKM');

  const [commodityModal, setCommodityModal] = useState<{ open: boolean; editing: UmkmCommodity | null }>({
    open: false,
    editing: null,
  });
  const [productModal, setProductModal] = useState<{ open: boolean; editing: Product | null }>({
    open: false,
    editing: null,
  });
  const [heritageModal, setHeritageModal] = useState<{ open: boolean; editing: HeritageSite | null }>({
    open: false,
    editing: null,
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const supabase = createClient();

      // One round trip instead of three sequential awaits.
      const [heritageResult, umkmResult, productResult] = await Promise.all([
        supabase.from('heritage_sites').select('*').order('order_in_trail', { ascending: true }),
        supabase.from('umkm_commodities').select('*').order('created_at', { ascending: false }),
        supabase
          .from('products')
          .select('*, umkm_commodities(*)')
          .order('created_at', { ascending: false }),
      ]);

      const failure = heritageResult.error ?? umkmResult.error ?? productResult.error;
      if (failure) throw failure;

      setHeritageSites((heritageResult.data ?? []).map(mapHeritageSite));
      setUmkms((umkmResult.data ?? []).map(mapCommodity));
      setProducts((productResult.data ?? []).map(mapProduct));
    } catch (error) {
      // No dummy-data fallback: an admin must be able to tell "the database is
      // unreachable" apart from "there are no records yet", or they will keep
      // re-entering rows that are already there.
      setLoadError(
        (error as { message?: string })?.message ??
          'Gagal memuat data dari Supabase. Periksa koneksi dan konfigurasi environment.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? '');
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      // Middleware guards navigation, but a token that expires while this tab
      // sits open would otherwise leave a dead dashboard on screen.
      if (event === 'SIGNED_OUT') router.replace('/admin/login');
    });

    void fetchAll();
    return () => subscription.unsubscribe();
  }, [fetchAll, router]);

  const handleLogout = async () => {
    await createClient().auth.signOut();
    router.replace('/admin/login');
  };

  const handleDelete = async (
    kind: 'commodities' | 'products' | 'heritage',
    id: string,
    label: string
  ) => {
    if (!window.confirm(`Hapus "${label}"? Tindakan ini tidak dapat dibatalkan.`)) return;

    setBusyId(id);
    setActionError(null);
    try {
      await deleteEntity(kind, id);
      await fetchAll();
    } catch (error) {
      setActionError(
        error instanceof ApiError ? error.message : 'Gagal menghapus data. Coba lagi.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const counts = useMemo(
    () => ({
      UMKM: umkms.length,
      PRODUCTS: products.length,
      HERITAGE: heritageSites.length,
      draft:
        umkms.filter((item) => item.status !== 'PUBLISHED').length +
        products.filter((item) => item.status !== 'PUBLISHED').length +
        heritageSites.filter((item) => item.status !== 'PUBLISHED').length,
    }),
    [umkms, products, heritageSites]
  );

  const tabs: { key: TabKey; label: string; icon: React.ReactNode; count: number }[] = [
    { key: 'UMKM', label: 'UMKM', icon: <Store className="h-4 w-4" aria-hidden="true" />, count: counts.UMKM },
    {
      key: 'PRODUCTS',
      label: 'Produk',
      icon: <ShoppingBag className="h-4 w-4" aria-hidden="true" />,
      count: counts.PRODUCTS,
    },
    {
      key: 'HERITAGE',
      label: 'Situs Sejarah',
      icon: <ScrollText className="h-4 w-4" aria-hidden="true" />,
      count: counts.HERITAGE,
    },
  ];

  return (
    <div className="mx-auto min-h-screen max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="glass-panel flex flex-col gap-4 rounded-3xl border border-slate-800 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Shield className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white sm:text-2xl">Portal Admin Desa</h1>
            <p className="text-xs text-slate-400">
              {userEmail ? `Masuk sebagai ${userEmail}` : 'Memuat sesi...'}
              {counts.draft > 0 && (
                <span className="ml-2 text-amber-400">· {counts.draft} data belum terbit</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchAll}
            disabled={loading}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Muat Ulang
          </button>
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" /> Lihat Situs
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-800 bg-rose-950/60 px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-900/60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" /> Keluar
          </button>
        </div>
      </header>

      {(loadError || actionError) && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-rose-800 bg-rose-950/60 p-4 text-xs font-semibold text-rose-300"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {loadError ?? actionError}
        </p>
      )}

      <div
        className="scroll-rail flex items-center gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Jenis data"
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
              activeTab === tab.key
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            {tab.icon} {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton />
      ) : (
        <section className="glass-panel space-y-4 rounded-3xl border border-slate-800 p-4 sm:p-6">
          {activeTab === 'UMKM' && (
            <>
              <SectionBar
                title="Data UMKM & Komoditas"
                onAdd={() => setCommodityModal({ open: true, editing: null })}
                addLabel="Tambah UMKM"
              />
              {umkms.length === 0 ? (
                <EmptyRow message="Belum ada UMKM terdaftar." />
              ) : (
                <ul className="space-y-3">
                  {umkms.map((umkm) => (
                    <RowCard
                      key={umkm.id}
                      title={umkm.name}
                      status={umkm.status}
                      meta={[
                        `Pemilik: ${umkm.ownerName}`,
                        `WA: ${umkm.phoneNumber}`,
                        `${umkm.latitude.toFixed(5)}, ${umkm.longitude.toFixed(5)}`,
                      ]}
                      href={umkm.status === 'PUBLISHED' ? `/umkm/${umkm.slug}` : undefined}
                      busy={busyId === umkm.id}
                      onEdit={() => setCommodityModal({ open: true, editing: umkm })}
                      onDelete={() => handleDelete('commodities', umkm.id, umkm.name)}
                    />
                  ))}
                </ul>
              )}
            </>
          )}

          {activeTab === 'PRODUCTS' && (
            <>
              <SectionBar
                title="Produk E-Katalog"
                onAdd={() => setProductModal({ open: true, editing: null })}
                addLabel="Tambah Produk"
                disabled={umkms.length === 0}
                disabledHint="Tambahkan UMKM terlebih dahulu"
              />
              {products.length === 0 ? (
                <EmptyRow message="Belum ada produk terdaftar." />
              ) : (
                <ul className="space-y-3">
                  {products.map((product) => (
                    <RowCard
                      key={product.id}
                      title={product.productName}
                      status={product.status}
                      meta={[
                        product.umkm?.name ?? 'UMKM tidak ditemukan',
                        priceFormatter.format(product.price),
                        product.isAvailable ? 'Stok tersedia' : 'Pre-order',
                      ]}
                      busy={busyId === product.id}
                      onEdit={() => setProductModal({ open: true, editing: product })}
                      onDelete={() => handleDelete('products', product.id, product.productName)}
                    />
                  ))}
                </ul>
              )}
            </>
          )}

          {activeTab === 'HERITAGE' && (
            <>
              <SectionBar
                title="Situs Wisata Sejarah & Religi"
                onAdd={() => setHeritageModal({ open: true, editing: null })}
                addLabel="Tambah Situs"
              />
              {heritageSites.length === 0 ? (
                <EmptyRow message="Belum ada situs sejarah terdaftar." />
              ) : (
                <ul className="space-y-3">
                  {heritageSites.map((site) => (
                    <RowCard
                      key={site.id}
                      title={`Titik ${site.orderInTrail} · ${site.name}`}
                      status={site.status}
                      meta={[site.subcategory, site.address]}
                      href={site.status === 'PUBLISHED' ? `/histories/${site.slug}` : undefined}
                      busy={busyId === site.id}
                      onEdit={() => setHeritageModal({ open: true, editing: site })}
                      onDelete={() => handleDelete('heritage', site.id, site.name)}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      )}

      {/*
        Keyed on the record id so React discards the previous form state when a
        different row is opened. Without the key, editing row B right after row A
        re-used A's `useState` initial values.
      */}
      {commodityModal.open && (
        <CommodityModal
          key={commodityModal.editing?.id ?? 'new-commodity'}
          isOpen
          onClose={() => setCommodityModal({ open: false, editing: null })}
          onSaved={fetchAll}
          initialData={commodityModal.editing}
        />
      )}

      {productModal.open && (
        <ProductModal
          key={productModal.editing?.id ?? 'new-product'}
          isOpen
          onClose={() => setProductModal({ open: false, editing: null })}
          onSaved={fetchAll}
          initialData={productModal.editing}
          umkmList={umkms}
        />
      )}

      {heritageModal.open && (
        <HeritageSiteModal
          key={heritageModal.editing?.id ?? 'new-heritage'}
          isOpen
          onClose={() => setHeritageModal({ open: false, editing: null })}
          onSaved={fetchAll}
          initialData={heritageModal.editing}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function SectionBar({
  title,
  onAdd,
  addLabel,
  disabled,
  disabledHint,
}: {
  title: string;
  onAdd: () => void;
  addLabel: string;
  disabled?: boolean;
  disabledHint?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
      <h2 className="text-base font-black text-white sm:text-lg">{title}</h2>
      <button
        type="button"
        onClick={onAdd}
        disabled={disabled}
        title={disabled ? disabledHint : undefined}
        className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> {addLabel}
      </button>
    </div>
  );
}

function EmptyRow({ message }: { message: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-slate-800 py-10 text-center text-sm text-slate-500">
      {message}
    </p>
  );
}

function RowCard({
  title,
  status,
  meta,
  href,
  busy,
  onEdit,
  onDelete,
}: {
  title: string;
  status?: PublicationStatus;
  meta: (string | null | undefined)[];
  href?: string;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-sm font-bold text-white">{title}</h3>
          <StatusBadge status={status} />
        </div>
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
          {meta.filter(Boolean).map((entry, index) => (
            <span key={index} className="inline-flex items-center gap-1">
              {index === 0 && <MapPin className="h-3 w-3 text-slate-600" aria-hidden="true" />}
              {entry}
            </span>
          ))}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {href && (
          <Link
            href={href}
            target="_blank"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:text-emerald-400"
            aria-label={`Buka halaman publik ${title}`}
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
        <button
          type="button"
          onClick={onEdit}
          disabled={busy}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:text-emerald-400 disabled:opacity-50"
          aria-label={`Edit ${title}`}
        >
          <Edit2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={busy}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-900 bg-rose-950/50 text-rose-400 hover:bg-rose-900/60 disabled:opacity-50"
          aria-label={`Hapus ${title}`}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </li>
  );
}
