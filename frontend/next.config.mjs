import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_FRONTEND_ENV_KEYS = new Set([
  'NEXT_PUBLIC_API_URL',
  'NEXT_PUBLIC_APK_DOWNLOAD_URL',
  'BACKEND_INTERNAL_URL',
  'NEXT_PUBLIC_GA_MEASUREMENT_ID',
  'NEXT_PUBLIC_GSC_VERIFICATION',
  'NEXT_PUBLIC_SITE_URL',
]);

// Load only explicitly allowlisted frontend variables from root .env (never backend DB/JWT/admin secrets)
function readAllowlistedFrontendEnv() {
  const result = {};
  const rootEnvPath = path.resolve(__dirname, '../.env');
  if (!fs.existsSync(rootEnvPath)) return result;

  const lines = fs.readFileSync(rootEnvPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    if (!ALLOWED_FRONTEND_ENV_KEYS.has(key)) continue;

    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }

    result[key] = val;
  }
  return result;
}

const fileEnv = readAllowlistedFrontendEnv();
const rawApiUrl = (
  process.env.BACKEND_INTERNAL_URL ||
  fileEnv.BACKEND_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  fileEnv.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000/api'
)
  .trim()
  .replace(/\/+$/, '');

let normalizedApiUrl = 'http://localhost:5000/api';
try {
  const parsed = new URL(rawApiUrl);
  if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
    const clean = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    normalizedApiUrl = clean.endsWith('/api') ? clean : `${clean}/api`;
  }
} catch {
  // Keep safe local fallback if malformed
}

const publicApiUrl = (
  process.env.NEXT_PUBLIC_API_URL ||
  fileEnv.NEXT_PUBLIC_API_URL ||
  '/api'
).trim();

const apkDownloadUrl = (
  process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL ||
  fileEnv.NEXT_PUBLIC_APK_DOWNLOAD_URL ||
  ''
).trim();

const gaMeasurementId = (
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  fileEnv.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  ''
).trim();

const gscVerification = (
  process.env.NEXT_PUBLIC_GSC_VERIFICATION ||
  fileEnv.NEXT_PUBLIC_GSC_VERIFICATION ||
  ''
).trim();

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  fileEnv.NEXT_PUBLIC_SITE_URL ||
  ''
).trim();

const apiOrigin = new URL(normalizedApiUrl).origin;
const isProd = process.env.NODE_ENV === 'production';
const fallbackCspDirectives = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  `script-src 'self'${isProd ? '' : " 'unsafe-inline' 'unsafe-eval'"} https://*.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://*.google-analytics.com https://*.googletagmanager.com",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin} https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com${isProd ? '' : ' ws: wss:'}`,
  ...(isProd ? ['upgrade-insecure-requests'] : []),
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_API_URL: publicApiUrl,
    ...(apkDownloadUrl.startsWith('https://')
      ? { NEXT_PUBLIC_APK_DOWNLOAD_URL: apkDownloadUrl }
      : {}),
    ...(gaMeasurementId ? { NEXT_PUBLIC_GA_MEASUREMENT_ID: gaMeasurementId } : {}),
    ...(gscVerification ? { NEXT_PUBLIC_GSC_VERIFICATION: gscVerification } : {}),
    ...(siteUrl ? { NEXT_PUBLIC_SITE_URL: siteUrl } : {}),
  },
  images: {
    remotePatterns: [],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: fallbackCspDirectives,
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'Cross-Origin-Resource-Policy',
            value: 'same-origin',
          },
          ...(isProd
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=63072000; includeSubDomains; preload',
                },
              ]
            : []),
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${normalizedApiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
