'use client';

import React, { useState, useRef } from 'react';
import { HeritageSite } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { X, ScrollText, Save, Upload, MapPin, Loader2, Trash2, CheckCircle2, AlertCircle, Link as LinkIcon, Video, Globe } from 'lucide-react';

interface HeritageSiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<HeritageSite>) => void;
  initialData?: HeritageSite | null;
}

export default function HeritageSiteModal({ isOpen, onClose, onSave, initialData }: HeritageSiteModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<HeritageSite>>({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    subcategory: initialData?.subcategory || 'Hutan Sakral & Batu Keramat',
    orderInTrail: initialData?.orderInTrail || 1,
    latitude: initialData?.latitude || -8.6277,
    longitude: initialData?.longitude || 116.4258,
    address: initialData?.address || '',
    shortDescription: initialData?.shortDescription || '',
    fullNarrative: initialData?.fullNarrative || '',
    googleMapsUrl: initialData?.googleMapsUrl || 'https://maps.google.com',
    videoUrl: initialData?.videoUrl || '',
    galleryImages: initialData?.galleryImages || [],
  });

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');

  if (!isOpen) return null;

  // Handle Supabase Storage Upload for Heritage Photos
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_SIZE = 2 * 1024 * 1024; // 2MB
    if (file.size > MAX_SIZE) {
      setUploadError('Ukuran gambar terlalu besar! Maksimal 2MB untuk optimasi kecepatan katalog.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setUploadError('Format file harus berupa gambar (JPG, PNG, WEBP, GIF).');
      return;
    }

    setUploadError('');
    setUploading(true);

    const localPreviewUrl = URL.createObjectURL(file);

    try {
      const supabase = createClient();
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const targetPath = `heritage/${Date.now()}_${sanitizedFileName}`;

      const { data, error } = await supabase.storage
        .from('umkm-products')
        .upload(targetPath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (error) {
        console.warn('Storage upload fallback notice:', error.message);
        setFormData((prev) => ({
          ...prev,
          galleryImages: [...(prev.galleryImages || []), localPreviewUrl],
        }));
      } else {
        const { data: publicUrlData } = supabase.storage
          .from('umkm-products')
          .getPublicUrl(targetPath);

        const publicUrl = publicUrlData.publicUrl;
        setFormData((prev) => ({
          ...prev,
          galleryImages: [...(prev.galleryImages || []), publicUrl],
        }));
      }
    } catch (err: any) {
      console.error('File upload error:', err);
      setFormData((prev) => ({
        ...prev,
        galleryImages: [...(prev.galleryImages || []), localPreviewUrl],
      }));
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageLink = () => {
    if (!newImageUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      galleryImages: [...(prev.galleryImages || []), newImageUrl.trim()],
    }));
    setNewImageUrl('');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setFormData((prev) => ({
      ...prev,
      galleryImages: (prev.galleryImages || []).filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const generatedSlug = formData.slug || formData.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `situs-${Date.now()}`;
    const qrCodeValue = `https://gumipengadanganbarat.desa.id/wisata-sejarah/${generatedSlug}`;
    
    onSave({
      ...formData,
      slug: generatedSlug,
      category: 'HERITAGE',
      qrCodeValue,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 space-y-6 border border-slate-800 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-lg">
            <ScrollText className="w-5 h-5" />
            <h3>{initialData ? 'Edit Data Wisata Sejarah' : 'Tambah Situs Wisata Sejarah Baru'}</h3>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Situs Sejarah & Religi *</label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => {
                const nameVal = e.target.value;
                const autoSlug = nameVal.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                setFormData({ ...formData, name: nameVal, slug: autoSlug });
              }}
              placeholder="Contoh: Situs Kerembong & Batu Gong"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">URL Slug Situs *</label>
              <input
                type="text"
                required
                value={formData.slug || ''}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="kerembong-batu-gong"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono text-amber-400 focus:border-amber-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Urutan Rute Ziarah (1, 2, 3...) *</label>
              <input
                type="number"
                min="1"
                required
                value={formData.orderInTrail || 1}
                onChange={(e) => setFormData({ ...formData, orderInTrail: parseInt(e.target.value) || 1 })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Subkategori Situs *</label>
            <input
              type="text"
              required
              value={formData.subcategory || ''}
              onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
              placeholder="Contoh: Hutan Sakral, Batu Keramat & Masjid Kuno"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Latitude Spasial *</label>
              <input
                type="number"
                step="any"
                required
                value={formData.latitude || 0}
                onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                placeholder="-8.6235"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Longitude Spasial *</label>
              <input
                type="number"
                step="any"
                required
                value={formData.longitude || 0}
                onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                placeholder="116.4290"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Alamat / Dusun Lokasi Situs *</label>
            <input
              type="text"
              required
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Kawasan Hutan Sakral Kerembong, Dusun Timur, Desa Pengadangan Barat"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Ringkasan Singkat Situs (Excerpt) *</label>
            <textarea
              rows={2}
              required
              value={formData.shortDescription || ''}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              placeholder="Ringkasan singkat cerita sejarah situs..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Narasi Sejarah Lengkap (Hasil Kurasi Sesepuh) *</label>
            <textarea
              rows={5}
              required
              value={formData.fullNarrative || ''}
              onChange={(e) => setFormData({ ...formData, fullNarrative: e.target.value })}
              placeholder="Tuliskan narasi lengkap penelusuran sejarah situs religi di sini..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Link Google Maps *</label>
              <input
                type="url"
                required
                value={formData.googleMapsUrl || ''}
                onChange={(e) => setFormData({ ...formData, googleMapsUrl: e.target.value })}
                placeholder="https://maps.app.goo.gl/..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Link Video Dokumenter Embed (YouTube)</label>
              <input
                type="url"
                value={formData.videoUrl || ''}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/embed/..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          {/* IMAGE UPLOAD & GALLERY MANAGEMENT SECTION */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-amber-400" />
                Foto Dokumentasi Situs (Supabase Storage: umkm-products)
              </label>
              <span className="text-[10px] text-slate-400">Maks 2MB per gambar</span>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* List of Current Photos */}
            {formData.galleryImages && formData.galleryImages.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {formData.galleryImages.map((img, idx) => (
                  <div key={idx} className="relative h-24 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 group">
                    <img src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-rose-950/90 text-rose-300 rounded-lg hover:bg-rose-900 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Button */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-amber-500/60 text-amber-400 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {uploading ? 'Mengunggah...' : 'Unggah Foto Baru'}
              </button>

              <div className="flex-1 flex gap-1">
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="Atau tempelkan Link URL Gambar..."
                  className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageLink}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold"
                >
                  Tambah URL
                </button>
              </div>
            </div>

            {uploadError && (
              <p className="text-xs text-rose-400 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" /> {uploadError}
              </p>
            )}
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
              Simpan Data Situs Sejarah
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
