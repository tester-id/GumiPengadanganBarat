export type Category = 'AGRICULTURE' | 'CRAFTS' | 'CULINARY' | 'SERVICES' | 'LIVESTOCK';

export interface UmkmCommodity {
  id: string;
  name: string;
  category: Category;
  ownerName: string;
  phoneNumber: string;
  latitude: number;
  longitude: number;
  description?: string | null;
  address?: string | null;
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
