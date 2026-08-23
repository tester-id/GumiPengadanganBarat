export type Category = 'AGRICULTURE' | 'CRAFTS' | 'CULINARY' | 'SERVICES' | 'LIVESTOCK' | 'HERITAGE';

export interface SocialMediaLinks {
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  facebook?: string;
}

export interface UmkmCommodity {
  id: string;
  slug: string;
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
  establishedYear?: string | null;
  operatingHours?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface HeritageSite {
  id: string;
  slug: string;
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
  galleryImages: string[];
  videoUrl?: string | null;
  qrCodeValue: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  umkmId: string;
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
  role: 'ADMIN' | 'SELLER' | 'VILLAGER';
  phoneNumber?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
