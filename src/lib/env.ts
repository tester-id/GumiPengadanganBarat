/**
 * Centralized, fail-fast environment access.
 *
 * Silent fallbacks to a fake "demo" project are forbidden: they turn a
 * misconfigured deployment into a site that quietly serves stale seed data
 * instead of surfacing the outage. Every accessor below throws with an
 * actionable message the first time a missing variable is actually needed.
 */

function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === '') {
    throw new Error(
      `[env] ${name} belum diset. Tambahkan di .env.local (lokal) atau Project Settings > Environment Variables (Vercel).`
    );
  }
  return value.trim();
}

export function supabaseUrl(): string {
  return required('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function supabaseAnonKey(): string {
  return required('NEXT_PUBLIC_SUPABASE_ANON_KEY', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/** Storage bucket that holds every uploaded product / heritage image. */
export const STORAGE_BUCKET = 'umkm-products';

/** Pengadangan Barat village centre, per AGENTS.md section 3. */
export const VILLAGE_CENTER = { lat: -8.6277, lng: 116.4258 } as const;
export const VILLAGE_DEFAULT_ZOOM = 14;
