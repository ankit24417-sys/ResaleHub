import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { sanitizeInternalRedirect } from './lib/redirect';

function resolveBackendBaseUrl(request: NextRequest): string {
  const internal = process.env.BACKEND_INTERNAL_URL?.trim();
  if (internal && /^https?:\/\//i.test(internal)) {
    return internal.replace(/\/+$/, '');
  }

  const publicApi = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (publicApi && /^https?:\/\//i.test(publicApi)) {
    return publicApi.replace(/\/+$/, '');
  }

  if (publicApi && publicApi.startsWith('/')) {
    return new URL(publicApi.replace(/\/+$/, ''), request.nextUrl.origin).toString();
  }

  return 'http://127.0.0.1:5000/api';
}

function buildContentSecurityPolicy(nonce: string, apiOrigin: string): string {
  const isProd = process.env.NODE_ENV === 'production';
  const scriptSrc = isProd
    ? `'self' 'nonce-${nonce}' 'strict-dynamic' https://*.googletagmanager.com`
    : `'self' 'unsafe-inline' 'unsafe-eval' https://*.googletagmanager.com`;
  const connectSrc = isProd
    ? `'self' ${apiOrigin} https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com`
    : `'self' ${apiOrigin} https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com ws: wss:`;

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://images.unsplash.com https://*.google-analytics.com https://*.googletagmanager.com",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
  ];

  if (isProd) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}

function applySecurityHeaders(response: NextResponse, csp: string): NextResponse {
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=63072000; includeSubDomains; preload'
    );
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const backendBase = resolveBackendBaseUrl(request);

  let apiOrigin = 'http://localhost:5000';
  try {
    apiOrigin = new URL(backendBase).origin;
  } catch {
    // Keep safe origin fallback
  }

  const csp = buildContentSecurityPolicy(nonce, apiOrigin);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const isProtectedPath =
    pathname.startsWith('/listings/') ||
    pathname.startsWith('/seller/') ||
    pathname.startsWith('/franchisor/') ||
    pathname.startsWith('/consultant/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname.startsWith('/dashboard/');

  if (!isProtectedPath) {
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    return applySecurityHeaders(response, csp);
  }

  const safeRedirect = sanitizeInternalRedirect(`${pathname}${search}`, '/');
  const buildLoginRedirect = (clearCookie = false) => {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', safeRedirect);
    const response = NextResponse.redirect(loginUrl);
    if (clearCookie) {
      response.cookies.delete('token');
    }
    return applySecurityHeaders(response, csp);
  };

  const sessionToken = request.cookies.get('token')?.value;
  if (!sessionToken) {
    return buildLoginRedirect(false);
  }

  try {
    const cookieHeader = request.headers.get('cookie') || '';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const authRes = await fetch(`${backendBase}/auth/me`, {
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
      return applySecurityHeaders(NextResponse.redirect(new URL('/', request.url)), csp);
    }

    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    return applySecurityHeaders(response, csp);
  } catch {
    return buildLoginRedirect(false);
  }
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|assets|favicon\\.ico|icon\\.png|robots\\.txt|sitemap\\.xml).*)',
  ],
};
