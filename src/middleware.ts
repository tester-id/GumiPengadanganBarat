import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Edge middleware: refreshes the Supabase session cookie and gates `/admin/*`.
 *
 * AGENTS.md section 5 requires every admin route to be behind Supabase Auth.
 * Doing the check here rather than inside the page component matters: a
 * client-side `useEffect` redirect still ships the dashboard bundle and briefly
 * paints admin UI to an anonymous visitor, and it does nothing at all for the
 * route handlers under `/api/*`. The middleware runs before either.
 *
 * Note this is authentication only - authorisation (who may edit which row) is
 * enforced by RLS in PostgreSQL, so a stolen anon key still cannot write.
 */

/** Route prefixes that require a signed-in user. */
const PROTECTED_PREFIXES = ['/admin'];
/** Sub-routes of a protected prefix that must stay reachable while signed out. */
const PUBLIC_EXCEPTIONS = ['/admin/login'];

function isProtected(pathname: string): boolean {
  if (PUBLIC_EXCEPTIONS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return false;
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Without credentials there is no way to verify anyone. Fail closed on admin
  // routes rather than letting the dashboard render unauthenticated.
  if (!url || !anonKey) {
    if (isProtected(request.nextUrl.pathname)) {
      const misconfigured = request.nextUrl.clone();
      misconfigured.pathname = '/admin/login';
      misconfigured.searchParams.set('error', 'config');
      return NextResponse.redirect(misconfigured);
    }
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request: { headers: request.headers } });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Revalidates the JWT against the Auth server and rotates the refresh token
  // into `response`. Must run on every request or sessions silently expire.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;

  if (!user && isProtected(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/admin/login';
    loginUrl.search = '';
    // Round-trip the intended destination so login can return the admin there.
    loginUrl.searchParams.set('redirectTo', `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // A signed-in admin has no business on the login screen.
  if (user && pathname === '/admin/login') {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = '/admin/dashboard';
    dashboardUrl.search = '';
    return NextResponse.redirect(dashboardUrl);
  }

  return response;
}

export const config = {
  /**
   * Everything except static assets and image files. Admin pages need the gate;
   * public pages need the cookie refresh so an admin browsing the live site
   * does not get logged out mid-session.
   */
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff2?)$).*)'],
};
