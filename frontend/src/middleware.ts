import { NextResponse, type NextRequest } from 'next/server';

/**
 * Middleware: gates `/admin/*` routes via Laravel Sanctum session.
 *
 * Verifies session against Laravel's `/api/v1/auth/user` endpoint.
 * Next.js does not connect to the database directly.
 */

const PROTECTED_PREFIXES = ['/admin'];
const PUBLIC_EXCEPTIONS = ['/admin/login'];

function isProtected(pathname: string): boolean {
  if (PUBLIC_EXCEPTIONS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return false;
  }
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const backendUrl = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

  // Only check admin paths
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  try {
    const res = await fetch(`${backendUrl}/api/v1/auth/user`, {
      headers: {
        cookie: request.headers.get('cookie') ?? '',
        accept: 'application/json',
      },
      cache: 'no-store',
    });

    const isAuthenticated = res.ok;

    // Anonymous visitor trying to access protected admin route
    if (!isAuthenticated && isProtected(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      loginUrl.search = '';
      loginUrl.searchParams.set('redirectTo', `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    // Authenticated admin visiting login page -> redirect to dashboard
    if (isAuthenticated && pathname === '/admin/login') {
      const dashboardUrl = request.nextUrl.clone();
      dashboardUrl.pathname = '/admin/dashboard';
      dashboardUrl.search = '';
      return NextResponse.redirect(dashboardUrl);
    }
  } catch (error) {
    // If backend is unreachable and trying to access protected route, fail closed
    if (isProtected(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      loginUrl.search = '';
      loginUrl.searchParams.set('error', 'backend_unreachable');
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
