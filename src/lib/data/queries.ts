import 'server-only';

import { createPublicSupabase } from '@/lib/supabase/public';
import type {
  DusunProduction,
  HeritageSite,
  Product,
  ProductionRecord,
  UmkmCommodity,
} from '@/lib/types';
import {
  mapCommodity,
  mapDusunProduction,
  mapHeritageSite,
  mapProduct,
  mapProductionRecord,
} from './mappers';

/**
 * Every public read the site performs, in one place, executed on the server.
 *
 * Three deliberate choices, all of them about the phone at the other end:
 *
 *  - **Explicit column lists.** `select('*')` on `umkm_commodities` also drags
 *    down the PostGIS `geom` blob, which is pure waste when the client already
 *    has `latitude`/`longitude`. The lists below are what the UI actually renders.
 *  - **Server-side limits.** The homepage never needs more than a screenful;
 *    fetching the full table and slicing in React means paying for the bytes twice.
 *  - **No dummy-data fallback.** The old pages swapped in `INITIAL_UMKMS` on any
 *    error, so a broken database looked exactly like a healthy one and shipped
 *    fictional shops with fictional phone numbers to real visitors. These
 *    functions return empty results and let the page render an honest state.
 */

/** Columns needed to draw a map pin and a shop card. Excludes `geom`. */
const COMMODITY_COLUMNS =
  'id,slug,name,category,status,owner_name,phone_number,latitude,longitude,description,address,created_at';

/**
 * The detail page additionally needs the rich-profile columns. They are kept
 * out of `COMMODITY_COLUMNS` on purpose: `gallery_images` alone is up to twelve
 * Supabase Storage URLs per row, which across every pin on the map would be
 * tens of kilobytes the homepage never renders.
 */
const COMMODITY_DETAIL_COLUMNS =
  `${COMMODITY_COLUMNS},gallery_images,video_url,social_links,established_year,operating_hours,google_maps_url`;

/** Columns needed for a catalogue card, plus the parent shop for the WA link. */
const PRODUCT_COLUMNS =
  'id,umkm_id,product_name,price,status,image_url,description,category,is_available,created_at,' +
  `umkm_commodities!inner(${COMMODITY_COLUMNS})`;

const HERITAGE_COLUMNS =
  'id,slug,name,subcategory,status,order_in_trail,latitude,longitude,address,short_desc,full_narrative,google_maps_url,image_url,gallery_images,video_url';

/** Heritage list view: the long narrative is ~10 KB per row and unused there. */
const HERITAGE_LIST_COLUMNS =
  'id,slug,name,subcategory,status,order_in_trail,latitude,longitude,address,short_desc,google_maps_url,image_url,gallery_images';

function logFailure(scope: string, error: unknown): void {
  // Server-side only. Surfaces in `vercel logs` without ever reaching a visitor.
  console.error(`[data:${scope}]`, error);
}

/* ------------------------------------------------------------------ */
/* UMKM commodities                                                    */
/* ------------------------------------------------------------------ */

export async function getPublishedCommodities(limit?: number): Promise<UmkmCommodity[]> {
  try {
    let query = createPublicSupabase()
      .from('umkm_commodities')
      .select(COMMODITY_COLUMNS)
      .eq('status', 'PUBLISHED')
      .order('created_at', { ascending: false });

    if (limit && limit > 0) query = query.limit(limit);

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(mapCommodity);
  } catch (error) {
    logFailure('commodities', error);
    return [];
  }
}

/**
 * Resolves `/umkm/[slug]`. Accepts a UUID too, so links minted before slugs
 * existed (and any QR already printed with an id) keep working.
 */
export async function getCommodityBySlug(slugOrId: string): Promise<UmkmCommodity | null> {
  const key = slugOrId?.trim();
  if (!key) return null;

  try {
    const supabase = createPublicSupabase();
    const { data, error } = await supabase
      .from('umkm_commodities')
      .select(COMMODITY_DETAIL_COLUMNS)
      .eq('status', 'PUBLISHED')
      .eq('slug', key)
      .maybeSingle();

    if (error) throw error;
    if (data) return mapCommodity(data);

    // Only try the id column when the key actually looks like a UUID: sending a
    // slug to a uuid column makes PostgREST raise 22P02 rather than return zero rows.
    if (!/^[0-9a-f-]{36}$/i.test(key)) return null;

    const byId = await supabase
      .from('umkm_commodities')
      .select(COMMODITY_DETAIL_COLUMNS)
      .eq('status', 'PUBLISHED')
      .eq('id', key)
      .maybeSingle();

    if (byId.error) throw byId.error;
    return byId.data ? mapCommodity(byId.data) : null;
  } catch (error) {
    logFailure('commodity-by-slug', error);
    return null;
  }
}

