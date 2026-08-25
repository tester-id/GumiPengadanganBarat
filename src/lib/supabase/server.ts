import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { supabaseAnonKey, supabaseUrl } from '@/lib/env';

type CookieToSet = { name: string; value: string; options: CookieOptions };

/**
 * Supabase client bound to the request cookies.
 *
 * Use inside Server Components, Route Handlers and Server Actions that need the
 * *caller's* identity (admin dashboard, write endpoints). Because it carries the
 * session, every query it issues is still filtered by the Row Level Security
 * policies in `supabase/migrations/003_status_and_rls.sql` - the app never holds
 * a service-role key, so a bug in application code cannot escalate past RLS.
 *
 * For anonymous public reads use `createPublicSupabase()` instead: it touches no
 * cookies, which keeps the page eligible for static rendering / ISR.
 */
export function createServerSupabase() {
  const cookieStore = cookies();

  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The
          // middleware refreshes the session on every request, so dropping the
          // write here is safe.
        }
      },
    },
  });
}

/**
 * Returns the signed-in user, or null. Never throws on an expired/absent token,
 * so callers can branch instead of wrapping every call in try/catch.
 *
 * `getUser()` (not `getSession()`) is deliberate: it revalidates the JWT against
 * the Auth server, so a forged or tampered cookie cannot pass as a session.
 */
export async function getSessionUser() {
  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return data.user ?? null;
  } catch {
    return null;
  }
}
