import type {
  DusunProduction,
  HeritageSite,
  Product,
  ProductionRecord,
  UmkmCommodity,
} from '@/lib/types';

/**
 * Base URL for server-side API requests.
 * Inside Docker network: http://laravel:8000
 * Local development: http://127.0.0.1:8000
 */
export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    return process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
  }
  return '';
}

/**
 * Fetch wrapper for Laravel API /api/v1.
 */
async function fetchApi<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...init?.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }

  const json = await res.json();
  return json.data !== undefined ? json.data : json;
}

/**
 * Fetch published UMKM list with ISR caching (revalidate: 300s).
 */
export async function getPublishedUmkm(category?: string, search?: string): Promise<UmkmCommodity[]> {
  try {
    const params = new URLSearchParams();
    if (category && category !== 'ALL') params.set('category', category);
    if (search) params.set('search', search);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return await fetchApi<UmkmCommodity[]>(`/api/v1/umkm${queryStr}`, {
      next: { revalidate: 300 },
    });
  } catch (error) {
    console.error('[api:getPublishedUmkm] Error:', error);
    return [];
  }
}

/**
 * Fetch detail of a single published UMKM by slug or ID.
 */
export async function getUmkmBySlug(slug: string): Promise<UmkmCommodity | null> {
  try {
    return await fetchApi<UmkmCommodity>(`/api/v1/umkm/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
    });
  } catch (error) {
    console.error(`[api:getUmkmBySlug] Error for slug ${slug}:`, error);
    return null;
  }
}

/**
 * Fetch Dusun boundaries GeoJSON for choropleth map.
 */
export async function getDusunGeoJson(year?: number, commodity?: string): Promise<any> {
  try {
    const params = new URLSearchParams();
    if (year) params.set('year', year.toString());
    if (commodity && commodity !== 'ALL') params.set('commodity', commodity);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return await fetchApi<any>(`/api/v1/geo/dusun${queryStr}`, {
      next: { revalidate: 300 },
    });
  } catch (error) {
    console.error('[api:getDusunGeoJson] Error:', error);
    return { type: 'FeatureCollection', features: [] };
  }
}

/**
 * Fetch UMKM location points GeoJSON for cluster map.
 */
export async function getProductionGeoJson(category?: string): Promise<any> {
  try {
    const params = new URLSearchParams();
    if (category && category !== 'ALL') params.set('category', category);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return await fetchApi<any>(`/api/v1/geo/production${queryStr}`, {
      next: { revalidate: 300 },
    });
  } catch (error) {
    console.error('[api:getProductionGeoJson] Error:', error);
    return { type: 'FeatureCollection', features: [] };
  }
}

/**
 * Fetch Historic Trail LineString and stops GeoJSON.
 */
export async function getTrailsGeoJson(): Promise<any> {
  try {
    return await fetchApi<any>('/api/v1/trails', {
      next: { revalidate: 300 },
    });
  } catch (error) {
    console.error('[api:getTrailsGeoJson] Error:', error);
    return { type: 'FeatureCollection', features: [] };
  }
}

/**
 * Fetch historical annual production records for Recharts trend charts.
 */
export async function getProductionTrends(commodity?: string, group?: string): Promise<ProductionRecord[]> {
  try {
    const params = new URLSearchParams();
    if (commodity && commodity !== 'ALL') params.set('commodity', commodity);
    if (group && group !== 'ALL') params.set('group', group);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return await fetchApi<ProductionRecord[]>(`/api/v1/production/trends${queryStr}`, {
      next: { revalidate: 300 },
    });
  } catch (error) {
    console.error('[api:getProductionTrends] Error:', error);
    return [];
  }
}

function normalizeHeritageSite(site: HeritageSite): HeritageSite {
  const imageUrl =
    (typeof site.imageUrl === 'string' && site.imageUrl.trim() !== '' ? site.imageUrl.trim() : null) ??
    (typeof (site as any).image_url === 'string' && (site as any).image_url.trim() !== ''
      ? (site as any).image_url.trim()
      : null);

  const rawGallerySource = Array.isArray(site.galleryImages)
    ? site.galleryImages
    : Array.isArray((site as any).gallery_images)
      ? (site as any).gallery_images
      : [];

  const gallery = rawGallerySource.filter(
    (url: unknown): url is string => typeof url === 'string' && url.trim() !== ''
  );

  const galleryImages =
    gallery.length > 0
      ? imageUrl && !gallery.includes(imageUrl)
        ? [imageUrl, ...gallery]
        : gallery
      : imageUrl
        ? [imageUrl]
        : [];

  return {
    ...site,
    imageUrl: imageUrl ?? galleryImages[0] ?? null,
    galleryImages,
  };
}

/**
 * Fetch list of published heritage sites ordered chronologically.
 */
export async function getPublishedHistories(): Promise<HeritageSite[]> {
  try {
    const sites = await fetchApi<HeritageSite[]>('/api/v1/histories', {
      next: { revalidate: 300 },
    });
    return Array.isArray(sites) ? sites.map(normalizeHeritageSite) : [];
  } catch (error) {
    console.error('[api:getPublishedHistories] Error:', error);
    return [];
  }
}

/**
 * Fetch single heritage site detail by slug or ID.
 */
export async function getHistoryBySlug(slug: string): Promise<HeritageSite | null> {
  try {
    const site = await fetchApi<HeritageSite>(`/api/v1/histories/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
    });
    return site ? normalizeHeritageSite(site) : null;
  } catch (error) {
    console.error(`[api:getHistoryBySlug] Error for slug ${slug}:`, error);
    return null;
  }
}
