import React from 'react';
import { HomeMarketplaceClient } from '@/components/marketplace/HomeMarketplaceClient';
import type { ListingTeaser } from '@/components/marketplace/ListingTeaserCard';

export const dynamic = 'force-dynamic';

async function getInitialListings(): Promise<ListingTeaser[]> {
  try {
    const publicOrInternal =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.API_URL ||
      (process.env.NEXT_PUBLIC_API_URL && /^https?:\/\//i.test(process.env.NEXT_PUBLIC_API_URL)
        ? process.env.NEXT_PUBLIC_API_URL
        : 'http://127.0.0.1:5000/api');
    const apiBase = publicOrInternal.replace(/\/+$/, '');
    const res = await fetch(`${apiBase}/listings`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.listings) ? data.listings : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const initialListings = await getInitialListings();
  return <HomeMarketplaceClient initialListings={initialListings} />;
}
