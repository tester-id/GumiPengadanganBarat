import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800 p-6 space-y-4">
      <div className="flex justify-between items-center pb-4 border-b border-slate-800">
        <Skeleton className="w-48 h-6 rounded-lg" />
        <Skeleton className="w-32 h-9 rounded-xl" />
      </div>

      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/40 border border-slate-800/40">
            <div className="flex items-center gap-3 w-1/3">
              <Skeleton className="w-10 h-10 rounded-lg shrink-0" />
              <div className="space-y-1.5 w-full">
                <Skeleton className="w-3/4 h-4 rounded" />
                <Skeleton className="w-1/2 h-3 rounded" />
              </div>
            </div>
            <Skeleton className="w-24 h-6 rounded-md" />
            <Skeleton className="w-32 h-4 rounded" />
            <div className="flex items-center gap-2">
              <Skeleton className="w-8 h-8 rounded-lg" />
              <Skeleton className="w-8 h-8 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
