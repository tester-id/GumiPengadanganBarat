'use client';

import React, { useDeferredValue, useMemo, useState } from 'react';
import { GeoJSON, MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import type { Layer, PathOptions } from 'leaflet';
import type { Feature, Geometry } from 'geojson';
import { ExternalLink, Info, Layers, MapPin, Phone, Search, X } from 'lucide-react';
import type { Category, DusunProduction, UmkmCommodity } from '@/lib/types';
import { VILLAGE_CENTER, VILLAGE_DEFAULT_ZOOM } from '@/lib/env';
import MapGestureGuard from './MapGestureGuard';
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  CHOROPLETH_BUCKETS,
  categoryIcon,
  choroplethColor,
  clusterIcon,
  formatTonnes,
  NO_DATA_COLOR,
} from './mapStyles';

interface GisMapProps {
  commodities: UmkmCommodity[];
  /** Dusun polygons + aggregated tonnage. Empty = choropleth control hidden. */
  dusunProduction?: DusunProduction[];
  center?: [number, number];
  zoom?: number;
  interactiveSelectMode?: boolean;
  onSelectLocation?: (lat: number, lng: number) => void;
  selectedLocation?: { lat: number; lng: number } | null;
}

const DEFAULT_CENTER: [number, number] = [VILLAGE_CENTER.lat, VILLAGE_CENTER.lng];

