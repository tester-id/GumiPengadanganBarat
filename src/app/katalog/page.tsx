'use client';

import React, { useState, useEffect } from 'react';
import ProductGrid from '@/components/katalog/ProductGrid';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_PRODUCTS } from '@/lib/dummy-data';
import { Product } from '@/lib/types';
import { ShoppingBag, Leaf, Sparkles } from 'lucide-react';

export default function KatalogPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  useEffect(() => {
    const fetchKatalogProducts = async () => {
      try {
        const supabase = createClient();
        const { data: dbProducts, error } = await supabase
          .from('products')
          .select('*, umkm_commodities(*)')
          .order('created_at', { ascending: false });

        if (!error && dbProducts && dbProducts.length > 0) {
          const mappedProds: Product[] = dbProducts.map((item: any) => ({
            id: item.id,
            umkmId: item.umkm_id,
            productName: item.product_name,
            price: item.price,
            imageUrl: item.image_url,
            description: item.description,
            category: item.category,
            isAvailable: item.is_available,
            umkm: item.umkm_commodities
              ? {
                  id: item.umkm_commodities.id,
                  slug: item.umkm_commodities.slug || item.umkm_commodities.id,
                  name: item.umkm_commodities.name,
                  category: item.umkm_commodities.category,
                  ownerName: item.umkm_commodities.owner_name,
                  phoneNumber: item.umkm_commodities.phone_number,
                  latitude: item.umkm_commodities.latitude,
                  longitude: item.umkm_commodities.longitude,
                }
              : null,
          }));
          setProducts(mappedProds);
        }
      } catch (e) {
        console.warn('Fallback to static initial products:', e);
      }
    };

    fetchKatalogProducts();
  }, []);

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="glass-panel p-8 sm:p-12 rounded-3xl relative overflow-hidden border border-slate-800 space-y-4">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl" />
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-800 text-amber-400 text-xs font-bold">
          <ShoppingBag className="w-4 h-4" />
          <span>E-Katalog Resmi Pengadangan Barat</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Katalog Produksi Desa & Komoditas Usaha ({products.length} Produk)
        </h1>

        <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
          Temukan beras organik, kopi robusta Rinjani Selatan, kain tenun Sasak asli, susu kambing etawa, dan ragam produk lokal pilihan warga desa.
        </p>
      </div>

      {/* Full Product Grid */}
      <ProductGrid products={products} />

    </div>
  );
}
