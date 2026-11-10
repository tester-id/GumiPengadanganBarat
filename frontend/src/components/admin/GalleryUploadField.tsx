'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { AlertCircle, CheckCircle2, ImageIcon, Loader2, Plus, Trash2 } from 'lucide-react';
import { uploadImage } from '@/lib/admin-client';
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

    try {
      let totalOrig = 0;
      let totalOpt = 0;

      for (const file of files) {
        const optimized = await optimizeImage(file);
        totalOrig += optimized.originalBytes;
        totalOpt += optimized.optimizedBytes;

        const publicUrl = await uploadImage(optimized.blob, folder);
        newUrls.push(publicUrl);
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
        setUploadError(message || 'Terjadi kesalahan saat mengunggah foto.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const shownError = uploadError || error;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="block text-xs font-semibold text-slate-300">
          {label} ({images.length}/{maxImages})
        </span>
        {images.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Foto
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

      {/* Grid of uploaded images */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {images.map((url, index) => (
          <div
            key={url + index}
            className="group relative aspect-video overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
          >
            <Image src={url} alt={`Galeri ${index + 1}`} fill sizes="160px" className="object-cover" />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="absolute right-1.5 top-1.5 rounded-lg bg-rose-950/80 p-1.5 text-rose-400 opacity-0 backdrop-blur-sm transition-opacity hover:bg-rose-900 group-hover:opacity-100"
              title="Hapus foto"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {images.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-video flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-800 bg-slate-950/40 text-slate-500 hover:border-slate-700 hover:text-slate-400 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
            ) : (
              <>
                <ImageIcon className="h-5 w-5" />
                <span className="text-[11px] font-semibold">Pilih Berkas</span>
              </>
            )}
          </button>
        )}
      </div>

      {shownError ? (
        <p className="flex items-start gap-1.5 text-[11px] font-semibold text-rose-400">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {shownError}
        </p>
      ) : savedSummary ? (
        <p className="flex items-start gap-1.5 text-[11px] font-semibold text-emerald-400">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {savedSummary}
        </p>
      ) : (
        <p className="text-[11px] leading-relaxed text-slate-500">
          {hint ?? 'Foto-foto dokumentasi pendukung dioptimasi ke WebP.'}
        </p>
      )}
    </div>
  );
}
