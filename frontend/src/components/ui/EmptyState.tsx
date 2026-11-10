import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

/**
 * The honest "there is nothing here yet" panel.
 *
 * Every public page previously fell back to `INITIAL_UMKMS` / `INITIAL_PRODUCTS`
 * whenever a query failed or returned zero rows, which meant a database outage
 * and a genuinely empty catalogue both rendered as a busy, plausible-looking
 * shop front full of invented businesses and phone numbers. Showing this
 * instead keeps the failure visible to the desa and keeps fictional contact
 * details away from visitors.
 */
export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="glass-panel space-y-3 rounded-3xl border border-slate-800 p-8 text-center sm:p-12">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-500">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-400">{description}</p>
      {action}
    </div>
  );
}
