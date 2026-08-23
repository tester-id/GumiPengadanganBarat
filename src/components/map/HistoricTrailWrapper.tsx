'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { MapSkeleton } from './MapSkeleton';
import { HeritageSite } from '@/lib/types';

const DynamicHistoricTrailMap = dynamic(() => import('./HistoricTrailMap'), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

interface HistoricTrailWrapperProps {
  sites?: HeritageSite[];
  activeSiteId?: string;
}

export default function HistoricTrailWrapper(props: HistoricTrailWrapperProps) {
  return <DynamicHistoricTrailMap {...props} />;
}
