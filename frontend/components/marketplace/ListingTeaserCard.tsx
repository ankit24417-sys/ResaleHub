'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export interface ListingTeaser {
  _id: string;
  publicTitle: string;
  category: string;
  brand?: string;
  region: string;
  state: string;
  askingPrice: number | null;
  cashFlow: number | null;
  grossRevenue?: number | null;
  inventory?: number;
  establishedYear: number;
  employeeCount: number;
  teaserSummary: string;
  imageUrl: string;
  highlights: string[];
  isGated?: boolean;
}

interface ListingTeaserCardProps {
  listing: ListingTeaser;
}

export const ListingTeaserCard = ({ listing }: ListingTeaserCardProps) => {
  const { isAuthenticated } = useAuth();
  const isGated =
    Boolean(listing.isGated) || !isAuthenticated || listing.askingPrice === null;

  const formatCurrency = (val: number | null | undefined) => {
    if (val === null || val === undefined) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const docketCode = `#${(listing._id || '1301').slice(-4).toUpperCase()}`;

  return (
    <article className="rh-listing rh-rise group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-xl hover:shadow-slate-900/10 transition-shadow duration-300 flex flex-col">
      <div className="relative overflow-hidden">
        <img
          src={listing.imageUrl}
          alt={listing.publicTitle}
          loading="lazy"
          decoding="async"
          className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 font-mono text-xs text-white backdrop-blur">
          {docketCode}
        </span>
      </div>

      <div className="p-7 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold uppercase tracking-wider text-amber-800">
              {listing.category}
            </span>
            <span className="text-slate-500">{listing.region}</span>
            <span className="text-slate-500">
              Est. {listing.establishedYear} · {listing.employeeCount} staff
            </span>
          </div>

          <h3 className="font-heading mt-4 text-xl font-semibold text-slate-900">
            {listing.publicTitle}
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {listing.teaserSummary}
          </p>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100 pt-5">
          {isGated ? (
            <div className="flex gap-6 text-sm">
              <div>
                <p className="text-xs text-slate-400">Adj. EBITDA</p>
                <p className="font-mono text-slate-300 select-none">$███,███</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Cash flow</p>
                <p className="font-mono text-slate-300 select-none">$███K</p>
              </div>
            </div>
          ) : (
            <div className="flex gap-6 text-sm tabular-nums">
              <div>
                <p className="text-xs text-slate-400">Asking Price</p>
                <p className="font-mono font-semibold text-slate-900">
                  {formatCurrency(listing.askingPrice)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Cash flow</p>
                <p className="font-mono font-semibold text-emerald-700">
                  {formatCurrency(listing.cashFlow)}
                </p>
              </div>
            </div>
          )}

          {isAuthenticated ? (
            <Link
              href={`/listings/${listing._id}`}
              className="rh-press inline-flex items-center justify-center rounded-full bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              Inspect Deal Room
            </Link>
          ) : (
            <Link
              href={`/login?redirect=${encodeURIComponent(`/listings/${listing._id}`)}`}
              className="rh-press inline-flex items-center justify-center rounded-full bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              Login to Unlock
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};
