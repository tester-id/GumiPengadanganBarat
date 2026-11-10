import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { Loader2, MapPin } from 'lucide-react';

export function MapSkeleton() {
  return (
    <div className="w-full space-y-4">
      {/* Toolbar Skeleton */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-center">
        <Skeleton className="w-full md:w-80 h-10 rounded-xl" />
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
          <Skeleton className="w-20 h-8 rounded-lg" />
          <Skeleton className="w-28 h-8 rounded-lg" />
          <Skeleton className="w-28 h-8 rounded-lg" />
          <Skeleton className="w-28 h-8 rounded-lg" />
        </div>
      </div>

      {/* Map Canvas Skeleton */}
      <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-900/90 flex flex-col items-center justify-center gap-3 text-slate-400">
        <div className="relative">
          <MapPin className="w-10 h-10 text-emerald-500 animate-bounce" />
          <div className="w-8 h-2 bg-emerald-500/20 rounded-full blur-sm mx-auto mt-1" />
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Memuat Peta GIS Geospasial Pengadangan Barat...</span>
        </div>
      </div>
    </div>
  );
}
