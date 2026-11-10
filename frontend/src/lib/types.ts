export type Category = 'AGRICULTURE' | 'CRAFTS' | 'CULINARY' | 'SERVICES' | 'LIVESTOCK' | 'HERITAGE';

/**
 * Editorial lifecycle shared by every publishable entity.
 * Only PUBLISHED rows are ever exposed to anonymous visitors (enforced in RLS,
 * see supabase/migrations/003_status_and_rls.sql).
 */
export type PublicationStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export type UserRole = 'ADMIN' | 'SELLER' | 'VILLAGER';

export interface SocialMediaLinks {
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  facebook?: string;
}

export interface UmkmCommodity {
  id: string;
  slug: string;
  /** Profile that owns this tenant. Null for legacy rows adopted by the desa. */
  ownerId?: string | null;
  status?: PublicationStatus;
  name: string;
  category: Category;
  ownerName: string;
  phoneNumber: string;
  latitude: number;
  longitude: number;
  description?: string | null;
  address?: string | null;
  galleryImages?: string[];
  socialLinks?: SocialMediaLinks;
  videoUrl?: string | null;
  establishedYear?: number | null;
  operatingHours?: string | null;
  googleMapsUrl?: string | null;
  products?: Product[];
  createdAt?: string;
  updatedAt?: string;
}

export interface HeritageSite {
  id: string;
  slug: string;
  status?: PublicationStatus;
  name: string;
  category: 'HERITAGE';
  subcategory: string;
  orderInTrail: number;
  latitude: number;
  longitude: number;
  address: string;
  shortDescription: string;
  fullNarrative: string;
  historicalHighlights: string[];
  keyArtifactsOrRelics?: string[];
  googleMapsUrl: string;
  imageUrl?: string | null;
  galleryImages: string[];
  videoUrl?: string | null;
  qrCodeValue: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  umkmId: string;
  status?: PublicationStatus;
  productName: string;
  price: number;
  imageUrl?: string | null;
  description?: string | null;
  category?: Category | null;
  isAvailable: boolean;
  umkm?: UmkmCommodity | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Profile {
  id: string;
  fullName: string;
  role: UserRole;
  phoneNumber?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

/* ------------------------------------------------------------------ */
/* Spatial statistics (ARCHITECTURE.md A & B)                          */
/* ------------------------------------------------------------------ */

/** GeoJSON geometry as returned by PostGIS `ST_AsGeoJSON`. */
export interface GeoJsonPolygon {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: number[][][] | number[][][][];
}

/** One dusun polygon plus its aggregated harvest volume, ready to colour. */
export interface DusunProduction {
  id: string;
  slug: string;
  name: string;
  /** Aggregated `volume_tonnes` for the selected year/commodity filter. */
  totalTonnes: number;
  /** How many production rows fed `totalTonnes`. 0 means "no data", which is
   *  rendered differently from a genuine 0-tonne harvest. */
  recordCount: number;
  geometry: GeoJsonPolygon;
}

/** A single yearly harvest fact. */
export interface ProductionRecord {
  id: string;
  dusunId: string | null;
  dusunName: string | null;
  commodityName: string;
  farmerGroup: string;
  year: number;
  volumeTonnes: number;
}
