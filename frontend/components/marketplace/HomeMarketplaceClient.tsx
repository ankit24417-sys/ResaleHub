'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { HeroBanner } from '@/components/marketplace/HeroBanner';
import { SearchFilters } from '@/components/marketplace/SearchFilters';
import { ListingTeaserCard, ListingTeaser } from '@/components/marketplace/ListingTeaserCard';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import {
  useAuth,
  getWorkspaceHomeForRole,
  getWorkspaceLabelForRole,
} from '@/context/AuthContext';
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  Building,
  CheckCircle2,
  Users,
  FileCheck,
  PlusCircle,
  ChevronDown,
} from 'lucide-react';

interface MyOfferSummary {
  _id: string;
  listing: string;
  listingTitle: string;
  offerAmount: number;
  status: string;
  createdAt: string;
}

interface HomeMarketplaceClientProps {
  initialListings?: ListingTeaser[];
}

export function HomeMarketplaceClient({ initialListings = [] }: HomeMarketplaceClientProps) {
  const { user, isAuthenticated, token } = useAuth();
  const [listings, setListings] = useState<ListingTeaser[]>(initialListings);
  const [loading, setLoading] = useState(initialListings.length === 0);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [myOffers, setMyOffers] = useState<MyOfferSummary[]>([]);
  const [offersExpanded, setOffersExpanded] = useState(false);
  const skipInitialGuestFetchRef = useRef(initialListings.length > 0);

  const [filters, setFilters] = useState({
    search: '',
    category: 'All Categories',
    brand: 'All Brands',
    state: 'All States',
    priceRange: 'All Prices',
  });

  useEffect(() => {
    if (
      skipInitialGuestFetchRef.current &&
      !isAuthenticated &&
      !token &&
      filters.brand === 'All Brands'
    ) {
      skipInitialGuestFetchRef.current = false;
      return;
    }
    skipInitialGuestFetchRef.current = false;

    const fetchListings = async () => {
      try {
        if (listings.length === 0) {
          setLoading(true);
        }
        setFetchError(null);
        const headers: HeadersInit = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const params = new URLSearchParams();
        if (filters.brand !== 'All Brands') {
          params.set('brand', filters.brand);
        }

        const qs = params.toString();
        const url = qs ? `/api/listings?${qs}` : '/api/listings';

        const res = await fetch(url, { headers, cache: 'no-store' });
        if (!res.ok) {
          throw new Error('Failed to fetch listings from database.');
        }
        const data = await res.json();
        setListings(Array.isArray(data.listings) ? data.listings : []);
      } catch (err: any) {
        console.error('Error fetching listings from database:', err);
        setFetchError(err.message || 'Unable to load listings from MongoDB.');
        setListings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, isAuthenticated, filters.brand]);

  useEffect(() => {
    if (!isAuthenticated && filters.priceRange !== 'All Prices') {
      setFilters((prev) => ({ ...prev, priceRange: 'All Prices' }));
    }
  }, [isAuthenticated, filters.priceRange]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setMyOffers([]);
      setOffersExpanded(false);
      return;
    }

    fetch('/api/offers/my', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.offers)) {
          setMyOffers(data.offers);
        }
      })
      .catch(() => {});
  }, [isAuthenticated, token]);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (filters.category !== 'All Categories' && item.category !== filters.category) {
        return false;
      }
      if (filters.state !== 'All States' && item.state !== filters.state) {
        return false;
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matches =
          item.publicTitle.toLowerCase().includes(q) ||
          item.region.toLowerCase().includes(q) ||
          item.teaserSummary.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (isAuthenticated && filters.priceRange !== 'All Prices') {
        if (item.askingPrice === null) return false;
        const price = item.askingPrice;
        if (filters.priceRange === 'under-1m' && price >= 1000000) return false;
        if (filters.priceRange === '1m-1.5m' && (price < 1000000 || price > 1500000)) return false;
        if (filters.priceRange === 'over-1.5m' && price <= 1500000) return false;
      }
      return true;
    });
  }, [listings, filters, isAuthenticated]);

  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: 'All Categories',
      brand: 'All Brands',
      state: 'All States',
      priceRange: 'All Prices',
    });
  };

  return (
    <div className="min-h-screen bg-folio-bone">
      {/* 1. Full-Viewport Hero with Clear Executive Photography */}
      <HeroBanner />

      {/* Signed-In Role Quick Dock (Visible strictly to authenticated sessions) */}
      {isAuthenticated && user && (
        <section
          aria-label="Authenticated Workspace Bar"
          className="bg-folio-vault text-white border-b border-folio-goldBorder/35"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="px-2.5 py-0.5 rounded-sm bg-folio-goldInk/15 text-folio-goldInk border border-folio-goldInk/40 font-bold uppercase tracking-wider">
                  {user.role} Workspace
                </span>
                <span className="font-semibold text-white">
                  Signed in as {user.name}
                </span>
                {user.role === 'buyer' && typeof user.liquidCapital === 'number' && (
                  <span className="text-folio-clearanceInk font-mono tabular-nums font-semibold">
                    · Verified Liquidity: ${user.liquidCapital.toLocaleString()}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {user.role === 'seller' && (
                  <>
                    <Link
                      href="/seller/offers"
                      className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-colors"
                    >
                      <span>Purchase Offers</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/seller/create"
                      className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-folio-vaultRule bg-folio-vaultSurface hover:border-folio-clearanceInk text-white font-bold text-xs uppercase tracking-wider transition-colors"
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-folio-clearanceInk" />
                      <span>Listing Studio</span>
                    </Link>
                  </>
                )}
                {user.role === 'franchisor' && (
                  <Link
                    href="/franchisor/dashboard"
                    className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-colors"
                  >
                    <span>Open Transfer Queue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                {(user.role === 'consultant' || user.role === 'admin') && (
                  <Link
                    href="/consultant/dashboard"
                    className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-colors"
                  >
                    <span>Open Advisor Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                {myOffers.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={offersExpanded}
                    onClick={() => setOffersExpanded((prev) => !prev)}
                    className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-folio-vaultRule bg-folio-vaultSurface hover:border-folio-clearanceInk text-folio-clearanceInk font-bold text-xs uppercase tracking-wider transition-colors tabular-nums"
                  >
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>My Submitted LOIs ({myOffers.length})</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        offersExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>

            {offersExpanded && myOffers.length > 0 && (
              <div className="mt-3 pt-3 border-t border-folio-vaultRule divide-y divide-folio-vaultRule panel-reveal">
                {myOffers.map((off) => (
                  <div
                    key={off._id}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs tabular-nums"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/listings/${off.listing}`}
                        className="font-bold text-white hover:text-folio-clearanceInk transition-colors truncate block"
                      >
                        {off.listingTitle}
                      </Link>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-bold text-folio-clearanceInk">
                        ${Number(off.offerAmount || 0).toLocaleString()}
                      </span>
                      <span className="px-2 py-0.5 rounded-sm bg-folio-vaultSurface border border-folio-vaultRule text-folio-vaultMuted uppercase font-bold text-[11px]">
                        {off.status.replace('_', ' ')}
                      </span>
                      <Link
                        href={`/listings/${off.listing}`}
                        className="text-folio-clearanceInk font-bold uppercase hover:underline"
                      >
                        Open
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2 & 3. SearchFilters + Blind Listings */}
      <div className="bg-folio-bone pb-14 md:pb-20">
        <SearchFilters
          filters={filters}
          onFilterChange={setFilters}
          onReset={handleResetFilters}
          totalCount={filteredListings.length}
          isAuthenticated={isAuthenticated}
        />

        <section id="listings-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-5 border-b border-folio-rule">
            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
                CURRENT BLIND <span className="text-folio-clearance">RESALE LISTINGS</span>
              </h2>
              <p className="mt-2 text-sm sm:text-base text-folio-inkSoft max-w-[64ch]">
                Blind teasers maintain brand and staff confidentiality until a digital NDA is completed.
              </p>
            </div>

            {!isAuthenticated && (
              <div className="flex items-center shrink-0">
                <Link
                  href="/login"
                  className="w-full md:w-auto justify-center inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 rounded-sm bg-atrium-twilight hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
                >
                  <Lock className="w-3.5 h-3.5 text-folio-clearanceInk shrink-0" />
                  <span>Login to Unlock Financials</span>
                </Link>
              </div>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-folio-sheet rounded-md border border-folio-rule overflow-hidden animate-pulse"
                >
                  <div className="h-44 bg-folio-stone" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-folio-stone rounded-sm w-3/4" />
                    <div className="h-4 bg-folio-stone rounded-sm w-1/2" />
                    <div className="h-12 bg-folio-bone rounded-sm" />
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="py-12 sm:py-16 text-center bg-folio-sheet rounded-md border border-rose-300 p-6 sm:p-8">
              <Building className="w-10 h-10 text-rose-500 mx-auto mb-3" />
              <h3 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                Database Connection Unavailable
              </h3>
              <p className="mt-2 text-sm text-folio-inkSoft max-w-md mx-auto">
                {fetchError}
              </p>
            </div>
          ) : filteredListings.length > 0 ? (
            <div className="space-y-4">
              {filteredListings.map((listing, idx) => (
                <ScrollReveal key={listing._id} direction="up" delayMs={Math.min(idx, 3) * 55}>
                  <ListingTeaserCard listing={listing} />
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="py-14 sm:py-20 text-center bg-folio-sheet rounded-md border border-folio-rule p-6 sm:p-8">
              <Building className="w-10 h-10 text-folio-inkMuted mx-auto mb-3" />
              <h3 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                No matching franchise resales found
              </h3>
              <p className="mt-2 text-sm text-folio-inkSoft max-w-md mx-auto">
                Try adjusting your category or state filters, or search for different criteria.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-6 min-h-[42px] px-6 py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </section>
      </div>

      {/* 4. Confidentiality Protocol Ledger over Architectural Tower Photography */}
      <section className="relative bg-folio-vault text-white py-14 md:py-20 border-y border-folio-goldBorder/35 overflow-hidden">
        <img
          src="/assets/images/hero-corporate-towers.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#07112A]/85 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <ScrollReveal direction="up" className="lg:col-span-5 lg:sticky lg:top-24">
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-[42px] uppercase tracking-[-0.02em] leading-[1.08] text-white">
                HOW RESALEHUB GUARDS{' '}
                <span className="text-folio-goldInk">CONFIDENTIALITY</span>
              </h2>
              <div className="w-12 h-[2px] bg-folio-clearanceInk mt-4" />
              <p className="mt-4 text-sm sm:text-base text-folio-vaultMuted max-w-[48ch] leading-relaxed">
                We eliminate the catastrophic risks of leaked listings. Your employees, customers, and competitors never learn you are selling until closing.
              </p>
            </ScrollReveal>

            <ScrollReveal direction="up" delayMs={80} className="lg:col-span-7 bg-folio-vaultSurface/85 backdrop-blur-sm rounded-md border border-folio-vaultRule divide-y divide-folio-vaultRule px-6 sm:px-8 shadow-lg">
              <div className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start">
                <div className="sm:col-span-2 font-mono text-xl font-bold text-folio-goldInk tabular-nums">
                  01
                </div>
                <div className="sm:col-span-10">
                  <h3 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight">
                    Blind Teaser Screening
                  </h3>
                  <p className="mt-2 text-sm text-folio-vaultMuted leading-relaxed max-w-[60ch]">
                    Listings are stripped of brand marks, store numbers, and exact street coordinates. Public guests see only regional submarkets and financial ranges.
                  </p>
                  <div className="mt-3.5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-folio-clearanceInk">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Zero unsolicited staff inquiries</span>
                  </div>
                </div>
              </div>

              <div className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start">
                <div className="sm:col-span-2 font-mono text-xl font-bold text-folio-goldInk tabular-nums">
                  02
                </div>
                <div className="sm:col-span-10">
                  <h3 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight">
                    Digital NDA Execution
                  </h3>
                  <p className="mt-2 text-sm text-folio-vaultMuted leading-relaxed max-w-[60ch]">
                    Prospective buyers must register verified corporate identities, declare liquid capital, and execute a legally binding digital Non-Disclosure Agreement.
                  </p>
                  <div className="mt-3.5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-folio-clearanceInk">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Time-stamped audit logs &amp; IP binding</span>
                  </div>
                </div>
              </div>

              <div className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start">
                <div className="sm:col-span-2 font-mono text-xl font-bold text-folio-goldInk tabular-nums">
                  03
                </div>
                <div className="sm:col-span-10">
                  <h3 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight">
                    Virtual Data Room &amp; Approvals
                  </h3>
                  <p className="mt-2 text-sm text-folio-vaultMuted leading-relaxed max-w-[60ch]">
                    Access audited 3-year P&amp;Ls, lease contracts, and franchisor approval checklists. Franchisor representatives review buyer qualification directly.
                  </p>
                  <div className="mt-3.5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-folio-clearanceInk">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Smooth 6-stage franchisor signoff</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 5. Stakeholder Directory */}
      <section className="py-14 md:py-20 bg-folio-bone">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 md:mb-10 pb-4 border-b border-folio-rule flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              BUILT FOR THE ENTIRE <span className="text-folio-clearance">M&amp;A ECOSYSTEM</span>
            </h2>
          </div>

          <ScrollReveal direction="up">
          <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-folio-rule overflow-hidden">
            {/* Buyers */}
            <div className="group flex flex-col justify-between">
              <div>
                <div className="relative h-36 overflow-hidden border-b border-folio-rule">
                  <img
                    src="/assets/images/hero-buyers-qsr.jpg"
                    alt="Operating QSR franchise dining room"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-[#08142C]/25" />
                </div>
                <div className="p-6 sm:p-8">
                  <div className="flex items-center gap-2.5 text-folio-ink">
                    <Users className="w-5 h-5 text-folio-sapphire shrink-0" />
                    <h3 className="font-display font-extrabold text-xl uppercase tracking-tight">
                      For Buyers
                    </h3>
                  </div>
                  <p className="mt-3 text-sm text-folio-inkSoft leading-relaxed">
                    Skip ground-up delays. Acquire verified, profitable franchise operations with existing cash flow, trained staff, and approved territories.
                  </p>
                  <ul className="mt-5 pt-5 border-t border-folio-ruleMuted space-y-2.5 text-sm text-folio-inkSoft">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Audited 3-year financial statements</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>SBA 7(a) financing pre-approval packages</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Direct franchisor transfer guidance</span>
                    </li>
                  </ul>
                  <Link
                    href="/buyers"
                    className="mt-8 inline-flex items-center justify-between w-full min-h-[44px] py-3 px-4 rounded-sm border border-folio-vaultRule/40 bg-folio-bone hover:bg-folio-vault hover:text-white text-folio-ink font-bold text-xs uppercase tracking-wider transition-colors"
                  >
                    <span>Explore Buyer Services</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Sellers (Featured Sovereign Gold & Emerald Card) */}
            <div className="group flex flex-col justify-between bg-folio-sealSoft/45">
              <div>
                <div className="relative h-36 overflow-hidden border-b border-folio-rule">
                  <img
                    src="/assets/images/hero-sellers-analytics.jpg"
                    alt="Franchise valuation and exit preparation"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-[#08142C]/25" />
                </div>
                <div className="p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 text-folio-ink">
                      <Building className="w-5 h-5 text-folio-seal shrink-0" />
                      <h3 className="font-display font-extrabold text-xl uppercase tracking-tight">
                        For Sellers
                      </h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-sm bg-folio-vault text-folio-goldInk border border-folio-goldBorder/40 font-bold text-xs uppercase tracking-wider">
                      High Demand
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-folio-inkSoft leading-relaxed">
                    Exit your franchise at maximum institutional multiple without alerting your staff, vendors, or competitors.
                  </p>
                  <ul className="mt-5 pt-5 border-t border-folio-goldBorder/20 space-y-2.5 text-sm text-folio-inkSoft">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Multi-step confidential Listing Studio</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Strict 100% blind teaser privacy</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Average 60-90 day closing timeline</span>
                    </li>
                  </ul>
                  <Link
                    href="/sellers"
                    className="mt-8 inline-flex items-center justify-between w-full min-h-[44px] py-3 px-4 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
                  >
                    <span>Seller Solutions &amp; Studio</span>
                    <ArrowRight className="w-4 h-4 text-folio-goldInk" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Franchisors */}
            <div className="group flex flex-col justify-between">
              <div>
                <div className="relative h-36 overflow-hidden border-b border-folio-rule">
                  <img
                    src="/assets/images/hero-franchisors-enterprise.jpg"
                    alt="Corporate franchisor governance headquarters"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-[#08142C]/25" />
                </div>
                <div className="p-6 sm:p-8">
                  <div className="flex items-center gap-2.5 text-folio-ink">
                    <ShieldCheck className="w-5 h-5 text-folio-clearance shrink-0" />
                    <h3 className="font-display font-extrabold text-xl uppercase tracking-tight">
                      For Franchisors
                    </h3>
                  </div>
                  <p className="mt-3 text-sm text-folio-inkSoft leading-relaxed">
                    Maintain brand integrity during ownership transfers. Audit buyer backgrounds and manage multi-stage corporate transfer approvals in one portal.
                  </p>
                  <ul className="mt-5 pt-5 border-t border-folio-ruleMuted space-y-2.5 text-sm text-folio-inkSoft">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Enforce brand liquidity &amp; net worth floors</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Automated candidate discovery interviews</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Prevent unauthorized store closures</span>
                    </li>
                  </ul>
                  <Link
                    href="/franchisors"
                    className="mt-8 inline-flex items-center justify-between w-full min-h-[44px] py-3 px-4 rounded-sm border border-folio-vaultRule/40 bg-folio-bone hover:bg-folio-vault hover:text-white text-folio-ink font-bold text-xs uppercase tracking-wider transition-colors"
                  >
                    <span>Franchisor Enterprise Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 6. Closing Boardroom CTA */}
      <section className="relative bg-folio-vault py-14 md:py-20 border-t border-folio-goldBorder/35 text-white overflow-hidden">
        <img
          src="/assets/images/hero-boardroom-default.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#07112A]/85 pointer-events-none" />
        <ScrollReveal direction="up" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[-0.02em] text-white">
              READY TO ACQUIRE OR EXIT A{' '}
              <span className="text-folio-goldInk">FRANCHISE?</span>
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-folio-vaultMuted max-w-[58ch]">
              Join over 1,200 verified buyers and franchise owners conducting confidential transactions.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              href={
                isAuthenticated && user
                  ? getWorkspaceHomeForRole(user.role)
                  : '/signup'
              }
              className="inline-flex items-center justify-center min-h-[46px] px-6 py-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] transition-all shadow-md"
            >
              {isAuthenticated && user
                ? `Open ${getWorkspaceLabelForRole(user.role)}`
                : 'Create Confidential Account'}
            </Link>
            <a
              href="#footer-contact"
              className="inline-flex items-center justify-center min-h-[46px] px-6 py-3 rounded-sm bg-folio-vaultSurface/80 hover:bg-folio-vault text-white border border-folio-vaultRule hover:border-folio-goldInk backdrop-blur-sm font-bold text-xs uppercase tracking-[0.09em] transition-colors"
            >
              Speak with Senior Advisor
            </a>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
