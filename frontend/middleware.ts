import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { sanitizeInternalRedirect } from './lib/redirect';

function resolveBackendMeUrl(request: NextRequest): string {
  const internal = process.env.BACKEND_INTERNAL_URL?.trim();
  if (internal && /^https?:\/\//i.test(internal)) {
    return `${internal.replace(/\/+$/, '')}/auth/me`;
  }

  const publicApi = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (publicApi && /^https?:\/\//i.test(publicApi)) {
    return `${publicApi.replace(/\/+$/, '')}/auth/me`;
  }

  if (publicApi && publicApi.startsWith('/')) {
    return new URL(`${publicApi.replace(/\/+$/, '')}/auth/me`, request.nextUrl.origin).toString();
  }

  return 'http://127.0.0.1:5000/api/auth/me';
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtectedPath =
    pathname.startsWith('/listings/') ||
    pathname.startsWith('/seller/') ||
    pathname.startsWith('/franchisor/') ||
    pathname.startsWith('/consultant/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname.startsWith('/dashboard/');

  if (!isProtectedPath) {
    return NextResponse.next();
  }

  const safeRedirect = sanitizeInternalRedirect(`${pathname}${search}`, '/');
  const buildLoginRedirect = (clearCookie = false) => {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', safeRedirect);
    const response = NextResponse.redirect(loginUrl);
    if (clearCookie) {
      response.cookies.delete('token');
    }
    return response;
  };

  const sessionToken = request.cookies.get('token')?.value;
  if (!sessionToken) {
    return buildLoginRedirect(false);
  }

  try {
    const cookieHeader = request.headers.get('cookie') || '';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const authRes = await fetch(resolveBackendMeUrl(request), {
      method: 'GET',
      headers: { cookie: cookieHeader },
      cache: 'no-store',
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    if (!authRes.ok) {
      return buildLoginRedirect(authRes.status === 401 || authRes.status === 403);
    }

    const payload = await authRes.json();
    const role = payload?.user?.role;
    if (!payload?.success || !role) {
      return buildLoginRedirect(true);
    }

    if ((pathname === '/admin' || pathname.startsWith('/admin/')) && role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
  } catch {
    return buildLoginRedirect(false);
  }
}

export const config = {
  matcher: [
    '/listings/:path*',
    '/seller/:path*',
    '/franchisor/:path*',
    '/consultant/:path*',
    '/admin',
    '/admin/:path*',
    '/dashboard/:path*',
  ],
};
