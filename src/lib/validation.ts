/**
 * Write-path validation for Gumi Pengadangan Barat.
 *
 * Every mutation that reaches PostgreSQL passes through this module. The rules
 * here are the single source of truth shared by the REST route handlers and the
 * admin dashboard, so a value the UI accepts can never be rejected by the
 * database (and vice versa).
 */

import type { Category, PublicationStatus } from './types';

export const CATEGORIES: readonly Category[] = [
  'AGRICULTURE',
  'CRAFTS',
  'CULINARY',
  'SERVICES',
  'LIVESTOCK',
  'HERITAGE',
] as const;

export const PUBLICATION_STATUSES: readonly PublicationStatus[] = [
  'DRAFT',
  'PUBLISHED',
  'ARCHIVED',
] as const;

/**
 * Geographic guard rail. Coordinates outside Lombok Timur are always an input
 * mistake (swapped lat/lng, or a stray 0/0), and one bad row silently ruins the
 * map bounds for every visitor.
 */
export const LOMBOK_TIMUR_BBOX = {
  minLat: -8.95,
  maxLat: -8.15,
  minLng: 116.15,
  maxLng: 116.9,
} as const;

export interface ValidationIssue {
  field: string;
  message: string;
}

export class ValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super(issues.map((i) => `${i.field}: ${i.message}`).join('; '));
    this.name = 'ValidationError';
    this.issues = issues;
  }
}

class IssueCollector {
  private readonly issues: ValidationIssue[] = [];

  add(field: string, message: string): void {
    this.issues.push({ field, message });
  }

  throwIfAny(): void {
    if (this.issues.length > 0) throw new ValidationError(this.issues);
  }
}

/* ------------------------------------------------------------------ */
/* Primitive coercers                                                  */
/* ------------------------------------------------------------------ */

const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/g;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Strips control characters and collapses all whitespace to single spaces. */
function cleanText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS, '').replace(/\s+/g, ' ').trim();
}

