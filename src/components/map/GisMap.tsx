'use client';

import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { UmkmCommodity, Category } from '@/lib/types';
import { MapPin, Phone, ExternalLink, Info, Search } from 'lucide-react';

interface GisMapProps {
  commodities: UmkmCommodity[];
  center?: [number, number];
  zoom?: number;
  interactiveSelectMode?: boolean;
  onSelectLocation?: (lat: number, lng: number) => void;
  selectedLocation?: { lat: number; lng: number } | null;
}

const CATEGORY_COLORS: Record<Category, { bg: string; border: string; text: string; hex: string }> = {
  AGRICULTURE: { bg: 'bg-emerald-500', border: 'border-emerald-300', text: 'text-emerald-400', hex: '#10b981' },
  CRAFTS: { bg: 'bg-blue-500', border: 'border-blue-300', text: 'text-blue-400', hex: '#3b82f6' },
  CULINARY: { bg: 'bg-amber-500', border: 'border-amber-300', text: 'text-amber-400', hex: '#f59e0b' },
  SERVICES: { bg: 'bg-purple-500', border: 'border-purple-300', text: 'text-purple-400', hex: '#8b5cf6' },
  LIVESTOCK: { bg: 'bg-rose-500', border: 'border-rose-300', text: 'text-rose-400', hex: '#ef4444' },
  HERITAGE: { bg: 'bg-amber-600', border: 'border-amber-400', text: 'text-amber-400', hex: '#d97706' },
};

const CATEGORY_LABELS: Record<Category, string> = {
  AGRICULTURE: 'Pertanian & Perkebunan',
  CRAFTS: 'Kerajinan & Tenun',
  CULINARY: 'Kuliner & Olahan',
  SERVICES: 'Jasa & Bengkel',
  LIVESTOCK: 'Peternakan',
  HERITAGE: 'Wisata Sejarah & Religi',
};

// Helper function to create SVG DivIcons for Leaflet markers
const createCategoryIcon = (category: Category, isSelected = false) => {
  const color = CATEGORY_COLORS[category] || CATEGORY_COLORS.AGRICULTURE;
  const size = isSelected ? 42 : 36;
  const ring = isSelected ? 'ring-4 ring-white shadow-2xl scale-110' : 'shadow-lg';

  const html = `
    <div style="
      background-color: ${color.hex};
      width: ${size}px;
      height: ${size}px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: justify;
      justify-content: center;
      align-items: center;
      border: 2px solid #ffffff;
      box-shadow: 0 10px 15px -3px rgba(0,0,0,0.5);
      cursor: pointer;
    " class="${ring}">
      <div style="
        transform: rotate(45deg);
        color: white;
        font-weight: bold;
        font-size: 14px;
      ">📍</div>
    </div>
  `;

  return L.divIcon({
    html: html,
    className: 'custom-leaflet-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

// Component to handle map clicks when in location picking mode
function LocationPickerEvents({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function GisMap({
  commodities = [],
  center = [-8.6277, 116.4258],
  zoom = 14,
  interactiveSelectMode = false,
  onSelectLocation,
  selectedLocation,
}: GisMapProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCommodities, setActiveCommodities] = useState<UmkmCommodity[]>(commodities);

  useEffect(() => {
    let filtered = commodities;
    if (selectedCategory !== 'ALL') {
      filtered = filtered.filter((c) => c.category === selectedCategory);
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.ownerName.toLowerCase().includes(q) ||
          (c.description && c.description.toLowerCase().includes(q))
      );
    }
    setActiveCommodities(filtered);
  }, [selectedCategory, searchQuery, commodities]);

  return (
    <div className="w-full space-y-4">
      {/* Search & Category Filter Toolbar */}
      {!interactiveSelectMode && (
        <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-center">
          
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari UMKM atau komoditas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedCategory === 'ALL'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-950'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              Semua ({commodities.length})
            </button>

            {(['AGRICULTURE', 'CRAFTS', 'CULINARY', 'LIVESTOCK', 'SERVICES', 'HERITAGE'] as Category[]).map((cat) => {
              const count = commodities.filter((c) => c.category === cat).length;
              const style = CATEGORY_COLORS[cat];
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? `${style.bg} text-slate-950 font-bold shadow-md`
                      : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-slate-950' : style.bg}`} />
                  {CATEGORY_LABELS[cat]} ({count})
                </button>
              );
            })}
          </div>

        </div>
      )}

      {/* Map Canvas */}
      <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border border-slate-800/80 shadow-2xl">
        {interactiveSelectMode && (
          <div className="absolute top-4 left-4 z-[500] bg-emerald-900/90 backdrop-blur-md text-emerald-200 border border-emerald-700/80 text-xs px-4 py-2 rounded-xl shadow-lg flex items-center gap-2">
            <Info className="w-4 h-4 text-emerald-400" />
            <span>Klik titik mana saja di peta untuk memilih Latitude & Longitude.</span>
          </div>
        )}

        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%' }}
        >
          {/* OpenStreetMap Tile Layer (100% Free, Zero Key Needed) */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Interactive Picker Event Hook */}
          {interactiveSelectMode && onSelectLocation && (
            <LocationPickerEvents onSelect={onSelectLocation} />
          )}

          {/* Render Clicked Picker Marker in Admin Mode */}
          {interactiveSelectMode && selectedLocation && (
            <Marker
              position={[selectedLocation.lat, selectedLocation.lng]}
              icon={createCategoryIcon('AGRICULTURE', true)}
            >
              <Popup>
                <div className="p-2 text-xs">
                  <p className="font-bold text-emerald-400">Titik Terpilih:</p>
                  <p>Lat: {selectedLocation.lat.toFixed(6)}</p>
                  <p>Lng: {selectedLocation.lng.toFixed(6)}</p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Render Commodity Markers */}
          {!interactiveSelectMode &&
            activeCommodities.map((item) => {
              const colorInfo = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.AGRICULTURE;
              return (
                <Marker
                  key={item.id}
                  position={[item.latitude, item.longitude]}
                  icon={createCategoryIcon(item.category)}
                >
                  <Popup>
                    <div className="p-2 w-64 space-y-2 text-slate-200">
                      
                      {/* Category Badge */}
                      <span className={`inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${colorInfo.bg} text-slate-950`}>
                        {CATEGORY_LABELS[item.category]}
                      </span>

                      {/* UMKM Name & Owner */}
                      <h4 className="font-bold text-base text-white leading-tight">{item.name}</h4>
                      <p className="text-xs text-slate-400">Pemilik: <span className="text-slate-200 font-medium">{item.ownerName}</span></p>

                      {/* Description */}
                      {item.description && (
                        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed bg-slate-900/80 p-2 rounded border border-slate-800">
                          {item.description}
                        </p>
                      )}

                      {/* Address */}
                      {item.address && (
                        <p className="text-[11px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span className="truncate">{item.address}</span>
                        </p>
                      )}

                      {/* Actions */}
                      <div className="pt-2 flex items-center gap-2 border-t border-slate-800">
                        <a
                          href={`/umkm/${item.slug || item.id}`}
                          className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Lihat Detail
                        </a>
                        <a
                          href={`https://wa.me/${item.phoneNumber}?text=${encodeURIComponent(
                            `Halo ${item.ownerName}, saya melihat lokasi UMKM ${item.name} dari Peta GIS Pengadangan Barat.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          WA
                        </a>
                      </div>

                    </div>
                  </Popup>
                </Marker>
              );
            })}
        </MapContainer>
      </div>
    </div>
  );
}
