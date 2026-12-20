import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function isAuthorizedCronRequest(request: Request): { ok: boolean; reason?: string } {
  const expected = (process.env.CRON_SECRET || '').trim();
  if (!expected || expected.length < 16) {
    return { ok: false, reason: 'CRON_SECRET is not configured on frontend server.' };
  }

  const authHeader = request.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const altHeader = (request.headers.get('x-cron-secret') || '').trim();
  const provided = bearer || altHeader;

  if (!provided) {
    return { ok: false, reason: 'Missing cron authorization header.' };
  }

  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  const providedDigest = crypto.createHash('sha256').update(provided).digest();
  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return { ok: false, reason: 'Invalid cron authorization secret.' };
  }

  return { ok: true };
}

function resolveBackendCronUrl(): string {
  const internal = process.env.BACKEND_INTERNAL_URL?.trim();
  if (internal && /^https?:\/\//i.test(internal)) {
    return `${internal.replace(/\/+$/, '')}/cron/daily-report`;
  }
  const publicApi = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (publicApi && /^https?:\/\//i.test(publicApi)) {
    return `${publicApi.replace(/\/+$/, '')}/cron/daily-report`;
  }
  return 'http://127.0.0.1:5000/api/cron/daily-report';
}

async function forwardCronRequest(request: Request) {
  const auth = isAuthorizedCronRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ success: false, message: auth.reason }, { status: 401 });
  }

  try {
    const incomingUrl = new URL(request.url);
    const targetUrl = new URL(resolveBackendCronUrl());
    const dateParam = incomingUrl.searchParams.get('date');
    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      targetUrl.searchParams.set('date', dateParam);
    }

    const res = await fetch(targetUrl.toString(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.CRON_SECRET}`,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
    const payload = await res.json().catch(() => ({ success: false }));
    return NextResponse.json(payload, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Unable to reach backend cron handler.' },
      { status: 502 }
    );
  }
}

export async function GET(request: Request) {
  return forwardCronRequest(request);
}

export async function POST(request: Request) {
  return forwardCronRequest(request);
}
