'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import DeferredMount from '@/components/map/DeferredMount';
import type { ProductionRecord } from '@/lib/types';

/**
 * Recharts pulls in d3-scale, d3-shape and friends - roughly 100 KB gzipped.
 * The trend section is always well below the fold, so the chunk is both
 * code-split (`next/dynamic`) and viewport-gated (`DeferredMount`). A visitor
 * who only wants the catalogue never downloads a charting library.
 */
const Chart = dynamic(() => import('./ProductionTrendChart'), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

function ChartSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-[72px] w-full rounded-2xl" />
      <Skeleton className="h-[340px] w-full rounded-2xl sm:h-[420px]" />
    </div>
  );
}

export default function ProductionTrendSection({ records }: { records: ProductionRecord[] }) {
  return (
    <DeferredMount placeholder={<ChartSkeleton />} minHeight="440px">
      <Chart records={records} />
    </DeferredMount>
  );
}
