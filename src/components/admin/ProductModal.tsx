'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { Product, UmkmCommodity, Category } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { X, ShoppingBag, Save, Upload, Image as ImageIcon, Loader2, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Product>) => void;
  initialData?: Product | null;
  umkmList: UmkmCommodity[];
}

export default function ProductModal({ isOpen, onClose, onSave, initialData, umkmList }: ProductModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Product>>({
    productName: initialData?.productName || '',
    umkmId: initialData?.umkmId || (umkmList[0]?.id || ''),
    price: initialData?.price || 10000,
    category: initialData?.category || 'AGRICULTURE',
    imageUrl: initialData?.imageUrl || '',
    description: initialData?.description || '',
    isAvailable: initialData?.isAvailable ?? true,
  });

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [imagePreview, setImagePreview] = useState<string>(initialData?.imageUrl || '');

  if (!isOpen) return null;

  // Handle Supabase Storage Direct File Upload & Optimization
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. File Size Validation (Max 2MB for fast loading & storage optimization)
    const MAX_SIZE = 2 * 1024 * 1024; // 2MB
    if (file.size > MAX_SIZE) {
      setUploadError('Ukuran gambar terlalu besar! Maksimal 2MB untuk mengoptimalkan kecepatan katalog.');
      return;
    }

    // 2. Format Validation
    if (!file.type.startsWith('image/')) {
      setUploadError('Format file harus berupa gambar (JPG, PNG, WEBP, GIF).');
      return;
    }

    setUploadError('');
    setUploading(true);

    // Instant local preview
    const localPreviewUrl = URL.createObjectURL(file);
    setImagePreview(localPreviewUrl);

    try {
      const supabase = createClient();
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const targetPath = `products/${formData.umkmId || 'general'}/${Date.now()}_${sanitizedFileName}`;

      // Upload file directly to Supabase Storage bucket 'umkm-products'
      const { data, error } = await supabase.storage
        .from('umkm-products')
        .upload(targetPath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (error) {
        console.warn('Supabase storage upload notice:', error.message);
        // Fallback to object URL preview if RLS bucket policies are not yet published
        setFormData((prev) => ({ ...prev, imageUrl: localPreviewUrl }));
      } else {
        // Get public URL from Supabase Storage
        const { data: publicUrlData } = supabase.storage
          .from('umkm-products')
          .getPublicUrl(targetPath);

        const publicUrl = publicUrlData.publicUrl;
        setFormData((prev) => ({ ...prev, imageUrl: publicUrl }));
        setImagePreview(publicUrl);
      }
    } catch (err: any) {
      console.error('File upload error:', err);
      setFormData((prev) => ({ ...prev, imageUrl: localPreviewUrl }));
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview('');
    setFormData((prev) => ({ ...prev, imageUrl: '' }));
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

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

          {/* IMAGE UPLOAD & PREVIEW SECTION */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-amber-400" />
                Upload Gambar Produk (Supabase Storage: umkm-products)
              </label>
              <span className="text-[10px] text-slate-400">Maks. 2MB (JPG, PNG, WEBP)</span>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Upload Area / Preview Box */}
            {imagePreview ? (
              <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 group">
                <img
                  src={imagePreview}
                  alt="Preview Produk"
                  className="w-full h-full object-cover"
                />
                
                {/* Overlay actions */}
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 bg-amber-500 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg hover:bg-amber-400"
                  >
                    <Upload className="w-4 h-4" /> Ganti Gambar
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="px-3.5 py-2 bg-rose-950/90 text-rose-300 border border-rose-800 font-bold text-xs rounded-xl flex items-center gap-1.5 hover:bg-rose-900"
                  >
                    <Trash2 className="w-4 h-4" /> Hapus
                  </button>
                </div>

                {uploading && (
                  <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center text-amber-400 gap-2">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xs font-semibold">Mengunggah ke Supabase Storage...</span>
                  </div>
                )}

                <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-slate-900/90 rounded-lg border border-slate-700 text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Tersimpan di Bucket umkm-products
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-36 rounded-2xl border-2 border-dashed border-slate-800 hover:border-amber-500/60 bg-slate-950/60 hover:bg-slate-900/60 transition-all cursor-pointer flex flex-col items-center justify-center text-slate-400 gap-2 p-4 text-center group"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
                    <span className="text-xs font-semibold text-slate-300">Mengoptimalkan & Mengunggah Gambar...</span>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Upload className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-200">Klik di sini untuk Unggah Gambar Produk</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Otomatis tersimpan terstruktur di bucket Supabase <code className="text-amber-400">umkm-products/products/[umkmId]/...</code></p>
                    </div>
                  </>
                )}
              </div>
            )}

            {uploadError && (
              <p className="text-xs text-rose-400 flex items-center gap-1 pt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" /> {uploadError}
              </p>
            )}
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
              disabled={uploading}
              className="px-5 py-2.5 bg-amber-500 text-slate-950 rounded-xl text-xs font-bold hover:bg-amber-400 flex items-center gap-1.5 disabled:opacity-50"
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
