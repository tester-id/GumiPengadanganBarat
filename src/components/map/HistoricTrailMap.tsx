'use client';

import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import Link from 'next/link';
import { HeritageSite } from '@/lib/types';
import { INITIAL_HERITAGE_SITES } from '@/lib/heritage-data';
import { MapPin, Navigation, ExternalLink, QrCode, ScrollText, CheckCircle2 } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';

interface HistoricTrailMapProps {
  sites?: HeritageSite[];
  activeSiteId?: string;
}

// Custom Numbered Gold Marker Pin for Historic Trail Stops
const createTrailNumberIcon = (number: number, isActive = false) => {
  const size = isActive ? 44 : 38;
  const border = isActive ? '3px solid #ffffff' : '2px solid #ffffff';
  const shadow = isActive ? '0 12px 20px rgba(245,158,11,0.6)' : '0 6px 12px rgba(0,0,0,0.4)';

  const html = `
    <div style="
      background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
      width: ${size}px;
      height: ${size}px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      justify-content: center;
      align-items: center;
      border: ${border};
      box-shadow: ${shadow};
      cursor: pointer;
    ">
      <div style="
        transform: rotate(45deg);
        color: #0f172a;
        font-weight: 900;
        font-size: 15px;
        font-family: sans-serif;
      ">${number}</div>
    </div>
  `;

  return L.divIcon({
    html: html,
    className: 'custom-trail-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

export default function HistoricTrailMap({
  sites = INITIAL_HERITAGE_SITES,
  activeSiteId,
}: HistoricTrailMapProps) {
  const sortedSites = [...sites].sort((a, b) => a.orderInTrail - b.orderInTrail);
  const polylineCoordinates: [number, number][] = sortedSites.map((s) => [s.latitude, s.longitude]);

  // QR Code Modal State
  const [selectedQrSite, setSelectedQrSite] = useState<HeritageSite | null>(null);

  const defaultCenter: [number, number] = activeSiteId
    ? [
        sortedSites.find((s) => s.id === activeSiteId)?.latitude || -8.6277,
        sortedSites.find((s) => s.id === activeSiteId)?.longitude || 116.4258,
      ]
    : [-8.6265, 116.4260];

  return (
    <div className="w-full space-y-4">
      {/* Historic Trail Navigation Header */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-0.5">
            <ScrollText className="w-4 h-4" /> Section C: Historic Trail Mapping
          </div>
          <h3 className="text-lg font-black text-white">
            Peta Rute Napak Tilas Sejarah & Religi (5 Titik Ziarah)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Garis kuning emas menunjukkan rute kronologis ziarah dari Titik 1 hingga Titik 5.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {sortedSites.map((site) => (
            <a
              key={site.id}
              href={`#site-${site.slug}`}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeSiteId === site.id
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-amber-500/50'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-slate-950 text-amber-400 text-[10px] flex items-center justify-center font-mono">
                {site.orderInTrail}
              </span>
              <span className="truncate max-w-[120px]">{site.name.split(' ')[1] || site.name}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Map Canvas */}
      <div className="relative w-full h-[540px] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
        <MapContainer
          center={defaultCenter}
          zoom={14}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%' }}
        >
          {/* OpenStreetMap Tile Layer (100% Free Zero Key) */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Polyline Path Connecting Trail Stops A -> B -> C -> D -> E */}
          <Polyline
            positions={polylineCoordinates}
            pathOptions={{
              color: '#f59e0b',
              weight: 4,
              dashArray: '8, 8',
              opacity: 0.85,
            }}
          />

          {/* Render Trail Stop Markers */}
          {sortedSites.map((site) => {
            const isActive = site.id === activeSiteId;
            return (
              <Marker
                key={site.id}
                position={[site.latitude, site.longitude]}
                icon={createTrailNumberIcon(site.orderInTrail, isActive)}
              >
                <Popup>
                  <div className="p-2.5 w-64 space-y-2 text-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-500 text-slate-950">
                        Titik {site.orderInTrail} Ziarah
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {site.subcategory.split(' ')[0]}
                      </span>
                    </div>

                    <h4 className="font-black text-sm text-white leading-tight">{site.name}</h4>
                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed bg-slate-950/80 p-2 rounded border border-slate-800">
                      {site.shortDescription}
                    </p>

                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">{site.address}</span>
                    </p>

                    <div className="pt-2 flex items-center gap-2 border-t border-slate-800">
                      <Link
                        href={`/wisata-sejarah/${site.slug}`}
                        className="flex-1 py-1.5 px-3 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Baca Narasi
                      </Link>

                      <button
                        type="button"
                        onClick={() => setSelectedQrSite(site)}
                        className="p-1.5 bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-amber-400 rounded-xl transition-colors"
                        title="Tampilkan QR Code Plakat Fisik"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>

                      <a
                        href={site.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-emerald-400 rounded-xl transition-colors"
                        title="Petunjuk Navigasi Google Maps"
                      >
                        <Navigation className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* QR Code Plaque Modal */}
      <Dialog
        isOpen={!!selectedQrSite}
        onClose={() => setSelectedQrSite(null)}
        title="Plakat QR Code Fisik Situs Sejarah"
      >
        {selectedQrSite && (
          <div className="text-center space-y-4 py-2">
            <div className="p-4 bg-white rounded-2xl w-56 h-56 mx-auto flex items-center justify-center border-4 border-amber-500 shadow-2xl">
              {/* Dynamic QR Code generator via API */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                  selectedQrSite.qrCodeValue
                )}`}
                alt={`QR Code ${selectedQrSite.name}`}
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h4 className="font-bold text-white text-base">{selectedQrSite.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Cetak plakat QR Code ini dan pasang di prasasti fisik area situs.
              </p>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-left text-xs font-mono text-amber-300 truncate">
              {selectedQrSite.qrCodeValue}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
