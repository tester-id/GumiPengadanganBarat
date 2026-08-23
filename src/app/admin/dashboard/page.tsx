'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_UMKMS, INITIAL_PRODUCTS } from '@/lib/dummy-data';
import { INITIAL_HERITAGE_SITES } from '@/lib/heritage-data';
import { UmkmCommodity, Product, HeritageSite } from '@/lib/types';
import CommodityModal from '@/components/admin/CommodityModal';
import ProductModal from '@/components/admin/ProductModal';
import HeritageSiteModal from '@/components/admin/HeritageSiteModal';
import {
  Shield,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  ShoppingBag,
  LogOut,
  Store,
  Loader2,
  UserCheck,
  ScrollText,
  QrCode,
  ExternalLink,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');

  const [umkms, setUmkms] = useState<UmkmCommodity[]>(INITIAL_UMKMS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [heritageSites, setHeritageSites] = useState<HeritageSite[]>(INITIAL_HERITAGE_SITES);

  const [activeTab, setActiveTab] = useState<'UMKM' | 'PRODUCTS' | 'HERITAGE'>('UMKM');

  // Modals
  const [isCommodityModalOpen, setIsCommodityModalOpen] = useState(false);
  const [editingCommodity, setEditingCommodity] = useState<UmkmCommodity | null>(null);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isHeritageModalOpen, setIsHeritageModalOpen] = useState(false);
  const [editingHeritage, setEditingHeritage] = useState<HeritageSite | null>(null);

  useEffect(() => {
    const supabase = createClient();

    // Check active Supabase Auth session
    const checkAuth = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        setIsAuthenticated(false);
        router.push('/admin/login');
      } else {
        setIsAuthenticated(true);
        setUserEmail(user.email || 'Admin Desa');
      }
    };

    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setIsAuthenticated(false);
        router.push('/admin/login');
      } else if (session) {
        setIsAuthenticated(true);
        setUserEmail(session.user.email || 'Admin Desa');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  // Commodity Handlers
  const handleSaveCommodity = (data: Partial<UmkmCommodity>) => {
    if (editingCommodity) {
      setUmkms((prev) =>
        prev.map((item) => (item.id === editingCommodity.id ? ({ ...item, ...data } as UmkmCommodity) : item))
      );
    } else {
      const newCommodity: UmkmCommodity = {
        id: `umkm-${Date.now()}`,
        name: data.name || 'UMKM Baru',
        category: data.category || 'AGRICULTURE',
        ownerName: data.ownerName || 'Pemilik',
        phoneNumber: data.phoneNumber || '6281234567890',
        latitude: data.latitude || -8.6277,
        longitude: data.longitude || 116.4258,
        description: data.description,
        address: data.address,
      };
      setUmkms((prev) => [newCommodity, ...prev]);
    }
    setEditingCommodity(null);
  };

  const handleDeleteCommodity = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data UMKM ini?')) {
      setUmkms((prev) => prev.filter((item) => item.id !== id));
      setProducts((prev) => prev.filter((p) => p.umkmId !== id));
    }
  };

  // Product Handlers
  const handleSaveProduct = (data: Partial<Product>) => {
    if (editingProduct) {
      setProducts((prev) =>
        prev.map((item) => (item.id === editingProduct.id ? ({ ...item, ...data } as Product) : item))
      );
    } else {
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        umkmId: data.umkmId || umkms[0]?.id || '',
        productName: data.productName || 'Produk Baru',
        price: data.price || 10000,
        imageUrl: data.imageUrl || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
        description: data.description,
        category: data.category || 'AGRICULTURE',
        isAvailable: data.isAvailable ?? true,
        umkm: data.umkm,
      };
      setProducts((prev) => [newProduct, ...prev]);
    }
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      setProducts((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // Heritage Site Handlers
  const handleSaveHeritage = (data: Partial<HeritageSite>) => {
    if (editingHeritage) {
      setHeritageSites((prev) =>
        prev.map((item) => (item.id === editingHeritage.id ? ({ ...item, ...data } as HeritageSite) : item))
      );
    } else {
      const slugVal = data.slug || data.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `situs-${Date.now()}`;
      const newSite: HeritageSite = {
        id: `heritage-${Date.now()}`,
        slug: slugVal,
        name: data.name || 'Situs Sejarah Baru',
        category: 'HERITAGE',
        subcategory: data.subcategory || 'Situs Bersejarah',
        orderInTrail: data.orderInTrail || heritageSites.length + 1,
        latitude: data.latitude || -8.6277,
        longitude: data.longitude || 116.4258,
        address: data.address || 'Pengadangan Barat',
        shortDescription: data.shortDescription || 'Deskripsi situs...',
        fullNarrative: data.fullNarrative || 'Narasi lengkap...',
        historicalHighlights: data.historicalHighlights || [data.shortDescription || 'Situs Bersejarah'],
        keyArtifactsOrRelics: data.keyArtifactsOrRelics || [],
        googleMapsUrl: data.googleMapsUrl || 'https://maps.google.com',
        galleryImages: data.galleryImages || [],
        videoUrl: data.videoUrl,
        qrCodeValue: `https://gumipengadanganbarat.desa.id/wisata-sejarah/${slugVal}`,
      };
      setHeritageSites((prev) => [...prev, newSite].sort((a, b) => a.orderInTrail - b.orderInTrail));
    }
    setEditingHeritage(null);
  };

  const handleDeleteHeritage = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data situs sejarah ini?')) {
      setHeritageSites((prev) => prev.filter((item) => item.id !== id));
    }
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <span className="text-sm font-medium">Memeriksa Sesi Supabase Auth...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Top Bar Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-lg shadow-emerald-950">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-white tracking-tight">Dashboard Admin GIS Desa</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                <UserCheck className="w-3 h-3" /> Supabase Protected
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Logged in as: <span className="text-slate-200 font-mono font-medium">{userEmail}</span>
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="px-4 py-2.5 bg-slate-900 border border-slate-800 hover:border-rose-500/50 hover:bg-rose-950/40 text-slate-300 hover:text-rose-400 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Keluar Admin
        </button>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-5 rounded-2xl border border-emerald-500/20 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Total UMKM Terdaftar</span>
            <span className="text-2xl font-black text-white">{umkms.length} Usaha</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-amber-500/20 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Produk E-Katalog</span>
            <span className="text-2xl font-black text-white">{products.length} Item</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-amber-500/30 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
            <ScrollText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Situs Wisata Sejarah</span>
            <span className="text-2xl font-black text-amber-400">{heritageSites.length} Titik Ziarah</span>
          </div>
        </div>
      </div>

      {/* Tab Controls & Add Buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-800 pb-4">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 w-full sm:w-auto overflow-x-auto">
          <button
            onClick={() => setActiveTab('UMKM')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'UMKM'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            Data UMKM ({umkms.length})
          </button>

          <button
            onClick={() => setActiveTab('PRODUCTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'PRODUCTS'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Produk E-Katalog ({products.length})
          </button>

          <button
            onClick={() => setActiveTab('HERITAGE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'HERITAGE'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ScrollText className="w-4 h-4" />
            Data Wisata Sejarah ({heritageSites.length})
          </button>
        </div>

        {/* Action Button */}
        {activeTab === 'UMKM' && (
          <button
            onClick={() => {
              setEditingCommodity(null);
              setIsCommodityModalOpen(true);
            }}
            className="w-full sm:w-auto px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            Tambah UMKM Baru
          </button>
        )}

        {activeTab === 'PRODUCTS' && (
          <button
            onClick={() => {
              setEditingProduct(null);
              setIsProductModalOpen(true);
            }}
            className="w-full sm:w-auto px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            Tambah Produk Baru
          </button>
        )}

        {activeTab === 'HERITAGE' && (
          <button
            onClick={() => {
              setEditingHeritage(null);
              setIsHeritageModalOpen(true);
            }}
            className="w-full sm:w-auto px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            Tambah Situs Sejarah Baru
          </button>
        )}

      </div>

      {/* Tab 1: UMKM Table */}
      {activeTab === 'UMKM' && (
        <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Nama UMKM</th>
                  <th className="px-6 py-4">Kategori</th>
                  <th className="px-6 py-4">Pemilik & Kontak WA</th>
                  <th className="px-6 py-4">Koordinat GIS</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {umkms.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-bold text-white text-sm block">{item.name}</span>
                      <span className="text-slate-500 text-[11px]">{item.address || 'Pengadangan Barat'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-800 text-emerald-400 border border-emerald-500/20">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-200 block">{item.ownerName}</span>
                      <span className="text-slate-400 font-mono text-[11px]">{item.phoneNumber}</span>
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-400">
                      Lat: {item.latitude.toFixed(4)} <br />
                      Lng: {item.longitude.toFixed(4)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingCommodity(item);
                            setIsCommodityModalOpen(true);
                          }}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCommodity(item.id)}
                          className="p-2 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Products Table */}
      {activeTab === 'PRODUCTS' && (
        <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Produk</th>
                  <th className="px-6 py-4">UMKM Pemilik</th>
                  <th className="px-6 py-4">Harga</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      {prod.imageUrl && (
                        <img
                          src={prod.imageUrl}
                          alt={prod.productName}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-800"
                        />
                      )}
                      <div>
                        <span className="font-bold text-white text-sm block">{prod.productName}</span>
                        <span className="text-slate-500 text-[11px]">{prod.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-200 block">{prod.umkm?.name || 'UMKM Desa'}</span>
                      <span className="text-slate-400 text-[11px]">{prod.umkm?.ownerName}</span>
                    </td>
                    <td className="px-6 py-4 font-bold text-amber-400 text-sm">
                      Rp {prod.price.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      {prod.isAvailable ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                          Ready
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400">
                          Pre-Order
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingProduct(prod);
                            setIsProductModalOpen(true);
                          }}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-2 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Wisata Sejarah Table */}
      {activeTab === 'HERITAGE' && (
        <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Urutan & Nama Situs</th>
                  <th className="px-6 py-4">Subkategori</th>
                  <th className="px-6 py-4">Koordinat Spasial</th>
                  <th className="px-6 py-4">Foto & QR Code</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {heritageSites.map((site) => (
                  <tr key={site.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <span className="w-7 h-7 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
                        {site.orderInTrail}
                      </span>
                      <div>
                        <span className="font-bold text-white text-sm block">{site.name}</span>
                        <span className="text-slate-500 font-mono text-[11px]">/wisata-sejarah/{site.slug}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-950 text-amber-400 border border-amber-800/60">
                        {site.subcategory}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-400">
                      Lat: {site.latitude.toFixed(4)} <br />
                      Lng: {site.longitude.toFixed(4)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-300 font-medium block">
                        {site.galleryImages?.length || 0} Foto Dokumentasi
                      </span>
                      <a
                        href={site.qrCodeValue}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-amber-400 hover:underline inline-flex items-center gap-1 mt-0.5"
                      >
                        <QrCode className="w-3 h-3" /> QR Plakat Link <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingHeritage(site);
                            setIsHeritageModalOpen(true);
                          }}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteHeritage(site.id)}
                          className="p-2 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <CommodityModal
        isOpen={isCommodityModalOpen}
        onClose={() => setIsCommodityModalOpen(false)}
        onSave={handleSaveCommodity}
        initialData={editingCommodity}
      />

      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={handleSaveProduct}
        initialData={editingProduct}
        umkmList={umkms}
      />

      <HeritageSiteModal
        isOpen={isHeritageModalOpen}
        onClose={() => setIsHeritageModalOpen(false)}
        onSave={handleSaveHeritage}
        initialData={editingHeritage}
      />

    </div>
  );
}
