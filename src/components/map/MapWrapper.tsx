'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { UmkmCommodity } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface MapWrapperProps {
  commodities: UmkmCommodity[];
  center?: [number, number];
  zoom?: number;
  interactiveSelectMode?: boolean;
  onSelectLocation?: (lat: number, lng: number) => void;
  selectedLocation?: { lat: number; lng: number } | null;
}

const DynamicGisMap = dynamic(() => import('./GisMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[520px] rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center text-slate-400 gap-3">
      <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      <span className="text-sm font-medium">Memuat Peta GIS Geospasial Desa...</span>
    </div>
  ),
});

export default function MapWrapper(props: MapWrapperProps) {
  return <DynamicGisMap {...props} />;
}
