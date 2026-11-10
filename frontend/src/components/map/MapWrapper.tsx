'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import type { DusunProduction, UmkmCommodity } from '@/lib/types';
import DeferredMount from './DeferredMount';
import { MapSkeleton } from './MapSkeleton';

interface MapWrapperProps {
  commodities: UmkmCommodity[];
  dusunProduction?: DusunProduction[];
  center?: [number, number];
  zoom?: number;
  interactiveSelectMode?: boolean;
  onSelectLocation?: (lat: number, lng: number) => void;
  selectedLocation?: { lat: number; lng: number } | null;
  /**
   * Load the map chunk immediately instead of waiting for the viewport. Set on
   * the admin location picker, which is inside a modal that never scrolls into
   * view in the observed sense.
   */
  eager?: boolean;
}

/**
 * `ssr: false` is mandatory - Leaflet touches `window` at module scope
 * (AGENTS.md section 3). `DeferredMount` then holds the import until the map is
 * near the viewport, so the homepage no longer pays for Leaflet before the
 * visitor has scrolled to it.
 */
const DynamicGisMap = dynamic(() => import('./GisMap'), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

export default function MapWrapper({ eager = false, ...props }: MapWrapperProps) {
  if (eager) return <DynamicGisMap {...props} />;

  return (
    <DeferredMount placeholder={<MapSkeleton />} minHeight="620px">
      <DynamicGisMap {...props} />
    </DeferredMount>
  );
}
