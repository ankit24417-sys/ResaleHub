import type { MetadataRoute } from 'next';

function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').trim();
  try {
    return new URL(raw).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/buyers', '/sellers', '/franchisors', '/consultants', '/resources', '/contact'],
        disallow: [
          '/api/',
          '/admin',
          '/admin/',
          '/listings/',
          '/seller/',
          '/franchisor/',
          '/consultant/',
          '/dashboard/',
          '/login',
          '/signup',
          '/verify-email',
          '/forgot-password',
          '/reset-password',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
