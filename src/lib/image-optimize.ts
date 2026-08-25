'use client';

/**
 * Client-side image downscaling, required by AGENTS.md section 1
 * ("Always optimize uploaded images client-side before sending").
 *
 * This is not cosmetic. A photo straight off an Android camera is 3-6 MB at
 * 4000 px wide. Uploading it burns the village's Supabase Free Tier storage and
 * egress quota, takes minutes on a rural connection, and then every catalogue
 * visitor pays to download it. Re-encoding to a 1600 px WebP typically lands
 * between 150 KB and 400 KB - a 10-20x reduction, before Next's image
 * optimizer has done anything.
 *
 * Runs entirely on the device: no server, no cost, no third-party service.
 */

export interface OptimizeOptions {
  /** Longest edge of the output, in CSS pixels. */
  maxDimension?: number;
  /** WebP/JPEG quality, 0-1. */
  quality?: number;
}

export interface OptimizedImage {
  blob: Blob;
  /** `image/webp`, or `image/jpeg` where WebP encoding is unavailable. */
  mimeType: string;
  extension: 'webp' | 'jpg';
  width: number;
  height: number;
  originalBytes: number;
  optimizedBytes: number;
}

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_MIME = 'image/jpeg,image/png,image/webp,image/avif';

const ACCEPTED_PREFIXES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export class ImageValidationError extends Error {}

/**
 * `canvas.toBlob` with WebP falls back to PNG on browsers that cannot encode
 * WebP (older Safari), and PNG of a photo is *larger* than the JPEG we started
 * with. So the result type is verified and JPEG is used when WebP did not take.
 */
function encode(canvas: HTMLCanvasElement, quality: number): Promise<{ blob: Blob; mimeType: string }> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (webp) => {
        if (webp && webp.type === 'image/webp') {
          resolve({ blob: webp, mimeType: 'image/webp' });
          return;
        }
        canvas.toBlob(
          (jpeg) => {
            if (jpeg) resolve({ blob: jpeg, mimeType: 'image/jpeg' });
            else reject(new ImageValidationError('Browser gagal memproses gambar.'));
          },
          'image/jpeg',
          quality
        );
      },
      'image/webp',
      quality
    );
  });
}

function loadBitmap(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; release: () => void }> {
  // createImageBitmap decodes off the main thread, so a large photo does not
  // freeze the admin form while it is being read.
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(file).then((bitmap) => ({
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      release: () => bitmap.close(),
    }));
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () =>
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        release: () => URL.revokeObjectURL(objectUrl),
      });
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new ImageValidationError('Berkas tidak dapat dibaca sebagai gambar.'));
    };
    image.src = objectUrl;
  });
}

export async function optimizeImage(
  file: File,
  { maxDimension = 1600, quality = 0.82 }: OptimizeOptions = {}
): Promise<OptimizedImage> {
  if (!ACCEPTED_PREFIXES.includes(file.type)) {
    throw new ImageValidationError('Format harus JPG, PNG, WEBP, atau AVIF.');
  }
  // Checked before decoding: a 60 MP panorama can exhaust memory on a low-end
  // phone during decode, so it must be rejected first.
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ImageValidationError(
      `Ukuran berkas ${(file.size / 1024 / 1024).toFixed(1)} MB melebihi batas 8 MB.`
    );
  }

  const { source, width, height, release } = await loadBitmap(file);

  try {
    if (width === 0 || height === 0) {
      throw new ImageValidationError('Dimensi gambar tidak valid.');
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const context = canvas.getContext('2d');
    if (!context) throw new ImageValidationError('Browser tidak mendukung pemrosesan gambar.');

    // Photos, not line art: smoothing avoids the aliasing that a raw downscale
    // produces on foliage and woven textile patterns.
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(source, 0, 0, targetWidth, targetHeight);

    const { blob, mimeType } = await encode(canvas, quality);

    return {
      blob,
      mimeType,
      extension: mimeType === 'image/webp' ? 'webp' : 'jpg',
      width: targetWidth,
      height: targetHeight,
      originalBytes: file.size,
      optimizedBytes: blob.size,
    };
  } finally {
    release();
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