/** Every published slug, for `generateStaticParams` / sitemap generation. */
export async function getCommoditySlugs(): Promise<string[]> {
  try {
    const { data, error } = await createPublicSupabase()
      .from('umkm_commodities')
      .select('slug')
      .eq('status', 'PUBLISHED');
    if (error) throw error;
    return (data ?? []).map((row) => String(row.slug)).filter(Boolean);
  } catch (error) {
    logFailure('commodity-slugs', error);
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

export async function getPublishedProducts(limit?: number): Promise<Product[]> {
  try {
    let query = createPublicSupabase()
      .from('products')
      .select(PRODUCT_COLUMNS)
      // `!inner` on the embed plus this filter is what stops a published product
      // from surfacing while its shop is still a draft.
      .eq('status', 'PUBLISHED')
      .eq('umkm_commodities.status', 'PUBLISHED')
      .order('created_at', { ascending: false });

    if (limit && limit > 0) query = query.limit(limit);

    const { data, error } = await query;
    if (error) throw error;
    // Cast: supabase-js parses the select string at the type level and cannot
    // represent the `!inner` embed, so it degrades the row type to an error
    // shape. The runtime payload is a plain row; `mapProduct` narrows it.
    return ((data ?? []) as unknown as Record<string, unknown>[]).map(mapProduct);
  } catch (error) {
    logFailure('products', error);
    return [];
  }
}

export async function getProductsByUmkmId(umkmId: string): Promise<Product[]> {
  if (!umkmId) return [];
  try {
    const { data, error } = await createPublicSupabase()
      .from('products')
      .select(PRODUCT_COLUMNS)
      .eq('status', 'PUBLISHED')
      .eq('umkm_commodities.status', 'PUBLISHED')
      .eq('umkm_id', umkmId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return ((data ?? []) as unknown as Record<string, unknown>[]).map(mapProduct);
  } catch (error) {
    logFailure('products-by-umkm', error);
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* Heritage trail                                                      */
/* ------------------------------------------------------------------ */

export async function getHeritageTrail(): Promise<HeritageSite[]> {
  try {
    const { data, error } = await createPublicSupabase()
      .from('heritage_sites')
      .select(HERITAGE_LIST_COLUMNS)
      .eq('status', 'PUBLISHED')
      .order('order_in_trail', { ascending: true });

    if (error) throw error;
    return (data ?? []).map(mapHeritageSite);
  } catch (error) {
    logFailure('heritage-trail', error);
    return [];
  }
}

export async function getHeritageBySlug(slugOrId: string): Promise<HeritageSite | null> {
  const key = slugOrId?.trim();
  if (!key) return null;

  try {
    const supabase = createPublicSupabase();
    const { data, error } = await supabase
      .from('heritage_sites')
      .select(HERITAGE_COLUMNS)
      .eq('status', 'PUBLISHED')
      .eq('slug', key)
      .maybeSingle();

    if (error) throw error;
    if (data) return mapHeritageSite(data);

    if (!/^[0-9a-f-]{36}$/i.test(key)) return null;

    const byId = await supabase
      .from('heritage_sites')
      .select(HERITAGE_COLUMNS)
      .eq('status', 'PUBLISHED')
      .eq('id', key)
      .maybeSingle();

    if (byId.error) throw byId.error;
    return byId.data ? mapHeritageSite(byId.data) : null;
  } catch (error) {
    logFailure('heritage-by-slug', error);
    return null;
  }
}

export async function getHeritageSlugs(): Promise<string[]> {
  try {
    const { data, error } = await createPublicSupabase()
      .from('heritage_sites')
      .select('slug')
      .eq('status', 'PUBLISHED');
    if (error) throw error;
    return (data ?? []).map((row) => String(row.slug)).filter(Boolean);
  } catch (error) {
    logFailure('heritage-slugs', error);
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* Production statistics (ARCHITECTURE.md A & B)                       */
/* ------------------------------------------------------------------ */

/**
 * Dusun polygons already joined to their aggregated tonnage, via the
 * `dusun_production_geojson` RPC. Returning an empty array is a valid, expected
 * outcome: the desa has not imported boundary GeoJSON yet, and the choropleth
 * layer renders a "belum ada data" notice rather than a blank map.
 */
export async function getDusunProduction(
  year?: number,
  commodity?: string
): Promise<DusunProduction[]> {
  try {
    const { data, error } = await createPublicSupabase().rpc('dusun_production_geojson', {
      target_year: year ?? null,
      target_commodity: commodity ?? null,
    });

    if (error) throw error;
    return ((data ?? []) as Record<string, unknown>[])
      .map(mapDusunProduction)
      .filter((d): d is DusunProduction => d !== null);
  } catch (error) {
    logFailure('dusun-production', error);
    return [];
  }
}

export async function getProductionRecords(): Promise<ProductionRecord[]> {
  try {
    const { data, error } = await createPublicSupabase()
      .from('production_records')
      .select('id,dusun_id,commodity_name,farmer_group,year,volume_tonnes,dusun(id,name)')
      .order('year', { ascending: true });

    if (error) throw error;
    return (data ?? []).map(mapProductionRecord);
  } catch (error) {
    logFailure('production-records', error);
    return [];
  }
}
