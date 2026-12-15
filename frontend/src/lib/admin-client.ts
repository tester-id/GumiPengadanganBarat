'use client';

import type { ValidationIssue } from '@/lib/validation';

/**
 * Browser-side client for Laravel API (/api/v1) administrative endpoints.
 *
 * Uses Laravel Sanctum SPA cookie-based session with token fallback.
 * Next.js does not connect to the database directly.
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

export type EntityKind = 'commodities' | 'products' | 'heritage' | 'production-records';

const KIND_TO_ROUTE: Record<EntityKind, string> = {
  commodities: '/api/v1/admin/umkm',
  products: '/api/v1/admin/products',
  heritage: '/api/v1/admin/histories',
  'production-records': '/api/v1/admin/harvests',
};

function getAuthHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('gp_admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getXsrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith('XSRF-TOKEN='));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const xsrfToken = getXsrfToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(xsrfToken ? { 'X-XSRF-TOKEN': xsrfToken } : {}),
    ...getAuthHeader(),
    ...(init?.headers as Record<string, string>),
  };

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
  });

  let payload: any = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    // Normalise Laravel FormRequest validation errors to ValidationIssue[]
    const issues: ValidationIssue[] = [];
    if (payload?.errors && typeof payload.errors === 'object') {
      for (const [field, messages] of Object.entries(payload.errors)) {
        const msg = Array.isArray(messages) ? messages[0] : String(messages);
        issues.push({ field, message: String(msg) });
      }
    } else if (Array.isArray(payload?.issues)) {
      issues.push(...payload.issues);
    }

    const message =
      payload?.message ||
      payload?.error ||
      (issues.length > 0 ? issues[0].message : `Permintaan gagal (HTTP ${response.status}).`);

    throw new ApiError({
      message,
      issues,
      status: response.status,
    });
  }

  return (payload?.data !== undefined ? payload.data : payload) as T;
}

/* ------------------------------------------------------------------ */
/* Auth & Session (Sanctum)                                            */
/* ------------------------------------------------------------------ */

export async function loginAdmin(email: string, password: string): Promise<{ token: string; user: any }> {
  // Try fetching Sanctum CSRF cookie first for SPA mode
  try {
    await fetch('/sanctum/csrf-cookie', { credentials: 'include' });
  } catch {
    // Ignore if not applicable
  }

  const res = await request<{ message: string; token: string; data: any }>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  if (res.token && typeof window !== 'undefined') {
    localStorage.setItem('gp_admin_token', res.token);
  }

  return { token: res.token, user: res.data };
}

export async function logoutAdmin(): Promise<void> {
  try {
    await request('/api/v1/auth/logout', { method: 'POST' });
  } finally {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('gp_admin_token');
    }
  }
}

export async function getAuthUser(): Promise<any> {
  return await request('/api/v1/auth/user', { method: 'GET' });
}

/* ------------------------------------------------------------------ */
/* CRUD Operations                                                     */
/* ------------------------------------------------------------------ */

export function fetchEntityList<T>(kind: EntityKind): Promise<T[]> {
  const route = KIND_TO_ROUTE[kind];
  return request<T[]>(route, { method: 'GET' });
}

export function fetchDusuns(): Promise<{ id: string; name: string; slug: string }[]> {
  return request<{ id: string; name: string; slug: string }[]>('/api/v1/admin/dusuns', {
    method: 'GET',
  });
}

export function createEntity<T>(kind: EntityKind, body: unknown): Promise<T> {
  const route = KIND_TO_ROUTE[kind];
  return request<T>(route, { method: 'POST', body: JSON.stringify(body) });
}

export function updateEntity<T>(kind: EntityKind, id: string, body: unknown): Promise<T> {
  const route = `${KIND_TO_ROUTE[kind]}/${id}`;
  return request<T>(route, { method: 'PUT', body: JSON.stringify(body) });
}

export function deleteEntity(kind: EntityKind, id: string): Promise<{ message: string }> {
  const route = `${KIND_TO_ROUTE[kind]}/${id}`;
  return request<{ message: string }>(route, { method: 'DELETE' });
}

/* ------------------------------------------------------------------ */
/* Media & Uploads                                                     */
/* ------------------------------------------------------------------ */

export async function uploadImage(file: File | Blob, folder = 'products'): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const xsrfToken = getXsrfToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(xsrfToken ? { 'X-XSRF-TOKEN': xsrfToken } : {}),
    ...getAuthHeader(),
  };

  const response = await fetch('/api/v1/admin/uploads', {
    method: 'POST',
    body: formData,
    credentials: 'include',
    headers,
  });

  let payload: any = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    const errorMsg =
      payload?.error ||
      payload?.message ||
      `Upload gambar gagal (HTTP ${response.status}).`;
    throw new Error(errorMsg);
  }

  const url = payload?.data?.url || payload?.url;
  if (!url) {
    throw new Error('URL gambar tidak diterima dari server.');
  }

  return url;
}

/** Turns an issue list into `{ field: message }` for inline form errors. */
export function issuesByField(issues: ValidationIssue[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of issues) {
    if (!(issue.field in map)) map[issue.field] = issue.message;
  }
  return map;
}
