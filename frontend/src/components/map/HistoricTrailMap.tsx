'use client';

import React, { useMemo, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';
import { ExternalLink, MapPin, Navigation, QrCode, ScrollText } from 'lucide-react';
import type { HeritageSite } from '@/lib/types';
import { VILLAGE_CENTER, VILLAGE_DEFAULT_ZOOM } from '@/lib/env';
import QrPlaqueDialog from '@/components/heritage/QrPlaqueDialog';
import MapGestureGuard from './MapGestureGuard';

interface HistoricTrailMapProps {
  sites: HeritageSite[];
  activeSiteId?: string;
}

/**
 * ARCHITECTURE.md section C - historic trail mapping.
 *
 * The trail geometry is the ordered sequence of stops (`order_in_trail`), drawn
 * as a Leaflet polyline. That ordering is authoritative in PostgreSQL and the
 * PostGIS points are stored per stop, so the line is derived rather than
 * duplicated: there is no second copy of the route to drift out of sync when a
 * stop is moved or re-ordered.
 */

const iconCache = new Map<string, L.DivIcon>();

function trailIcon(order: number, isActive: boolean): L.DivIcon {
  const key = `${order}:${isActive}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const size = isActive ? 44 : 36;
  const icon = L.divIcon({
    html:
      `<div style="background:linear-gradient(135deg,#d97706 0%,#f59e0b 100%);width:${size}px;` +
      `height:${size}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;` +
      `justify-content:center;align-items:center;border:${isActive ? 3 : 2}px solid #fff;` +
      `box-shadow:${isActive ? '0 12px 20px rgba(245,158,11,.6)' : '0 6px 12px rgba(0,0,0,.4)'}">` +
      `<div style="transform:rotate(45deg);color:#0f172a;font-weight:900;font-size:15px">${order}</div></div>`,
    className: 'custom-trail-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });

  iconCache.set(key, icon);
  return icon;
}

export default function HistoricTrailMap({ sites, activeSiteId }: HistoricTrailMapProps) {
  const [qrSite, setQrSite] = useState<HeritageSite | null>(null);

  const sortedSites = useMemo(
    () => [...sites].sort((a, b) => a.orderInTrail - b.orderInTrail),
    [sites]
  );

  const routeCoordinates = useMemo(
    () => sortedSites.map((site) => [site.latitude, site.longitude] as [number, number]),
    [sortedSites]
  );

  /**
   * Frame the whole route rather than hard-coding a centre: with one stop the
   * old fixed zoom-14 view could leave the only marker off screen, and with a
   * longer trail it cut the far end off.
   */
  const { center, zoom } = useMemo(() => {
    const active = activeSiteId
      ? sortedSites.find((site) => site.id === activeSiteId || site.slug === activeSiteId)
      : undefined;

    if (active) return { center: [active.latitude, active.longitude] as [number, number], zoom: 16 };
    if (routeCoordinates.length === 0) {
      return { center: [VILLAGE_CENTER.lat, VILLAGE_CENTER.lng] as [number, number], zoom: VILLAGE_DEFAULT_ZOOM };
    }

    const lats = routeCoordinates.map(([lat]) => lat);
    const lngs = routeCoordinates.map(([, lng]) => lng);
    const midpoint: [number, number] = [
      (Math.min(...lats) + Math.max(...lats)) / 2,
      (Math.min(...lngs) + Math.max(...lngs)) / 2,
    ];
    const span = Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lngs) - Math.min(...lngs));
    // Degree span -> a zoom that keeps the whole trail in frame with margin.
    const fitted = span < 0.006 ? 16 : span < 0.02 ? 15 : span < 0.06 ? 14 : 13;
    return { center: midpoint, zoom: fitted };
  }, [activeSiteId, routeCoordinates, sortedSites]);

  if (sortedSites.length === 0) {
    return (
      <div className="glass-panel flex h-[420px] flex-col items-center justify-center gap-3 rounded-3xl p-8 text-center">
        <ScrollText className="h-10 w-10 text-slate-600" aria-hidden="true" />
        <h3 className="text-lg font-bold text-white">Rute ziarah belum tersedia</h3>
        <p className="max-w-md text-sm text-slate-400">
          Titik-titik situs sejarah &amp; religi belum dipublikasikan oleh pengelola desa.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="glass-panel flex flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-0.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <ScrollText className="h-4 w-4" aria-hidden="true" /> Peta Rute Napak Tilas
          </div>
          <h3 className="text-lg font-black text-white">
            Rute Ziarah Sejarah &amp; Religi ({sortedSites.length} Titik)
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Garis kuning emas menunjukkan urutan kronologis dari Titik 1 hingga Titik{' '}
            {sortedSites[sortedSites.length - 1].orderInTrail}.
          </p>
        </div>

        <div className="scroll-rail -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1 text-xs">
          {sortedSites.map((site) => (
            <a
              key={site.id}
              href={`#site-${site.slug}`}
              className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 font-bold transition-colors ${
                activeSiteId === site.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-amber-500/50 hover:text-white'
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full font-mono text-[10px] ${
                  activeSiteId === site.id ? 'bg-slate-950 text-amber-400' : 'bg-slate-950 text-amber-400'
                }`}
              >
                {site.orderInTrail}
              </span>
              {/* Full name, truncated by CSS - the old code took the second
                  word, which turned "Masjid Kuno Pengadangan" into "Kuno". */}
              <span className="max-w-[140px] truncate">{site.name}</span>
            </a>
          ))}
        </div>
      </div>

      <div className="relative h-[460px] w-full overflow-hidden rounded-3xl border border-slate-800 shadow-2xl sm:h-[540px]">
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={false}
          dragging={false}
          style={{ width: '100%', height: '100%' }}
          preferCanvas
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            updateWhenIdle
            keepBuffer={1}
          />

          <MapGestureGuard />

          {routeCoordinates.length > 1 && (
            <Polyline
              positions={routeCoordinates}
              pathOptions={{ color: '#f59e0b', weight: 4, dashArray: '8, 8', opacity: 0.85 }}
            />
          )}

          {sortedSites.map((site) => {
            const isActive = site.id === activeSiteId || site.slug === activeSiteId;
            return (
              <Marker
                key={site.id}
                position={[site.latitude, site.longitude]}
                icon={trailIcon(site.orderInTrail, isActive)}
                title={`Titik ${site.orderInTrail}: ${site.name}`}
              >
                <Popup>
                  <div className="w-60 space-y-2 p-1 text-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                        Titik {site.orderInTrail} Ziarah
                      </span>
                      <span className="truncate font-mono text-[10px] text-slate-400">
                        {site.subcategory}
                      </span>
                    </div>

                    <h4 className="text-sm font-black leading-tight text-white">{site.name}</h4>
                    <p className="line-clamp-3 rounded border border-slate-800 bg-slate-950/80 p-2 text-xs leading-relaxed text-slate-300">
                      {site.shortDescription}
                    </p>

                    <p className="flex items-start gap-1 text-[11px] text-slate-400">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                      <span>{site.address}</span>
                    </p>

                    <div className="flex items-center gap-2 border-t border-slate-800 pt-2">
                      <a
                        href={`/histories/${site.slug}`}
                        className="flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Baca Narasi
                      </a>

                      <button
                        type="button"
                        onClick={() => setQrSite(site)}
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-amber-400 transition-colors hover:border-amber-500/50"
                        aria-label={`Tampilkan QR Code plakat ${site.name}`}
                      >
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {site.googleMapsUrl && (
                        <a
                          href={site.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-emerald-400 transition-colors hover:border-emerald-500/50"
                          aria-label={`Navigasi Google Maps ke ${site.name}`}
                        >
                          <Navigation className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      <QrPlaqueDialog
        isOpen={qrSite !== null}
        onClose={() => setQrSite(null)}
        siteName={qrSite?.name ?? ''}
        value={qrSite?.qrCodeValue ?? ''}
      />
    </div>
  );
}
