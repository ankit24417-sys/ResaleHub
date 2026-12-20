import type { MetadataRoute } from 'next';

function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').trim();
  try {
    return new URL(raw).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  const publicRoutes = [
    { path: '/', priority: 1.0, changeFrequency: 'daily' as const },
    { path: '/buyers', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/sellers', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/franchisors', priority: 0.85, changeFrequency: 'weekly' as const },
    { path: '/consultants', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/resources', priority: 0.75, changeFrequency: 'weekly' as const },
    { path: '/contact', priority: 0.7, changeFrequency: 'monthly' as const },
  ];

  return publicRoutes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
