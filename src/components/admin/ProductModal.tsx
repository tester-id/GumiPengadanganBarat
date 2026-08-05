'use client';

import React, { useState } from 'react';
import { Product, UmkmCommodity, Category } from '@/lib/types';
import { X, ShoppingBag, Save, Upload } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Product>) => void;
  initialData?: Product | null;
  umkmList: UmkmCommodity[];
}

export default function ProductModal({ isOpen, onClose, onSave, initialData, umkmList }: ProductModalProps) {
  const [formData, setFormData] = useState<Partial<Product>>({
    productName: initialData?.productName || '',
    umkmId: initialData?.umkmId || (umkmList[0]?.id || ''),
    price: initialData?.price || 10000,
    category: initialData?.category || 'AGRICULTURE',
    imageUrl: initialData?.imageUrl || '',
    description: initialData?.description || '',
    isAvailable: initialData?.isAvailable ?? true,
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedUmkm = umkmList.find((u) => u.id === formData.umkmId);
    onSave({
      ...formData,
      umkm: selectedUmkm || null,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-xl rounded-3xl p-6 space-y-6 border border-slate-800 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-lg">
            <ShoppingBag className="w-5 h-5" />
            <h3>{initialData ? 'Edit Produk E-Katalog' : 'Tambah Produk Baru'}</h3>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Produk *</label>
            <input
              type="text"
              required
              value={formData.productName || ''}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
              placeholder="Contoh: Beras Organik Pandan Wangi 5kg"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Pilih UMKM Pemilik *</label>
              <select
                required
                value={formData.umkmId || ''}
                onChange={(e) => {
                  const id = e.target.value;
                  const umkm = umkmList.find((u) => u.id === id);
                  setFormData({ ...formData, umkmId: id, category: umkm?.category || formData.category });
                }}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
              >
                {umkmList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.ownerName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Harga Produk (IDR) *</label>
              <input
                type="number"
                min="0"
                step="500"
                required
                value={formData.price || 0}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none font-extrabold text-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Kategori Produk</label>
              <select
                value={formData.category || 'AGRICULTURE'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as Category })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
              >
                <option value="AGRICULTURE">Pertanian</option>
                <option value="CRAFTS">Tenun / Kerajinan</option>
                <option value="CULINARY">Kuliner</option>
                <option value="LIVESTOCK">Peternakan</option>
                <option value="SERVICES">Jasa</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Status Ketersediaan</label>
              <select
                value={formData.isAvailable ? 'true' : 'false'}
                onChange={(e) => setFormData({ ...formData, isAvailable: e.target.value === 'true' })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
              >
                <option value="true">Ready / Siap Kirim</option>
                <option value="false">Pre-Order / Habis</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">URL Gambar Produk (Supabase Storage / Image Link)</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={formData.imageUrl || ''}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Deskripsi Lengkap Produk</label>
            <textarea
              rows={3}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Deskripsikan keunggulan produk lokal ini..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-amber-500 text-slate-950 rounded-xl text-xs font-bold hover:bg-amber-400 flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Simpan Produk
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
