'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { AlertCircle, CheckCircle2, ImageIcon, Loader2, Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { STORAGE_BUCKET } from '@/lib/env';
import {
  ACCEPTED_MIME,
  formatBytes,
  ImageValidationError,
  optimizeImage,
} from '@/lib/image-optimize';

interface GalleryUploadFieldProps {
  label: string;
  images: string[];
  onChange: (images: string[]) => void;
  /** Storage sub-path, e.g. `umkm/<slug>/gallery` or `heritage/<slug>/gallery`. */
  folder: string;
  maxImages?: number;
  error?: string;
  hint?: string;
}

export default function GalleryUploadField({
  label,
  images = [],
  onChange,
  folder,
  maxImages = 12,
  error,
  hint,
}: GalleryUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [savedSummary, setSavedSummary] = useState('');

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    if (images.length + files.length > maxImages) {
      setUploadError(`Maksimal ${maxImages} foto dalam galeri. Sisa kuota: ${maxImages - images.length} foto.`);
      return;
    }

    setUploadError('');
    setSavedSummary('');
    setUploading(true);

    const newUrls: string[] = [];
    const supabase = createClient();
    const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, '_');

    try {
      let totalOrig = 0;
      let totalOpt = 0;

      for (const file of files) {
        const optimized = await optimizeImage(file);
        totalOrig += optimized.originalBytes;
        totalOpt += optimized.optimizedBytes;

        const objectKey = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${optimized.extension}`;

        const { error: uploadFailure } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(objectKey, optimized.blob, {
            cacheControl: '31536000',
            contentType: optimized.mimeType,
            upsert: false,
          });

        if (uploadFailure) throw uploadFailure;

        const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectKey);
        if (!data?.publicUrl) {
          throw new Error('URL publik tidak diterima dari Supabase Storage.');
        }

        newUrls.push(data.publicUrl);
      }

      onChange([...images, ...newUrls]);
      setSavedSummary(
        `${files.length} foto berhasil diunggah (${formatBytes(totalOrig)} → ${formatBytes(totalOpt)})`
      );
    } catch (failure) {
      if (failure instanceof ImageValidationError) {
        setUploadError(failure.message);
      } else {
        const message = (failure as { message?: string })?.message ?? '';
        setUploadError(
          message.toLowerCase().includes('row-level security') ||
            message.toLowerCase().includes('unauthorized')
            ? `Upload ditolak. Pastikan bucket "${STORAGE_BUCKET}" aktif dan akun Anda berhak menulis.`
            : `Upload gagal: ${message || 'terjadi kesalahan jaringan'}.`
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = (indexToRemove: number) => {
    onChange(images.filter((_, idx) => idx !== indexToRemove));
    setSavedSummary('');
  };

  const shownError = uploadError || error;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-xs font-semibold text-slate-300">
            {label}
            <span className="ml-1 text-[11px] font-normal text-slate-400">
              ({images.length} / {maxImages} foto)
            </span>
          </span>
          <p className="text-[11px] text-slate-500">
            {hint ?? 'Format JPG, PNG, WEBP. Dikecilkan dan dikompresi otomatis di browser.'}
          </p>
        </div>

        {images.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {uploading ? 'Mengunggah...' : '+ Tambah Foto'}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_MIME}
        onChange={handleFiles}
        className="hidden"
      />

      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="group relative aspect-video overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
            >
              <Image
                src={url}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              
              <span className="absolute left-1.5 top-1.5 rounded bg-slate-950/80 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                #{index + 1}
              </span>

              <button
                type="button"
                onClick={() => handleRemove(index)}
                aria-label={`Hapus foto ke-${index + 1}`}
                className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-rose-600/90 text-white opacity-0 transition-opacity hover:bg-rose-500 group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950 p-6 text-center transition-colors hover:border-slate-700"
        >
          <ImageIcon className="mb-2 h-7 w-7 text-slate-600" aria-hidden="true" />
          <p className="text-xs font-semibold text-slate-400">Belum ada foto yang diunggah</p>
          <p className="mt-0.5 text-[11px] text-slate-600">
            Klik untuk memilih satu atau beberapa foto sekaligus
          </p>
        </div>
      )}

      {shownError ? (
        <p className="flex items-start gap-1.5 text-[11px] font-semibold text-rose-400">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {shownError}
        </p>
      ) : savedSummary ? (
        <p className="flex items-start gap-1.5 text-[11px] font-semibold text-emerald-400">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {savedSummary}
        </p>
      ) : null}
    </div>
  );
}
