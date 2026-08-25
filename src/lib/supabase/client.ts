'use client';

import { createBrowserClient } from '@supabase/ssr';
import { supabaseAnonKey, supabaseUrl } from '@/lib/env';

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

/**
 * Browser-side Supabase client (admin dashboard + auth only).
 *
 * Memoised: every call previously built a fresh client, which meant a fresh
 * GoTrue instance and a duplicate `onAuthStateChange` subscription per render
 * path. One instance per tab keeps the session listener single and cheap.
 *
 * There is deliberately no fallback to a fake "demo" project URL: a
 * misconfigured deployment must fail visibly at the first call instead of
 * silently pointing the whole village portal at a project that does not exist.
 */
export function createClient() {
  if (!browserClient) {
    browserClient = createBrowserClient(supabaseUrl(), supabaseAnonKey());
  }
  return browserClient;
}
