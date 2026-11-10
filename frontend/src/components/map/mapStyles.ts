import L from 'leaflet';
import type { Category } from '@/lib/types';

/**
 * Marker styling shared by every Leaflet layer, plus the icon caches.
 *
 * The caches matter more than they look: `L.divIcon()` parses its HTML string
 * into DOM the first time Leaflet renders it, and the previous code built a
 * fresh icon object inside `.map()` on every React render. With clustering,
 * markers are added and removed constantly while panning, so that was hundreds
 * of throwaway allocations per interaction. There are six categories, so six
 * icons is the complete set.
 */

export const CATEGORY_COLORS: Record<Category, { bg: string; hex: string; text: string }> = {
  // Hex values are fixed by AGENTS.md section 3 and must match the map legend.
  AGRICULTURE: { bg: 'bg-emerald-500', hex: '#10b981', text: 'text-emerald-400' },
  CRAFTS: { bg: 'bg-blue-500', hex: '#3b82f6', text: 'text-blue-400' },
  CULINARY: { bg: 'bg-amber-500', hex: '#f59e0b', text: 'text-amber-400' },
  SERVICES: { bg: 'bg-purple-500', hex: '#8b5cf6', text: 'text-purple-400' },
  LIVESTOCK: { bg: 'bg-rose-500', hex: '#ef4444', text: 'text-rose-400' },
  HERITAGE: { bg: 'bg-amber-600', hex: '#d97706', text: 'text-amber-400' },
};

export const CATEGORY_LABELS: Record<Category, string> = {
  AGRICULTURE: 'Pertanian & Perkebunan',
  CRAFTS: 'Kerajinan & Tenun',
  CULINARY: 'Kuliner & Olahan',
  SERVICES: 'Jasa & Bengkel',
  LIVESTOCK: 'Peternakan',
  HERITAGE: 'Wisata Sejarah & Religi',
};

export const CATEGORY_ORDER: Category[] = [
  'AGRICULTURE',
  'CRAFTS',
  'CULINARY',
  'LIVESTOCK',
  'SERVICES',
  'HERITAGE',
];

function pinHtml(hex: string, size: number, selected: boolean): string {
  const ring = selected ? 'box-shadow:0 0 0 4px rgba(255,255,255,.9),0 10px 15px -3px rgba(0,0,0,.5);' : 'box-shadow:0 6px 12px -3px rgba(0,0,0,.5);';
  return (
    `<div style="background-color:${hex};width:${size}px;height:${size}px;` +
    `border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;` +
    `align-items:center;justify-content:center;border:2px solid #fff;${ring}">` +
    `<div style="width:${Math.round(size / 3)}px;height:${Math.round(size / 3)}px;` +
    `border-radius:9999px;background:rgba(255,255,255,.9)"></div></div>`
  );
}

const iconCache = new Map<string, L.DivIcon>();

export function categoryIcon(category: Category, selected = false): L.DivIcon {
  const key = `${category}:${selected}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const size = selected ? 42 : 34;
  const icon = L.divIcon({
    html: pinHtml((CATEGORY_COLORS[category] ?? CATEGORY_COLORS.AGRICULTURE).hex, size, selected),
    className: 'custom-leaflet-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });

  iconCache.set(key, icon);
  return icon;
}

/**
 * Cluster bubble. Sized and coloured by how many pins it swallows, so an
 * investor zoomed out reads density at a glance (ARCHITECTURE.md section A).
 */
export function clusterIcon(count: number): L.DivIcon {
  const tier = count < 10 ? 'sm' : count < 50 ? 'md' : 'lg';
  const size = tier === 'sm' ? 36 : tier === 'md' ? 44 : 52;

  return L.divIcon({
    html: `<div>${count}</div>`,
    className: `village-cluster-icon village-cluster-icon--${tier}`,
    iconSize: L.point(size, size, true),
  });
}

/* ------------------------------------------------------------------ */
/* Choropleth ramp                                                     */
/* ------------------------------------------------------------------ */

/**
 * Harvest-density buckets from ARCHITECTURE.md section A: dark green for high
 * production (>10 t), pale green for low (<2 t). `null` tonnage - a dusun with
 * no records at all - is deliberately grey, not "0 tonnes green", so an
 * investor is never shown a missing figure as if it were a measured one.
 */
export const CHOROPLETH_BUCKETS = [
  { min: 10, color: '#064e3b', label: '> 10 ton' },
  { min: 5, color: '#047857', label: '5 - 10 ton' },
  { min: 2, color: '#10b981', label: '2 - 5 ton' },
  { min: 0.0001, color: '#6ee7b7', label: '< 2 ton' },
] as const;

export const NO_DATA_COLOR = '#334155';

export function choroplethColor(totalTonnes: number, recordCount: number): string {
  if (recordCount === 0) return NO_DATA_COLOR;
  for (const bucket of CHOROPLETH_BUCKETS) {
    if (totalTonnes >= bucket.min) return bucket.color;
  }
  // Recorded, but the harvest genuinely was ~0.
  return CHOROPLETH_BUCKETS[CHOROPLETH_BUCKETS.length - 1].color;
}

/** Formats tonnage the way an Indonesian reader expects (comma decimal). */
export function formatTonnes(value: number): string {
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value)} ton`;
}
