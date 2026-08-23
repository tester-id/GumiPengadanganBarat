import React from 'react';
import { cn } from '@/lib/utils';
import { Category } from '@/lib/types';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'emerald' | 'amber' | 'blue' | 'purple' | 'rose' | 'slate';
  category?: Category;
}

const CATEGORY_STYLES: Record<Category, string> = {
  AGRICULTURE: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  CRAFTS: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
  CULINARY: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  SERVICES: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
  LIVESTOCK: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
  HERITAGE: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
};

export function Badge({ className, variant = 'emerald', category, children, ...props }: BadgeProps) {
  const variantStyles = {
    emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    blue: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    purple: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
    rose: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
    slate: 'bg-slate-800 border-slate-700 text-slate-300',
  };

  const activeStyle = category ? CATEGORY_STYLES[category] : variantStyles[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border backdrop-blur-md transition-colors',
        activeStyle,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
