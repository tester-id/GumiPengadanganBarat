import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabaseAnonKey, supabaseUrl } from '@/lib/env';

/**
 * No generated `Database` types exist for this project (the schema is authored
 * as raw SQL, not via `supabase gen types`), so the client is typed loosely and
 * every row is narrowed by the mappers in `src/lib/data/mappers.ts` instead.
 */
type PublicSupabase = SupabaseClient<any, 'public', any>;

let publicClient: PublicSupabase | null = null;

/**
 * Anonymous, cookie-free Supabase client for public reads on the server.
 *
 * Using this instead of `createServerSupabase()` on public pages is a
 * deliberate performance decision: reading `cookies()` opts a route out of
 * static rendering, so every visitor would pay a cold round trip to Supabase.
 * With no cookie access the page can be rendered once and revalidated on a
 * timer (see `REVALIDATE_SECONDS`), which is what makes the portal usable on a
 * 3G phone in the village.
 *
 * It only ever sees data the anon role is allowed to read, i.e. rows whose
 * `status = 'PUBLISHED'` per the RLS policies.
 */
export function createPublicSupabase(): PublicSupabase {
  if (!publicClient) {
    publicClient = createSupabaseClient(supabaseUrl(), supabaseAnonKey(), {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { 'x-application-name': 'gumi-pengadangan-barat' } },
    });
  }
  return publicClient;
}

/** ISR window for every public page. Village content changes a few times a week. */
export const REVALIDATE_SECONDS = 300;