function LocationPickerEvents({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

export default function GisMap({
  commodities = [],
  dusunProduction = [],
  center = DEFAULT_CENTER,
  zoom = VILLAGE_DEFAULT_ZOOM,
  interactiveSelectMode = false,
  onSelectLocation,
  selectedLocation,
}: GisMapProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showChoropleth, setShowChoropleth] = useState(true);

  /*
    The filter used to live in `useState` synced by a `useEffect`, which meant
    every keystroke rendered twice - once for the input, once when the effect
    wrote the filtered array back - and re-created every marker in between.
    `useDeferredValue` keeps the input itself at native typing speed and lets
    React drop intermediate filter passes when the phone cannot keep up.
  */
  const deferredQuery = useDeferredValue(searchQuery);

  const counts = useMemo(() => {
    const map = new Map<Category, number>();
    for (const item of commodities) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, [commodities]);

  const visibleCommodities = useMemo(() => {
    const query = deferredQuery.trim().toLowerCase();
    return commodities.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (query === '') return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.ownerName.toLowerCase().includes(query) ||
        (item.description ?? '').toLowerCase().includes(query) ||
        (item.address ?? '').toLowerCase().includes(query)
      );
    });
  }, [commodities, selectedCategory, deferredQuery]);

  /** GeoJSON FeatureCollection built once per dataset, not per render. */
  const dusunFeatures = useMemo(() => {
    if (dusunProduction.length === 0) return null;
    return {
      type: 'FeatureCollection' as const,
      features: dusunProduction.map((dusun) => ({
        type: 'Feature' as const,
        geometry: dusun.geometry as unknown as Geometry,
        properties: {
          id: dusun.id,
          name: dusun.name,
          totalTonnes: dusun.totalTonnes,
          recordCount: dusun.recordCount,
        },
      })),
    };
  }, [dusunProduction]);

  const styleDusun = (feature?: Feature<Geometry, Record<string, unknown>>): PathOptions => {
    const tonnes = Number(feature?.properties?.totalTonnes ?? 0);
    const records = Number(feature?.properties?.recordCount ?? 0);
    return {
      fillColor: choroplethColor(tonnes, records),
      fillOpacity: records === 0 ? 0.25 : 0.55,
      color: '#e2e8f0',
      weight: 1,
      opacity: 0.65,
    };
  };

  const bindDusunPopup = (
    feature: Feature<Geometry, Record<string, unknown>>,
    layer: Layer
  ): void => {
    const name = String(feature.properties?.name ?? 'Dusun');
    const tonnes = Number(feature.properties?.totalTonnes ?? 0);
    const records = Number(feature.properties?.recordCount ?? 0);
    const body =
      records === 0
        ? '<span style="color:#94a3b8">Belum ada data panen tercatat.</span>'
        : `<strong style="color:#34d399">${formatTonnes(tonnes)}</strong>` +
          `<span style="color:#94a3b8"> dari ${records} catatan panen</span>`;

    layer.bindPopup(
      `<div style="min-width:170px"><div style="font-weight:800;color:#f8fafc;margin-bottom:4px">${name}</div><div style="font-size:12px">${body}</div></div>`
    );
  };

  const hasActiveFilter = selectedCategory !== 'ALL' || searchQuery.trim() !== '';

  return (
    <div className="w-full space-y-4">
      {!interactiveSelectMode && (
        <div className="glass-panel flex flex-col gap-4 rounded-2xl p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                inputMode="search"
                placeholder="Cari UMKM atau komoditas..."
                aria-label="Cari UMKM atau komoditas pada peta"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2.5 pl-10 pr-10 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-emerald-500 focus:outline-none"
              />
              {searchQuery !== '' && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {dusunFeatures && (
              <button
                type="button"
                onClick={() => setShowChoropleth((value) => !value)}
                aria-pressed={showChoropleth}
                className={`inline-flex min-h-[40px] items-center gap-2 self-start rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                  showChoropleth
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                Kepadatan Panen per Dusun
              </button>
            )}
          </div>

          {/*
            One horizontally scrollable rail instead of a wrapping flex box: on a
            360 px screen the wrapped version grew to four rows and pushed the map
            itself below the fold.
          */}
          <div
            className="scroll-rail -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1"
            role="group"
            aria-label="Filter kategori peta"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              aria-pressed={selectedCategory === 'ALL'}
              className={`min-h-[40px] whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === 'ALL'
                  ? 'bg-emerald-500 font-bold text-slate-950'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              Semua ({commodities.length})
            </button>

            {CATEGORY_ORDER.map((category) => {
              const count = counts.get(category) ?? 0;
              // A filter that can only ever return nothing is noise on a phone.
              if (count === 0) return null;
              const style = CATEGORY_COLORS[category];
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? `${style.bg} font-bold text-slate-950`
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${isSelected ? 'bg-slate-950' : style.bg}`}
                    aria-hidden="true"
                  />
                  {CATEGORY_LABELS[category]} ({count})
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400" aria-live="polite">
            Menampilkan {visibleCommodities.length} dari {commodities.length} titik lokasi
            {hasActiveFilter && (
              <>
                {' · '}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('ALL');
                    setSearchQuery('');
                  }}
                  className="font-bold text-emerald-400 underline-offset-2 hover:underline"
                >
                  Reset filter
                </button>
              </>
            )}
          </p>
        </div>
      )}

      <div className="relative h-[440px] w-full overflow-hidden rounded-2xl border border-slate-800/80 shadow-2xl sm:h-[520px]">
        {interactiveSelectMode && (
          <div className="absolute left-4 top-4 z-[500] flex items-center gap-2 rounded-xl border border-emerald-700/80 bg-emerald-950/90 px-4 py-2 text-xs text-emerald-200 shadow-lg">
            <Info className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>Ketuk titik mana saja di peta untuk memilih Latitude &amp; Longitude.</span>
          </div>
        )}

        <MapContainer
          center={center}
          zoom={zoom}
          // Both start off; MapGestureGuard hands them over after an explicit
          // tap. In picker mode the admin needs to pan immediately.
          scrollWheelZoom={false}
          dragging={interactiveSelectMode}
          style={{ width: '100%', height: '100%' }}
          // Leaflet keeps every tile that has ever been drawn unless told to
          // prune. On a phone that is the difference between ~40 MB and ~200 MB
          // of retained tile bitmaps after a few minutes of panning.
          preferCanvas
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            // Stop requesting tiles the instant the user keeps panning; on a
            // slow link this alone removes most of the "stuck" feeling.
            updateWhenIdle
            keepBuffer={1}
          />

          <MapGestureGuard enabled={!interactiveSelectMode} />

          {/* Choropleth sits under the pins so markers stay clickable. */}
          {showChoropleth && dusunFeatures && (
            <GeoJSON
              // Remount when the dataset changes: Leaflet's GeoJSON layer does
              // not diff its `data` prop.
              key={`dusun-${dusunProduction.length}-${dusunProduction[0]?.totalTonnes ?? 0}`}
              data={dusunFeatures}
              style={styleDusun}
              onEachFeature={bindDusunPopup}
            />
          )}

          {interactiveSelectMode && onSelectLocation && (
            <LocationPickerEvents onSelect={onSelectLocation} />
          )}

          {interactiveSelectMode && selectedLocation && (
            <Marker
              position={[selectedLocation.lat, selectedLocation.lng]}
              icon={categoryIcon('AGRICULTURE', true)}
            >
              <Popup>
                <div className="space-y-0.5 p-1 text-xs">
                  <p className="font-bold text-emerald-400">Titik Terpilih</p>
                  <p>Lat: {selectedLocation.lat.toFixed(6)}</p>
                  <p>Lng: {selectedLocation.lng.toFixed(6)}</p>
                </div>
              </Popup>
            </Marker>
          )}

          {!interactiveSelectMode && (
            /*
              ARCHITECTURE.md section A: hundreds of pins collapse into one
              interactive bubble when zoomed out. Beyond the visual benefit this
              is the load-bearing performance fix - Leaflet keeps a DOM node per
              visible marker, and a few hundred absolutely-positioned nodes are
              enough to make panning stutter on a mid-range phone.
            */
            <MarkerClusterGroup
              key={`cluster-${selectedCategory}`}
              chunkedLoading
              maxClusterRadius={64}
              spiderfyOnMaxZoom
              showCoverageOnHover={false}
              // Below this zoom the individual pins are unreadable anyway.
              disableClusteringAtZoom={17}
              iconCreateFunction={(cluster: { getChildCount: () => number }) =>
                clusterIcon(cluster.getChildCount())
              }
            >
              {visibleCommodities.map((item) => (
                <Marker
                  key={item.id}
                  position={[item.latitude, item.longitude]}
                  icon={categoryIcon(item.category)}
                  title={item.name}
                >
                  <Popup>
                    <div className="w-60 space-y-2 p-1 text-slate-200">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950 ${
                          (CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.AGRICULTURE).bg
                        }`}
                      >
                        {CATEGORY_LABELS[item.category]}
                      </span>

                      <h4 className="text-base font-bold leading-tight text-white">{item.name}</h4>
                      <p className="text-xs text-slate-400">
                        Pemilik: <span className="font-medium text-slate-200">{item.ownerName}</span>
                      </p>

                      {item.description && (
                        <p className="line-clamp-3 rounded border border-slate-800 bg-slate-900/80 p-2 text-xs leading-relaxed text-slate-300">
                          {item.description}
                        </p>
                      )}

                      {item.address && (
                        <p className="flex items-start gap-1 text-[11px] text-slate-400">
                          <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" aria-hidden="true" />
                          <span>{item.address}</span>
                        </p>
                      )}

                      <div className="flex items-center gap-2 border-t border-slate-800 pt-2">
                        {/*
                          Plain <a>, not next/link: the popup is rendered by
                          Leaflet into its own DOM subtree outside the React
                          tree that owns the router context.
                        */}
                        <a
                          href={`/umkm/${item.slug}`}
                          className="flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          Lihat Detail
                        </a>
                        <a
                          href={`https://wa.me/${item.phoneNumber}?text=${encodeURIComponent(
                            `Halo ${item.ownerName}, saya melihat lokasi UMKM ${item.name} dari Peta GIS Pengadangan Barat.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex min-h-[36px] items-center justify-center gap-1 rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-400 transition-colors hover:bg-slate-700"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          WA
                        </a>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MarkerClusterGroup>
          )}
        </MapContainer>
      </div>

      {showChoropleth && dusunFeatures && (
        <div className="glass-panel flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-4 py-3 text-[11px] text-slate-300">
          <span className="font-bold uppercase tracking-wider text-emerald-400">
            Kepadatan Hasil Panen
          </span>
          {CHOROPLETH_BUCKETS.map((bucket) => (
            <span key={bucket.label} className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-sm border border-slate-600"
                style={{ backgroundColor: bucket.color }}
                aria-hidden="true"
              />
              {bucket.label}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-sm border border-slate-600"
              style={{ backgroundColor: NO_DATA_COLOR }}
              aria-hidden="true"
            />
            Belum ada data
          </span>
        </div>
      )}
    </div>
  );
}
