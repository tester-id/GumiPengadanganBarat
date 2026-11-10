import 'server-only';

import {
  getDusunGeoJson,
  getHistoryBySlug as apiGetHistoryBySlug,
  getProductionGeoJson,
  getProductionTrends,
  getPublishedHistories as apiGetPublishedHistories,
  getPublishedUmkm,
  getTrailsGeoJson,
  getUmkmBySlug as apiGetUmkmBySlug,
} from '@/lib/api';
import type {
  DusunProduction,
  HeritageSite,
  Product,
  ProductionRecord,
  UmkmCommodity,
} from '@/lib/types';

/**
 * Public reads layer - routed through Laravel API (/api/v1).
 * Next.js does not connect to the database directly.
 */

export const REVALIDATE_SECONDS = 300;

export async function getPublishedCommodities(limit?: number): Promise<UmkmCommodity[]> {
  const items = await getPublishedUmkm();
  return limit && limit > 0 ? items.slice(0, limit) : items;
}

export async function getCommodityBySlug(slugOrId: string): Promise<UmkmCommodity | null> {
  return await apiGetUmkmBySlug(slugOrId);
}

export async function getCommoditySlugs(): Promise<string[]> {
  const items = await getPublishedUmkm();
  return items.map((item) => item.slug).filter(Boolean);
}

export async function getHeritageSlugs(): Promise<string[]> {
  const items = await apiGetPublishedHistories();
  return items.map((item) => item.slug).filter(Boolean);
}

export async function getPublishedProducts(
  categoryOrLimit?: string | number,
  limit?: number
): Promise<Product[]> {
  const category = typeof categoryOrLimit === 'string' ? categoryOrLimit : undefined;
  const max = typeof categoryOrLimit === 'number' ? categoryOrLimit : limit;

  const umkms = await getPublishedUmkm(category);
  const products: Product[] = [];
  for (const umkm of umkms) {
    if (umkm.products && Array.isArray(umkm.products)) {
      for (const prod of umkm.products) {
        products.push({
          ...prod,
          umkm,
        });
      }
    }
  }
  return max && max > 0 ? products.slice(0, max) : products;
}

export async function getProductsByUmkmId(umkmId: string): Promise<Product[]> {
  const umkm = await apiGetUmkmBySlug(umkmId);
  return (umkm?.products as Product[]) || [];
}

export async function getPublishedHeritageSites(): Promise<HeritageSite[]> {
  return await apiGetPublishedHistories();
}

export const getHeritageTrail = getPublishedHeritageSites;

export async function getHeritageSiteBySlug(slugOrId: string): Promise<HeritageSite | null> {
  return await apiGetHistoryBySlug(slugOrId);
}

export const getHeritageBySlug = getHeritageSiteBySlug;

export async function getDusunBoundaries(year?: number, commodity?: string): Promise<DusunProduction[]> {
  const geojson = await getDusunGeoJson(year, commodity);
  if (!geojson?.features) return [];

  return geojson.features.map((feature: any) => ({
    id: feature.id || feature.properties?.id,
    slug: feature.properties?.slug || '',
    name: feature.properties?.name || '',
    totalTonnes: feature.properties?.totalTonnes ?? feature.properties?.total_tonnes ?? 0,
    recordCount: feature.properties?.record_count ?? 0,
    boundary: feature.geometry,
  }));
}

export const getDusunProduction = getDusunBoundaries;

export async function getHistoricTrails(): Promise<any> {
  return await getTrailsGeoJson();
}

export async function getProductionRecords(commodity?: string, group?: string): Promise<ProductionRecord[]> {
  return await getProductionTrends(commodity, group);
}
