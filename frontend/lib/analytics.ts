const RAW_GA_ID = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();
export const GA_MEASUREMENT_ID = /^G-[A-Z0-9]+$/i.test(RAW_GA_ID) ? RAW_GA_ID : '';

const EXCLUDED_GA_PREFIXES = [
  '/verify-email',
  '/reset-password',
  '/forgot-password',
  '/admin',
  '/seller',
  '/franchisor',
  '/consultant',
];

const FIRST_TOUCH_STORAGE_KEY = 'rh_first_touch_attr';

export interface FirstTouchAttribution {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  referrerDomain: string;
  landingPath: string;
}

export function isGaAllowedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return !EXCLUDED_GA_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function sanitizeDomain(referrerUrl: string): string {
  if (!referrerUrl) return 'direct';
  try {
    const parsed = new URL(referrerUrl);
    return parsed.hostname.toLowerCase().slice(0, 160) || 'direct';
  } catch {
    return 'direct';
  }
}

export function captureFirstTouchAttribution(): FirstTouchAttribution | null {
  if (typeof window === 'undefined') return null;

  try {
    const existingRaw = window.sessionStorage.getItem(FIRST_TOUCH_STORAGE_KEY);
    if (existingRaw) {
      return JSON.parse(existingRaw) as FirstTouchAttribution;
    }

    const params = new URLSearchParams(window.location.search);
    const referrerDomain = sanitizeDomain(document.referrer);
    const currentHost = window.location.hostname.toLowerCase();

    const payload: FirstTouchAttribution = {
      utmSource: (params.get('utm_source') || '').trim().slice(0, 120),
      utmMedium: (params.get('utm_medium') || '').trim().slice(0, 120),
      utmCampaign: (params.get('utm_campaign') || '').trim().slice(0, 120),
      referrerDomain:
        referrerDomain && referrerDomain !== currentHost ? referrerDomain : 'direct',
      landingPath: (window.location.pathname || '/').slice(0, 200),
    };

    window.sessionStorage.setItem(FIRST_TOUCH_STORAGE_KEY, JSON.stringify(payload));
    return payload;
  } catch {
    return null;
  }
}

export function getFirstTouchAttribution(): FirstTouchAttribution {
  const captured = captureFirstTouchAttribution();
  if (captured) return captured;
  return {
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    referrerDomain: 'direct',
    landingPath: '/',
  };
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackGaEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID) return;
  if (!isGaAllowedPath(window.location.pathname)) return;
  if (typeof window.gtag !== 'function') return;

  window.gtag('event', eventName, params);
}

export function sendFirstPartyPageView(pathname: string): void {
  if (typeof window === 'undefined') return;
  const attr = captureFirstTouchAttribution();

  fetch('/api/monitoring/pageview', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      path: (pathname || '/').slice(0, 200),
      referrerDomain: attr?.referrerDomain || 'direct',
      utmSource: attr?.utmSource || '',
      utmMedium: attr?.utmMedium || '',
      utmCampaign: attr?.utmCampaign || '',
    }),
  }).catch(() => {});
}

export function reportClientErrorToServer(input: {
  route?: string;
  message: string;
  stack?: string;
}): void {
  if (typeof window === 'undefined') return;
  const safeMessage = String(input.message || 'Unhandled frontend error')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[JWT_REDACTED]')
    .slice(0, 400);
  const body = JSON.stringify({
    source: 'frontend',
    route: (input.route || window.location.pathname || '/').slice(0, 200),
    message: safeMessage,
    stackPreview: String(input.stack || '').slice(0, 600),
  });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const sent = navigator.sendBeacon(
        '/api/monitoring/client-error',
        new Blob([body], { type: 'application/json' })
      );
      if (sent) return;
    }
  } catch {
    // Fallback to keepalive fetch below
  }

  fetch('/api/monitoring/client-error', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body,
  }).catch(() => {});
}
