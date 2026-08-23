'use client';

import React, { useState } from 'react';
import { UmkmCommodity, Category } from '@/lib/types';
import MapWrapper from '../map/MapWrapper';
import { X, MapPin, Save, Globe } from 'lucide-react';

interface CommodityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<UmkmCommodity>) => void;
  initialData?: UmkmCommodity | null;
}

export default function CommodityModal({ isOpen, onClose, onSave, initialData }: CommodityModalProps) {
  const [formData, setFormData] = useState<Partial<UmkmCommodity>>({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    category: initialData?.category || 'AGRICULTURE',
    ownerName: initialData?.ownerName || '',
    phoneNumber: initialData?.phoneNumber || '6281234567890',
    latitude: initialData?.latitude || -8.6277,
    longitude: initialData?.longitude || 116.4258,
    description: initialData?.description || '',
    address: initialData?.address || '',
  });

  const [showMapPicker, setShowMapPicker] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const generatedSlug = formData.slug || formData.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `umkm-${Date.now()}`;
    onSave({
      ...formData,
      slug: generatedSlug,
    });
    onClose();
  };

  const handleSelectMapLocation = (lat: number, lng: number) => {
    setFormData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-3xl rounded-3xl p-6 space-y-6 border border-slate-800 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg">
            <MapPin className="w-5 h-5" />
            <h3>{initialData ? 'Edit Data UMKM Komoditas' : 'Tambah Komoditas UMKM Baru'}</h3>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Nama UMKM / Usaha *</label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  const autoSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                  setFormData({ ...formData, name: val, slug: autoSlug });
                }}
                placeholder="Contoh: Tani Makmur Pengadangan"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">URL Slug UMKM (Route /umkm/[slug]) *</label>
              <input
                type="text"
                required
                value={formData.slug || ''}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="tani-makmur-pengadangan"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono text-emerald-400 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Kategori Komoditas *</label>
              <select
                value={formData.category || 'AGRICULTURE'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as Category })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-emerald-500 outline-none"
              >
                <option value="AGRICULTURE">🌾 Pertanian & Perkebunan</option>
                <option value="CRAFTS">🧵 Kerajinan & Tenun</option>
                <option value="CULINARY">☕ Kuliner & Olahan</option>
                <option value="LIVESTOCK">🐐 Peternakan</option>
                <option value="SERVICES">🔧 Jasa & Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Pemilik / Pengelola *</label>
              <input
                type="text"
                required
                value={formData.ownerName || ''}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                placeholder="Contoh: H. Amaq Sutrisno"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nomor WhatsApp (Format: 628xxx) *</label>
            <input
              type="text"
              required
              value={formData.phoneNumber || ''}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              placeholder="6281234567890"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-emerald-500 outline-none font-mono"
            />
          </div>

          {/* Map Coordinates & Picker */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-400" />
                Koordinat Geospasial GIS (Latitude & Longitude)
              </label>
              <button
                type="button"
                onClick={() => setShowMapPicker(!showMapPicker)}
                className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
              >
                <MapPin className="w-3.5 h-3.5" />
                {showMapPicker ? 'Sembunyikan Peta Picker' : 'Pilih Titik di Peta Interaktif'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-slate-500">Latitude</span>
                <input
                  type="number"
                  step="any"
                  required
                  value={formData.latitude || -8.6277}
                  onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500">Longitude</span>
                <input
                  type="number"
                  step="any"
                  required
                  value={formData.longitude || 116.4258}
                  onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                />
              </div>
            </div>

            {/* Embedded Map Picker */}
            {showMapPicker && (
              <div className="mt-2 rounded-2xl overflow-hidden border border-slate-800">
                <MapWrapper
                  commodities={[]}
                  center={[formData.latitude || -8.6277, formData.longitude || 116.4258]}
                  zoom={15}
                  interactiveSelectMode={true}
                  onSelectLocation={handleSelectMapLocation}
                  selectedLocation={{ lat: formData.latitude || -8.6277, lng: formData.longitude || 116.4258 }}
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Deskripsi Usaha</label>
            <textarea
              rows={3}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Deskripsi singkat komoditas dan hasil usaha..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Alamat Dusun / Lokasi Usaha</label>
            <input
              type="text"
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Dusun Barat, Desa Pengadangan Barat"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:border-emerald-500 outline-none"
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
              className="px-5 py-2.5 bg-emerald-500 text-slate-950 rounded-xl text-xs font-bold hover:bg-emerald-400 flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Simpan Data
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
