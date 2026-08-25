'use client';

import React from 'react';
import { AlertTriangle, Loader2, Save, X } from 'lucide-react';
import type { PublicationStatus } from '@/lib/types';
import { PUBLICATION_STATUSES } from '@/lib/validation';

/* ------------------------------------------------------------------ */
/* Shared field primitives                                             */
/* ------------------------------------------------------------------ */

const CONTROL_CLASS =
  'w-full min-h-[44px] rounded-xl border bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none transition-colors';

function controlClass(hasError: boolean, extra = ''): string {
  return `${CONTROL_CLASS} ${
    hasError ? 'border-rose-600 focus:border-rose-500' : 'border-slate-800 focus:border-emerald-500'
  } ${extra}`;
}

interface FieldProps {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children?: React.ReactNode;
}

export function Field({ label, name, error, hint, required, children }: FieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-xs font-semibold text-slate-300">
        {label}
        {required && <span className="text-rose-400"> *</span>}
      </label>
      {children}
      {/* The server's per-field message, wired to the input via aria-describedby
          so a screen reader announces it rather than leaving the field just red. */}
      {error ? (
        <p id={`${name}-error`} className="text-[11px] font-semibold text-rose-400">
          {error}
        </p>
      ) : (
        hint && <p className="text-[11px] text-slate-500">{hint}</p>
      )}
    </div>
  );
}

interface TextInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name'> {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  mono?: boolean;
}

export function TextInput({ label, name, error, hint, mono, ...props }: TextInputProps) {
  return (
    <Field label={label} name={name} error={error} hint={hint} required={props.required}>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={controlClass(Boolean(error), mono ? 'font-mono' : '')}
        {...props}
      />
    </Field>
  );
}

interface TextAreaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'> {
  label: string;
  name: string;
  error?: string;
  hint?: string;
}

export function TextArea({ label, name, error, hint, ...props }: TextAreaProps) {
  return (
    <Field label={label} name={name} error={error} hint={hint} required={props.required}>
      <textarea
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={controlClass(Boolean(error))}
        {...props}
      />
    </Field>
  );
}

interface SelectInputProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'name'> {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export function SelectInput({ label, name, error, hint, children, ...props }: SelectInputProps) {
  return (
    <Field label={label} name={name} error={error} hint={hint} required={props.required}>
      <select
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={controlClass(Boolean(error))}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}

/* ------------------------------------------------------------------ */
/* Publication status control                                          */
/* ------------------------------------------------------------------ */

const STATUS_COPY: Record<PublicationStatus, { label: string; help: string; active: string }> = {
  DRAFT: {
    label: 'Draft',
    help: 'Hanya terlihat oleh Anda di portal admin. Tidak muncul di peta, katalog, maupun hasil pencarian.',
    active: 'bg-slate-600 text-white',
  },
  PUBLISHED: {
    label: 'Terbit',
    help: 'Tampil untuk umum. Data wajib lengkap - lihat pesan kesalahan di bawah bila gagal disimpan.',
    active: 'bg-emerald-500 text-slate-950',
  },
  ARCHIVED: {
    label: 'Arsip',
    help: 'Disembunyikan dari publik tanpa menghapus data. Gunakan untuk usaha yang sudah tidak beroperasi.',
    active: 'bg-amber-500 text-slate-950',
  },
};

/**
 * The publication gate, made explicit in the UI.
 *
 * Every entity now has a real lifecycle (see `requiredStatus` in
 * src/lib/validation.ts and the `*_publishable` CHECK constraints in migration
 * 002), and the rules differ per status: a PUBLISHED UMKM needs an address, a
 * PUBLISHED product needs a non-zero price, a PUBLISHED heritage site needs a
 * full narrative. Spelling that out next to the control is what stops an admin
 * from reading a rejected save as "the site is broken".
 */
export function StatusPicker({
  value,
  onChange,
  error,
  publishRequirement,
}: {
  value: PublicationStatus;
  onChange: (status: PublicationStatus) => void;
  error?: string;
  /** What this entity type additionally needs before it may be published. */
  publishRequirement: string;
}) {
  return (
    <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
      <span className="block text-xs font-semibold text-slate-300">Status Publikasi</span>

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Status publikasi">
        {PUBLICATION_STATUSES.map((status) => {
          const copy = STATUS_COPY[status];
          const isActive = value === status;
          return (
            <button
              key={status}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange(status)}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                isActive ? copy.active : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {copy.label}
            </button>
          );
        })}
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">{STATUS_COPY[value].help}</p>

      {value === 'PUBLISHED' && (
        <p className="flex items-start gap-1.5 rounded-xl border border-amber-800/60 bg-amber-950/40 p-2.5 text-[11px] leading-relaxed text-amber-300">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Syarat terbit: {publishRequirement}</span>
        </p>
      )}

      {error && <p className="text-[11px] font-semibold text-rose-400">{error}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal shell                                                         */
/* ------------------------------------------------------------------ */

interface FormShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon: React.ReactNode;
  onSubmit: (event: React.FormEvent) => void;
  submitting: boolean;
  /** Non-field error from the server (auth, conflict, network). */
  formError?: string | null;
  children: React.ReactNode;
}

export function FormShell({
  isOpen,
  onClose,
  title,
  icon,
  onSubmit,
  submitting,
  formError,
  children,
}: FormShellProps) {
  // Unmounting on close is deliberate: it is what resets the form state between
  // two different rows. The previous modals stayed mounted and seeded their
  // state from `useState(initialData)`, which only runs on first mount - so
  // editing a second record showed the first record's values.
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-950/85 p-4">
      <div className="glass-panel my-8 w-full max-w-3xl space-y-6 rounded-3xl border border-slate-800 p-5 sm:mx-auto sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-emerald-400 sm:text-lg">
            {icon}
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {formError && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-800 bg-rose-950/60 p-3 text-xs font-semibold text-rose-300"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {formError}
            </p>
          )}

          {children}

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-[44px] rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? 'Menyimpan...' : 'Simpan Data'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