/** Same as cleanText but preserves intentional paragraph breaks. */
function cleanMultiline(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(CONTROL_CHARS, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function requiredText(
  c: IssueCollector,
  field: string,
  raw: unknown,
  min: number,
  max: number,
  multiline = false
): string {
  const value = multiline ? cleanMultiline(raw) : cleanText(raw);
  if (value.length === 0) {
    c.add(field, 'wajib diisi.');
  } else if (value.length < min) {
    c.add(field, `minimal ${min} karakter.`);
  } else if (value.length > max) {
    c.add(field, `maksimal ${max} karakter.`);
  }
  return value;
}

function optionalText(raw: unknown, max: number, multiline = false): string | null {
  const value = multiline ? cleanMultiline(raw) : cleanText(raw);
  return value.length === 0 ? null : value.slice(0, max);
}

function finiteNumber(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number(raw.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function booleanOr(raw: unknown, fallback: boolean): boolean {
  if (typeof raw === 'boolean') return raw;
  if (raw === 'true' || raw === 1 || raw === '1') return true;
  if (raw === 'false' || raw === 0 || raw === '0') return false;
  return fallback;
}

/* ------------------------------------------------------------------ */
/* Domain coercers                                                     */
/* ------------------------------------------------------------------ */

const COMBINING_MARKS = /[\u0300-\u036F]/g;

export function slugify(input: string): string {
  return cleanText(input)
    .toLowerCase()
    .normalize('NFKD')
    .replace(COMBINING_MARKS, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function resolveSlug(c: IssueCollector, rawSlug: unknown, fallbackSource: string): string {
  const candidate = cleanText(rawSlug) !== '' ? slugify(String(rawSlug)) : slugify(fallbackSource);
  if (candidate.length < 3) {
    c.add(
      'slug',
      'tidak dapat dibuat dari nama; isi slug manual (minimal 3 karakter, huruf kecil dan tanda hubung).'
    );
    return candidate;
  }
  if (!SLUG_PATTERN.test(candidate)) {
    c.add('slug', 'hanya boleh berisi huruf kecil, angka, dan tanda hubung tunggal.');
  }
  return candidate;
}

/**
 * Normalises any Indonesian phone spelling to the bare E.164 digits WhatsApp
 * expects in `https://wa.me/<digits>`: `08xx` -> `628xx`, `+62 8xx` -> `628xx`.
 */
export function normalizeIndonesianPhone(raw: unknown): string | null {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length === 0) return null;

  let normalized = digits;
  if (normalized.startsWith('620')) normalized = `62${normalized.slice(3)}`;
  else if (normalized.startsWith('0')) normalized = `62${normalized.slice(1)}`;
  else if (normalized.startsWith('8')) normalized = `62${normalized}`;

  if (!normalized.startsWith('628')) return null;
  // 62 + 9..13 subscriber digits covers every Indonesian mobile prefix.
  if (normalized.length < 11 || normalized.length > 15) return null;
  return normalized;
}

function requiredCoordinate(
  c: IssueCollector,
  field: 'latitude' | 'longitude',
  raw: unknown
): number {
  const value = finiteNumber(raw);
  if (value === null) {
    c.add(field, 'wajib berupa angka desimal (contoh: -8.6277).');
    return 0;
  }
  const { minLat, maxLat, minLng, maxLng } = LOMBOK_TIMUR_BBOX;
  const withinRange =
    field === 'latitude' ? value >= minLat && value <= maxLat : value >= minLng && value <= maxLng;
  if (!withinRange) {
    const range = field === 'latitude' ? `${minLat} s/d ${maxLat}` : `${minLng} s/d ${maxLng}`;
    c.add(field, `di luar wilayah Lombok Timur (harus ${range}). Periksa apakah lat/lng tertukar.`);
  }
  // Six decimals is ~11 cm; anything beyond that is false precision.
  return Math.round(value * 1e6) / 1e6;
}

function requiredCategory(c: IssueCollector, raw: unknown, field = 'category'): Category {
  const value = String(raw ?? '').toUpperCase() as Category;
  if (!CATEGORIES.includes(value)) {
    c.add(field, `harus salah satu dari: ${CATEGORIES.join(', ')}.`);
    return 'AGRICULTURE';
  }
  return value;
}

/**
 * Publication-status gate. Public reads only ever surface PUBLISHED rows, so an
 * unrecognised value must fail loudly rather than default to visible.
 */
function requiredStatus(
  c: IssueCollector,
  raw: unknown,
  fallback: PublicationStatus
): PublicationStatus {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const value = String(raw).toUpperCase() as PublicationStatus;
  if (!PUBLICATION_STATUSES.includes(value)) {
    c.add('status', `harus salah satu dari: ${PUBLICATION_STATUSES.join(', ')}.`);
    return fallback;
  }
  return value;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

/**
 * Only https URLs are accepted, and only from hosts the app is allowed to
 * render (see `images.remotePatterns` in next.config.mjs). This blocks both
 * `javascript:` payloads and `blob:` object URLs, which are per-tab and would
 * otherwise be persisted as permanently broken images.
 */
const ALLOWED_IMAGE_HOST_SUFFIXES = ['.supabase.co', '.supabase.in'];
const ALLOWED_VIDEO_HOSTS = ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'];

function optionalUrl(
  c: IssueCollector,
  field: string,
  raw: unknown,
  mode: 'image' | 'video' | 'maps'
): string | null {
  const value = cleanText(raw);
  if (value === '') return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    c.add(field, 'bukan URL yang valid.');
    return null;
  }

  if (url.protocol !== 'https:') {
    c.add(field, 'harus menggunakan https.');
    return null;
  }

  const host = url.hostname.toLowerCase();

  if (mode === 'image') {
    if (!ALLOWED_IMAGE_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) {
      c.add(
        field,
        `gambar wajib di-upload ke Supabase Storage. Host "${host}" tidak diizinkan (URL sementara blob: tidak dapat disimpan).`
      );
      return null;
    }
  }

  if (mode === 'video') {
    if (!ALLOWED_VIDEO_HOSTS.includes(host)) {
      c.add(field, 'hanya menerima tautan embed YouTube (https://www.youtube.com/embed/...).');
      return null;
    }
    if (!url.pathname.startsWith('/embed/') || url.pathname.length <= '/embed/'.length) {
      c.add(field, 'gunakan format embed: https://www.youtube.com/embed/VIDEO_ID');
      return null;
    }
  }

  if (mode === 'maps') {
    const allowed =
      host === 'goo.gl' || host === 'maps.app.goo.gl' || host === 'google.com' || host.endsWith('.google.com');
    if (!allowed) {
      c.add(field, 'harus berupa tautan Google Maps.');
      return null;
    }
  }

  return url.toString();
}

/* ------------------------------------------------------------------ */
/* Entity payloads (snake_case, ready for PostgREST)                   */
/* ------------------------------------------------------------------ */

export interface CommodityWritePayload {
  slug: string;
  name: string;
  category: Category;
  owner_name: string;
  phone_number: string;
  latitude: number;
  longitude: number;
  description: string | null;
  address: string | null;
  status: PublicationStatus;
}

export function parseCommodityInput(raw: unknown): CommodityWritePayload {
  if (!isPlainObject(raw)) {
    throw new ValidationError([{ field: 'body', message: 'payload harus berupa objek JSON.' }]);
  }
  const c = new IssueCollector();

  const name = requiredText(c, 'name', raw.name, 3, 120);
  const ownerName = requiredText(c, 'ownerName', raw.ownerName ?? raw.owner_name, 3, 120);
  const slug = resolveSlug(c, raw.slug, name);
  const category = requiredCategory(c, raw.category);

  const phone = normalizeIndonesianPhone(raw.phoneNumber ?? raw.phone_number);
  if (!phone) {
    c.add('phoneNumber', 'nomor WhatsApp tidak valid. Gunakan format 08xxxxxxxxxx atau 628xxxxxxxxxx.');
  }

  const latitude = requiredCoordinate(c, 'latitude', raw.latitude);
  const longitude = requiredCoordinate(c, 'longitude', raw.longitude);
  const status = requiredStatus(c, raw.status, 'DRAFT');

  const description = optionalText(raw.description, 2000, true);
  const address = optionalText(raw.address, 400, true);

  // A published map pin with no address or story is not usable by a visitor.
  if (status === 'PUBLISHED' && !address) {
    c.add('address', 'wajib diisi sebelum UMKM dipublikasikan ke peta publik.');
  }

  c.throwIfAny();

  return {
    slug,
    name,
    category,
    owner_name: ownerName,
    phone_number: phone as string,
    latitude,
    longitude,
    description,
    address,
    status,
  };
}

export interface ProductWritePayload {
  umkm_id: string;
  product_name: string;
  price: number;
  image_url: string | null;
  description: string | null;
  category: Category;
  is_available: boolean;
  status: PublicationStatus;
}

/** Rupiah ceiling; anything above is a typo (extra zeroes), not a price. */
const MAX_PRICE_IDR = 1_000_000_000;

export function parseProductInput(raw: unknown): ProductWritePayload {
  if (!isPlainObject(raw)) {
    throw new ValidationError([{ field: 'body', message: 'payload harus berupa objek JSON.' }]);
  }
  const c = new IssueCollector();

  const umkmId = String(raw.umkmId ?? raw.umkm_id ?? '');
  if (!isUuid(umkmId)) {
    c.add('umkmId', 'wajib berupa UUID UMKM induk yang valid (produk tidak boleh lepas dari pemiliknya).');
  }

  const productName = requiredText(c, 'productName', raw.productName ?? raw.product_name, 3, 140);
  const category = requiredCategory(c, raw.category);

  const price = finiteNumber(raw.price);
  if (price === null) {
    c.add('price', 'wajib berupa angka.');
  } else if (price < 0) {
    c.add('price', 'tidak boleh negatif.');
  } else if (price > MAX_PRICE_IDR) {
    c.add('price', `terlalu besar (maksimal Rp ${MAX_PRICE_IDR.toLocaleString('id-ID')}).`);
  }

  const imageUrl = optionalUrl(c, 'imageUrl', raw.imageUrl ?? raw.image_url, 'image');
  const status = requiredStatus(c, raw.status, 'DRAFT');
  const isAvailable = booleanOr(raw.isAvailable ?? raw.is_available, true);

  // A published listing nobody can buy is a dead end for the visitor.
  if (status === 'PUBLISHED' && price === 0) {
    c.add('price', 'produk berharga 0 tidak boleh dipublikasikan; isi harga atau simpan sebagai DRAFT.');
  }

  c.throwIfAny();

  return {
    umkm_id: umkmId,
    product_name: productName,
    price: Math.round((price as number) * 100) / 100,
    image_url: imageUrl,
    description: optionalText(raw.description, 2000, true),
    category,
    is_available: isAvailable,
    status,
  };
}

export interface HeritageWritePayload {
  slug: string;
  name: string;
  subcategory: string;
  order_in_trail: number;
  latitude: number;
  longitude: number;
  address: string;
  short_desc: string;
  full_narrative: string;
  google_maps_url: string;
  image_url: string | null;
  video_url: string | null;
  status: PublicationStatus;
}

export function parseHeritageInput(raw: unknown): HeritageWritePayload {
  if (!isPlainObject(raw)) {
    throw new ValidationError([{ field: 'body', message: 'payload harus berupa objek JSON.' }]);
  }
  const c = new IssueCollector();

  const name = requiredText(c, 'name', raw.name, 3, 140);
  const slug = resolveSlug(c, raw.slug, name);
  const subcategory = requiredText(c, 'subcategory', raw.subcategory, 3, 80);
  const address = requiredText(c, 'address', raw.address, 5, 400, true);
  const shortDesc = requiredText(c, 'shortDescription', raw.shortDescription ?? raw.short_desc, 20, 400, true);
  const fullNarrative = requiredText(
    c,
    'fullNarrative',
    raw.fullNarrative ?? raw.full_narrative,
    80,
    20000,
    true
  );

  const order = finiteNumber(raw.orderInTrail ?? raw.order_in_trail);
  if (order === null || !Number.isInteger(order)) {
    c.add('orderInTrail', 'wajib berupa bilangan bulat urutan ziarah.');
  } else if (order < 1 || order > 99) {
    c.add('orderInTrail', 'harus antara 1 dan 99.');
  }

  const latitude = requiredCoordinate(c, 'latitude', raw.latitude);
  const longitude = requiredCoordinate(c, 'longitude', raw.longitude);

  const rawMapsUrl = raw.googleMapsUrl ?? raw.google_maps_url;
  if (cleanText(rawMapsUrl) === '') c.add('googleMapsUrl', 'wajib diisi untuk navigasi peziarah.');
  const mapsUrl = optionalUrl(c, 'googleMapsUrl', rawMapsUrl, 'maps');

  const imageUrl = optionalUrl(
    c,
    'imageUrl',
    raw.imageUrl ?? raw.image_url ?? (Array.isArray(raw.galleryImages) ? raw.galleryImages[0] : undefined),
    'image'
  );
  const videoUrl = optionalUrl(c, 'videoUrl', raw.videoUrl ?? raw.video_url, 'video');
  const status = requiredStatus(c, raw.status, 'DRAFT');

  c.throwIfAny();

  return {
    slug,
    name,
    subcategory,
    order_in_trail: order as number,
    latitude,
    longitude,
    address,
    short_desc: shortDesc,
    full_narrative: fullNarrative,
    google_maps_url: mapsUrl as string,
    image_url: imageUrl,
    video_url: videoUrl,
    status,
  };
}
