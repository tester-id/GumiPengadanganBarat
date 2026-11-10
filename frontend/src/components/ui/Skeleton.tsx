import React from 'react';
// Single definition of `cn` lives in @/lib/utils; this module used to declare a
// second, identical copy.
import { cn } from '@/lib/utils';

type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        // No backdrop-blur: this element pulses, so the blur would be
        // recomputed on every frame of the animation for a decorative effect
        // nobody can see behind an opaque placeholder.
        'animate-pulse rounded-xl border border-slate-800/40 bg-slate-800/60',
        className
      )}
      {...props}
    />
  );
}
