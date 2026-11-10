import type {
  Category,
  DusunProduction,
  GeoJsonPolygon,
  HeritageSite,
  Product,
  ProductionRecord,
  PublicationStatus,
  SocialMediaLinks,
  UmkmCommodity,
} from '@/lib/types';
import { CATEGORIES, PUBLICATION_STATUSES } from '@/lib/validation';

/**
 * snake_case PostgREST rows -> camelCase domain objects.
 *
 * Kept in one module so the mapping exists exactly once. Previously every page
 * (`/`, `/katalog`, `/umkm/[id]`, `/admin/dashboard`) inlined its own copy, and
 * they had already drifted: the homepage defaulted `slug` to `item.id` while
 * the catalogue did not, so the same shop produced two different URLs.
 */

/** Canonical public origin, used for QR payloads that get printed on plaques. */
export const SITE_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://gumipengadanganbarat.desa.id'
).replace(/\/+$/, '');

function asCategory(value: unknown): Category {
  const upper = String(value ?? '').toUpperCase() as Category;
  return CATEGORIES.includes(upper) ? upper : 'AGRICULTURE';
}

function asStatus(value: unknown): PublicationStatus {
  const upper = String(value ?? '').toUpperCase() as PublicationStatus;
  return PUBLICATION_STATUSES.includes(upper) ? upper : 'DRAFT';
}

/**
 * PostgREST returns `numeric` columns as strings to avoid float64 rounding.
 * Coercing here (rather than at every call site) is why price sorting and the
 * tonnage charts do not silently compare "12" against 9.
 */
function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function asText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

/**
 * Hosts `next/image` is configured to optimize (see next.config.mjs) and that
 * `optionalUrl(..., 'image')` in src/lib/validation.ts accepts on writes.
 */
const ALLOWED_IMAGE_HOST_SUFFIXES = ['.supabase.co', '.supabase.in'];

/**
 * Drops any image URL `next/image` is not configured to load.
 *
 * Rendering an unconfigured host does not degrade - `next/image` throws, and in
 * a Server Component that takes the whole page down. Legacy rows still hold
 * stock-photo URLs from the original seed script, so the read path has to be
 * able to survive them: an image the app cannot render is treated as no image,
 * and the component falls back to its icon placeholder.
 */
function asRenderableImage(value: unknown): string | null {
  const url = asText(value);
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_IMAGE_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix)) ? url : null;
  } catch {
    return null;
  }
}

/** `text[]` arrives as a real array; anything else is treated as absent. */
function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => asRenderableImage(entry))
    .filter((entry): entry is string => entry !== null);
}

/**
 * `social_links` is a free-form jsonb column, so it is narrowed to the four
 * known keys and each value is required to be an https URL. Without that check
 * a stray `javascript:` string in the database would render as a live link.
 */
function asSocialLinks(value: unknown): SocialMediaLinks {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};

  const source = value as Record<string, unknown>;
  const result: SocialMediaLinks = {};

  for (const key of ['instagram', 'tiktok', 'facebook', 'youtube'] as const) {
    const raw = asText(source[key]);
    if (!raw) continue;
    try {
      if (new URL(raw).protocol === 'https:') result[key] = raw;
    } catch {
      // Not a URL at all - drop it.
    }
  }

  return result;
}

/* ------------------------------------------------------------------ */

export type CommodityRow = Record<string, unknown>;

export function mapCommodity(row: CommodityRow): UmkmCommodity {
  const id = String(row.id);
  return {
    id,
    // A row without a slug cannot be linked to; falling back to the id keeps the
    // card clickable instead of routing to /umkm/undefined.
    slug: asText(row.slug) ?? id,
    status: asStatus(row.status),
    ownerId: asText(row.owner_id),
    name: String(row.name ?? ''),
    category: asCategory(row.category),
    ownerName: String(row.owner_name ?? ''),
    phoneNumber: String(row.phone_number ?? ''),
    latitude: asNumber(row.latitude),
    longitude: asNumber(row.longitude),
    description: asText(row.description),
    address: asText(row.address),
    galleryImages: asStringArray(row.gallery_images),
    videoUrl: asText(row.video_url),
    socialLinks: asSocialLinks(row.social_links),
    establishedYear: row.established_year == null ? undefined : asNumber(row.established_year),
    operatingHours: asText(row.operating_hours) ?? undefined,
    googleMapsUrl: asText(row.google_maps_url) ?? undefined,
    createdAt: asText(row.created_at) ?? undefined,
    updatedAt: asText(row.updated_at) ?? undefined,
  };
}

