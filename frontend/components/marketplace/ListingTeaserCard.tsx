'use client';

import React from 'react';
import Link from 'next/link';
import {
  Lock,
  Unlock,
  MapPin,
  Calendar,
  Users,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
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
  const isGated = listing.isGated || !isAuthenticated;

  const formatCurrency = (val: number | null | undefined) => {
    if (val === null || val === undefined) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const docketCode = `#${(listing._id || '101').slice(-4).toUpperCase()}`;

  return (
    <article className="group bg-atrium-card rounded-md border border-folio-rule shadow-sm hover:border-folio-clearance hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Operating Unit Photograph */}
        <div className="lg:col-span-3 relative min-h-[200px] lg:min-h-[210px] bg-folio-stone overflow-hidden">
          <img
            src={listing.imageUrl}
            alt={listing.publicTitle}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>

        {/* Redacted Blind Teaser Copy & Highlights */}
        <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2 py-0.5 rounded-sm bg-folio-vault text-folio-goldInk border border-folio-vaultRule font-mono text-xs font-bold uppercase tracking-wider">
                {docketCode}
              </span>
              <span className="px-2.5 py-0.5 rounded-sm bg-folio-clearanceSoft border border-folio-clearance/30 text-folio-clearance text-xs font-bold uppercase tracking-wider">
                {listing.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-folio-inkMuted">
                <MapPin className="w-3.5 h-3.5 text-folio-seal shrink-0" />
                <span>{listing.region}</span>
              </span>
            </div>

            <h3 className="font-display font-extrabold text-lg sm:text-xl text-folio-ink tracking-tight leading-snug group-hover:text-folio-clearance transition-colors">
              {listing.publicTitle}
            </h3>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-folio-inkMuted tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                Est. {listing.establishedYear}
              </span>
              <span aria-hidden="true">/</span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 shrink-0" />
                {listing.employeeCount} Staff
              </span>
            </div>

            <p className="mt-3 text-sm text-folio-inkSoft leading-relaxed line-clamp-2 max-w-[60ch]">
              {listing.teaserSummary}
            </p>
          </div>

          {listing.highlights && listing.highlights.length > 0 && (
            <div className="mt-4 pt-3.5 border-t border-folio-ruleMuted grid grid-cols-1 sm:grid-cols-2 gap-2">
              {listing.highlights.slice(0, 2).map((h, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-folio-inkSoft">
                  <CheckCircle2 className="w-3.5 h-3.5 text-folio-clearance shrink-0" />
                  <span className="truncate">{h}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tier-1 Gate / Tier-2 Valuation Column */}
        <div
          className={`lg:col-span-3 border-t lg:border-t-0 lg:border-l border-folio-rule p-5 sm:p-6 flex flex-col justify-between gap-4 ${
            isGated ? 'bg-folio-bone' : 'bg-folio-clearanceSoft/45'
          }`}
        >
          {isGated ? (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-ink">
                    <Lock className="w-3.5 h-3.5 text-folio-seal shrink-0" />
                    Financials Gated
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-folio-sealSoft text-folio-seal border border-folio-goldBorder/35 text-[11px] font-bold font-mono uppercase">
                    Blind
                  </span>
                </div>

                <div className="py-3 border-y border-folio-rule space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-folio-inkMuted uppercase">Asking</span>
                    <span className="px-2 py-0.5 rounded-sm bg-folio-vault text-folio-goldInk uppercase font-bold">
                      NDA Required
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-folio-inkMuted uppercase">Cash Flow</span>
                    <span className="text-folio-inkSoft uppercase">Redacted</span>
                  </div>
                </div>
              </div>

              <Link
                href={`/login?redirect=/listings/${listing._id}`}
                className="w-full min-h-[42px] py-2.5 px-4 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all duration-200"
              >
                <Lock className="w-3.5 h-3.5 text-folio-goldInk shrink-0" />
                <span>Login to Unlock</span>
              </Link>
            </>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-clearance">
                    <Unlock className="w-3.5 h-3.5 shrink-0" />
                    Tier-2 Unlocked
                  </span>
                  <ShieldAlert className="w-4 h-4 text-folio-seal shrink-0" />
                </div>

                <div className="py-3 border-y border-folio-rule space-y-2.5 tabular-nums">
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
                      Asking Price
                    </span>
                    <span className="font-display font-extrabold text-xl text-folio-ink">
                      {formatCurrency(listing.askingPrice)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
                      Est. Cash Flow (SDE)
                    </span>
                    <span className="font-display font-extrabold text-lg text-folio-clearance">
                      {formatCurrency(listing.cashFlow)}
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href={`/listings/${listing._id}`}
                className="w-full min-h-[42px] py-2.5 px-4 rounded-sm bg-folio-vault hover:bg-folio-vaultSurface text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors duration-200"
              >
                <span>Open Deal Room</span>
                <ArrowRight className="w-3.5 h-3.5 text-folio-goldInk shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
};
