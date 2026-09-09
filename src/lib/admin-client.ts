'use client';

import type { ValidationIssue } from '@/lib/validation';

/**
 * Browser-side wrapper around the `/api/*` write endpoints.
 *
 * The admin dashboard used to call `supabase.from(...).insert(...)` directly
 * from the browser. That skipped `src/lib/validation.ts` entirely, so the only
 * thing standing between a typo and the public map was PostgREST. Every write
 * now goes through the route handlers, which run the same parser the database
 * constraints mirror, and returns the per-field issues so the form can point at
 * the offending input instead of showing a raw Postgres string.
 */

export interface ApiFailure {
  message: string;
  issues: ValidationIssue[];
  status: number;
}

export class ApiError extends Error implements ApiFailure {
  readonly issues: ValidationIssue[];
  readonly status: number;

  constructor(failure: ApiFailure) {
    super(failure.message);
    this.name = 'ApiError';
    this.issues = failure.issues;
    this.status = failure.status;
  }
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
    // The session cookie is what the route handler authenticates with.
    credentials: 'same-origin',
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // A 5xx from the platform (not the handler) has no JSON body.
  }

  if (!response.ok) {
    const body = (payload ?? {}) as { error?: string; issues?: ValidationIssue[] };
    throw new ApiError({
      message: body.error ?? `Permintaan gagal (HTTP ${response.status}).`,
      issues: body.issues ?? [],
      status: response.status,
    });
  }

  return ((payload as { data?: T })?.data ?? (payload as T)) as T;
}

export type EntityKind = 'commodities' | 'products' | 'heritage' | 'production-records';

export function createEntity<T>(kind: EntityKind, body: unknown): Promise<T> {
  return request<T>(`/api/${kind}`, { method: 'POST', body: JSON.stringify(body) });
}

export function updateEntity<T>(kind: EntityKind, id: string, body: unknown): Promise<T> {
  return request<T>(`/api/${kind}/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export function deleteEntity(kind: EntityKind, id: string): Promise<{ id: string }> {
  return request<{ id: string }>(`/api/${kind}/${id}`, { method: 'DELETE' });
}

/** Turns an issue list into `{ field: message }` for inline form errors. */
export function issuesByField(issues: ValidationIssue[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of issues) {
    // First issue per field wins; later ones are usually consequences.
    if (!(issue.field in map)) map[issue.field] = issue.message;
  }
  return map;
}