export function mapProduct(row: Record<string, unknown>): Product {
  const embedded = row.umkm_commodities as CommodityRow | CommodityRow[] | null | undefined;
  // A `!inner` embed on a to-one relation still arrives as an object, but
  // PostgREST returns an array when the relation is ambiguous. Handle both.
  const umkmRow = Array.isArray(embedded) ? embedded[0] : embedded;

  return {
    id: String(row.id),
    umkmId: String(row.umkm_id),
    status: asStatus(row.status),
    productName: String(row.product_name ?? ''),
    price: asNumber(row.price),
    imageUrl: asRenderableImage(row.image_url),
    description: asText(row.description),
    category: asCategory(row.category),
    isAvailable: row.is_available !== false,
    umkm: umkmRow ? mapCommodity(umkmRow) : null,
    createdAt: asText(row.created_at) ?? undefined,
    updatedAt: asText(row.updated_at) ?? undefined,
  };
}

export function mapHeritageSite(row: Record<string, unknown>): HeritageSite {
  const id = String(row.id);
  const slug = asText(row.slug) ?? id;
  const shortDesc = String(row.short_desc ?? '');
  const imageUrl = asRenderableImage(row.image_url);
  const gallery = asStringArray(row.gallery_images);
  const galleryImages = gallery.length > 0 ? gallery : (imageUrl ? [imageUrl] : []);

  return {
    id,
    slug,
    status: asStatus(row.status),
    name: String(row.name ?? ''),
    category: 'HERITAGE',
    subcategory: String(row.subcategory ?? ''),
    orderInTrail: asNumber(row.order_in_trail, 1),
    latitude: asNumber(row.latitude),
    longitude: asNumber(row.longitude),
    address: String(row.address ?? ''),
    shortDescription: shortDesc,
    fullNarrative: String(row.full_narrative ?? ''),
    historicalHighlights: shortDesc ? [shortDesc] : [],
    keyArtifactsOrRelics: [],
    googleMapsUrl: asText(row.google_maps_url) ?? '',
    imageUrl: imageUrl || (galleryImages[0] ?? null),
    galleryImages,
    videoUrl: asText(row.video_url),
    // The printed plaque must point at the canonical origin, never at a preview
    // deployment URL, or every scan lands on a dead host once that build ages out.
    qrCodeValue: `${SITE_ORIGIN}/histories/${slug}`,
    createdAt: asText(row.created_at) ?? undefined,
    updatedAt: asText(row.updated_at) ?? undefined,
  };
}

export function mapDusunProduction(row: Record<string, unknown>): DusunProduction | null {
  const geometry = row.geojson as GeoJsonPolygon | null;
  // A dusun whose boundary failed to serialise cannot be drawn; dropping it is
  // better than handing Leaflet an undefined geometry and killing the layer.
  if (!geometry || !geometry.type || !Array.isArray(geometry.coordinates)) return null;

  return {
    id: String(row.id),
    slug: String(row.slug ?? ''),
    name: String(row.name ?? ''),
    totalTonnes: asNumber(row.total_tonnes),
    recordCount: asNumber(row.record_count),
    geometry,
  };
}

export function mapProductionRecord(row: Record<string, unknown>): ProductionRecord {
  const dusun = row.dusun as { id?: unknown; name?: unknown } | null | undefined;
  return {
    id: String(row.id),
    dusunId: asText(row.dusun_id),
    dusunName: dusun ? (asText(dusun.name) ?? null) : null,
    commodityName: String(row.commodity_name ?? ''),
    farmerGroup: String(row.farmer_group ?? '-'),
    year: asNumber(row.year),
    volumeTonnes: asNumber(row.volume_tonnes),
  };
}
