'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { AlertCircle, CheckCircle2, ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { uploadImage } from '@/lib/admin-client';
import {
  ACCEPTED_MIME,
  formatBytes,
  ImageValidationError,
  optimizeImage,
} from '@/lib/image-optimize';

interface ImageUploadFieldProps {
  label: string;
  /** Current stored URL, or empty. */
  value: string;
  onChange: (url: string) => void;
  /** Storage sub-path, e.g. `products/<umkmId>`. */
  folder: string;
  error?: string;
  hint?: string;
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  folder,
  error,
  hint,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [savedSummary, setSavedSummary] = useState('');

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadError('');
    setSavedSummary('');
    setUploading(true);

    try {
      const optimized = await optimizeImage(file);
      const publicUrl = await uploadImage(optimized.blob, folder);

      onChange(publicUrl);
      setSavedSummary(
        `${optimized.width}x${optimized.height} px, ${formatBytes(optimized.originalBytes)} → ${formatBytes(optimized.optimizedBytes)}`
      );
    } catch (failure) {
      if (failure instanceof ImageValidationError) {
        setUploadError(failure.message);
      } else {
        const message = (failure as { message?: string })?.message ?? '';
        setUploadError(message || 'Upload gagal. Periksa jaringan Anda.');
      }
    } finally {
      setUploading(false);
    }
  };

  const shownError = uploadError || error;

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-slate-300">{label}</span>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 sm:w-44">
          {value ? (
            <Image src={value} alt="" fill sizes="176px" className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-600">
              <ImageIcon className="h-8 w-8" aria-hidden="true" />
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {uploading ? 'Mengunggah...' : value ? 'Ganti Foto' : 'Unggah Foto'}
            </button>

            {value && !uploading && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setSavedSummary('');
                }}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs font-bold text-rose-400 hover:bg-slate-900"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus
              </button>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_MIME}
            onChange={handleFile}
            className="hidden"
          />

          {shownError ? (
            <p className="flex items-start gap-1.5 text-[11px] font-semibold text-rose-400">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {shownError}
            </p>
          ) : savedSummary ? (
            <p className="flex items-start gap-1.5 text-[11px] font-semibold text-emerald-400">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Dioptimalkan &amp; tersimpan: {savedSummary}
            </p>
          ) : (
            <p className="text-[11px] leading-relaxed text-slate-500">
              {hint ??
                'Foto dikecilkan otomatis ke maksimal 1600 px dan dikompres di server/klien dalam format WebP.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
