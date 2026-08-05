import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

export function ProductCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between p-0 border border-slate-800/80">
      {/* Image Skeleton */}
      <Skeleton className="w-full h-52 rounded-none bg-slate-900/90" />

      {/* Content Skeleton */}
      <div className="p-5 space-y-4">
        <div className="space-y-2">
          {/* Owner attribution */}
          <Skeleton className="w-3/5 h-4 bg-slate-800/80" />
          {/* Title */}
          <Skeleton className="w-4/5 h-6 bg-slate-800" />
          {/* Description line 1 & 2 */}
          <Skeleton className="w-full h-3 bg-slate-900/60" />
          <Skeleton className="w-2/3 h-3 bg-slate-900/60" />
        </div>

        {/* Footer price & button */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <Skeleton className="w-16 h-3 bg-slate-900/60" />
            <Skeleton className="w-24 h-6 bg-slate-800" />
          </div>
          <Skeleton className="w-28 h-9 rounded-xl bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}
