'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import type { HeritageSite } from '@/lib/types';
import DeferredMount from './DeferredMount';
import { MapSkeleton } from './MapSkeleton';

const DynamicHistoricTrailMap = dynamic(() => import('./HistoricTrailMap'), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

interface HistoricTrailWrapperProps {
  sites: HeritageSite[];
  activeSiteId?: string;
}

/**
 * Same deferral as MapWrapper: the trail map sits well below the fold on both
 * the portal page and each site detail page, so its Leaflet chunk should not
 * compete with the hero image for bandwidth on a phone.
 */
export default function HistoricTrailWrapper(props: HistoricTrailWrapperProps) {
  return (
    <DeferredMount placeholder={<MapSkeleton />} minHeight="640px">
      <DynamicHistoricTrailMap {...props} />
    </DeferredMount>
  );
}
