import { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { createServerSupabase, getSessionUser } from '@/lib/supabase/server';
import { ValidationError, isUuid } from '@/lib/validation';

/**
 * Shared plumbing for the write endpoints under `/api/*`.
 *
 * Two rules every route handler here follows:
 *
 *  1. **Writes go through the request-scoped Supabase client, never Prisma.**
 *     Prisma connects with `DATABASE_URL`, whose role bypasses Row Level
 *     Security entirely - an authorisation bug in a route handler would become
 *     a full table compromise. Going through PostgREST means the policies in
 *     `supabase/migrations/003_status_and_rls.sql` are the last word, so the
 *     worst a broken handler can do is what that user could already do by hand.
 *     The Prisma schema remains the ORM contract of record for the shape of the
 *     tables (AGENTS.md section 4); it is simply not the write path.
 *
 *  2. **Nothing internal leaks to the caller.** Postgres error messages carry
 *     constraint names, column names and sometimes row contents. Callers get a
 *     stable Indonesian message plus, for validation failures, the per-field
 *     issue list the admin form needs to highlight inputs.
 */

export interface ApiErrorBody {
  error: string;
  issues?: { field: string; message: string }[];
}

export function jsonError(message: string, status: number, issues?: ApiErrorBody['issues']) {
  const body: ApiErrorBody = { error: message };
  if (issues && issues.length > 0) body.issues = issues;
  return NextResponse.json(body, { status });
}

/** 401 unless a verified Supabase session is attached to the request. */
export async function requireUser(): Promise<
  { ok: true; user: User } | { ok: false; response: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      response: jsonError('Sesi tidak ditemukan. Silakan login sebagai pengelola desa.', 401),
    };
  }
  return { ok: true, user };
}

/** Parses a JSON body, rejecting anything that is not a JSON object. */
export async function readJsonBody(
  request: Request
): Promise<{ ok: true; body: unknown } | { ok: false; response: NextResponse }> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return { ok: false, response: jsonError('Content-Type harus application/json.', 415) };
  }
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false, response: jsonError('Body bukan JSON yang valid.', 400) };
  }
}

/** Validates a `[id]` route segment before it reaches a uuid column. */
export function requireUuidParam(
  value: string | undefined
): { ok: true; id: string } | { ok: false; response: NextResponse } {
  if (!isUuid(value)) {
    return { ok: false, response: jsonError('ID tidak valid.', 400) };
  }
  return { ok: true, id: value };
}

/**
 * Maps a thrown error onto a response. Recognises `ValidationError` (422 with
 * the field list) and the PostgREST error codes an admin can actually act on.
 */
export function toErrorResponse(error: unknown, fallback: string): NextResponse {
  if (error instanceof ValidationError) {
    return jsonError('Data yang dikirim belum valid.', 422, error.issues);
  }

  const pgError = error as { code?: string; message?: string; details?: string } | null;
  switch (pgError?.code) {
    case '23505': // unique_violation
      return jsonError('Data serupa sudah ada (slug atau kombinasi unik sudah dipakai).', 409);
    case '23503': // foreign_key_violation
      return jsonError('Data induk tidak ditemukan (UMKM atau dusun sudah dihapus).', 409);
    case '23514': // check_violation - the publication gates in migration 002
      return jsonError(
        'Data melanggar aturan publikasi database (koordinat, nomor WhatsApp, atau kelengkapan konten).',
        422
      );
    case '42501': // insufficient_privilege - an RLS policy said no
    case 'PGRST301':
      return jsonError('Anda tidak berwenang mengubah data ini.', 403);
    default:
      break;
  }

  console.error('[api]', error);
  return jsonError(fallback, 500);
}

/** Request-scoped client that carries the caller's session into PostgREST. */
export function authedSupabase() {
  return createServerSupabase();
}
