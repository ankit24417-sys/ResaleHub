'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { HeroBanner } from '@/components/marketplace/HeroBanner';
import { ListingTeaserCard, ListingTeaser } from '@/components/marketplace/ListingTeaserCard';
import { useAuth } from '@/context/AuthContext';
import { ArrowRight, PlusCircle, FileCheck, ChevronDown } from 'lucide-react';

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

const HOMEPAGE_FAQS = [
  {
    q: 'How does ResaleHub protect confidentiality before revealing the store brand or street address?',
    a: 'Every public listing is scrubbed of franchise brand trademarks, store unit numbers, and exact street coordinates. Unauthenticated guests view only general metro regions, industry categories, and operational highlights until they create a verified account, declare liquidity thresholds, and execute a binding 1-click Digital Non-Disclosure Agreement.',
  },
  {
    q: 'Why acquire an operational franchise resale instead of opening a new ground-up unit?',
    a: 'Resales deliver day-one cash flow, trained staff, an existing customer base and verifiable historical financials, removing build-out, permitting and ramp-up risk while making SBA financing easier to secure.',
  },
  {
    q: 'What documents unlock inside the Virtual Data Room after signing the NDA?',
    a: 'Asking price, 3-year recast P&Ls, tax returns, commercial lease terms, Item 19 FDD comparables, staffing rosters, equipment schedules and protected GeoJSON territory maps.',
  },
  {
    q: 'How does ResaleHub coordinate corporate franchisor transfer approval?',
    a: 'Franchisors receive vetted buyer dossiers through a 6-stage transfer portal covering liquidity floors, discovery day, training, FIP remodel commitments and transfer fee settlement at escrow.',
  },
  {
    q: 'How is an existing franchise valued in the Seller Listing Studio?',
    a: 'Valuations benchmark seller discretionary earnings against sector-specific multiples, adjusted for lease tenure, territory protection, remaining franchise term and required remodel obligations.',
  },
  {
    q: 'How quickly can qualified buyers progress from NDA execution to a definitive LOI and closing?',
    a: 'On average, buyers reach a definitive LOI and escrow in 64 days, with SBA-financed closings typically completing 45 to 90 days after LOI execution in 2026.',
  },
];

export function HomeMarketplaceClient({ initialListings = [] }: HomeMarketplaceClientProps) {
  const { user, isAuthenticated } = useAuth();
  const [listings, setListings] = useState<ListingTeaser[]>(initialListings);
  const [loading, setLoading] = useState(initialListings.length === 0);
  const [myOffers, setMyOffers] = useState<MyOfferSummary[]>([]);
  const [offersExpanded, setOffersExpanded] = useState(false);
  const skipInitialGuestFetchRef = useRef(initialListings.length > 0);

  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('All Categories');

  useEffect(() => {
    if (skipInitialGuestFetchRef.current && !isAuthenticated) {
      skipInitialGuestFetchRef.current = false;
      return;
    }
    skipInitialGuestFetchRef.current = false;

    const fetchListings = async () => {
      try {
        if (listings.length === 0) setLoading(true);

        const res = await fetch('/api/listings', {
          credentials: 'include',
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('Failed to load listings');
        const data = await res.json();
        setListings(Array.isArray(data.listings) ? data.listings : []);
      } catch (err) {
        console.error('Error fetching listings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setMyOffers([]);
      setOffersExpanded(false);
      return;
    }

    fetch('/api/offers/my', {
      credentials: 'include',
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.offers)) {
          setMyOffers(data.offers);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(listings.map((item) => item.category).filter(Boolean)));
    return unique;
  }, [listings]);

  const filteredListings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return listings.filter((item) => {
      if (sector !== 'All Categories' && item.category !== sector) {
        return false;
      }
      if (term) {
        const hay = `${item.publicTitle} ${item.category} ${item.region} ${item.teaserSummary} ${item._id}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [listings, search, sector]);

  return (
    <div className="bg-stone-50 text-slate-900">
      {/* 1. Hero + 3D VDR Card + Bottom 4-Col KPI Bar */}
      <HeroBanner />

      {/* Authenticated Session Workspace Bar */}
      {isAuthenticated && user && (
        <section
          aria-label="Authenticated Workspace Bar"
          className="bg-slate-900 text-white border-b border-white/10"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 py-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono uppercase tracking-wider text-amber-300">
                  {user.role} Workspace
                </span>
                <span className="font-medium text-slate-200">Signed in as {user.name}</span>
                {user.role === 'buyer' && typeof user.liquidCapital === 'number' && (
                  <span className="text-emerald-300 font-mono tabular-nums">
                    · {user.isVerified ? 'Verified Liquidity' : 'Declared Liquidity'}: ${user.liquidCapital.toLocaleString()}
                  </span>
                )}
                {!user.emailVerified && user.role !== 'admin' && (
                  <Link
                    href="/verify-email"
                    className="rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/30"
                  >
                    Verify Email Required
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {user.role === 'seller' && (
                  <>
                    <Link
                      href="/seller/offers"
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                    >
                      <span>Purchase Offers</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/seller/create"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white hover:border-amber-400/60 transition-colors"
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-amber-300" />
                      <span>Listing Studio</span>
                    </Link>
                  </>
                )}
                {user.role === 'franchisor' && (
                  <Link
                    href="/franchisor/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                  >
                    <span>Open Transfer Queue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                {user.role === 'consultant' && (
                  <Link
                    href="/consultant/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                  >
                    <span>Open Advisor Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                  >
                    <span>Open Admin Panel</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                {myOffers.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={offersExpanded}
                    onClick={() => setOffersExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors tabular-nums"
                  >
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>My Submitted LOIs ({myOffers.length})</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${offersExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                )}
              </div>
            </div>

            {offersExpanded && myOffers.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/10 divide-y divide-white/10 panel-reveal">
                {myOffers.map((off) => (
                  <div
                    key={off._id}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs tabular-nums"
                  >
                    <Link
                      href={`/listings/${off.listing}`}
                      className="font-medium text-white hover:text-amber-300 transition-colors truncate"
                    >
                      {off.listingTitle}
                    </Link>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold text-emerald-300">
                        ${Number(off.offerAmount || 0).toLocaleString()}
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono uppercase text-[11px] text-slate-200">
                        {off.status.replace('_', ' ')}
                      </span>
                      <Link
                        href={`/listings/${off.listing}`}
                        className="text-amber-300 font-semibold hover:underline"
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

      {/* 2. What is ResaleHub — Sticky Overview + 3 Scroll-Tracked Steps */}
      <section id="platform" className="bg-stone-50 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
              What is ResaleHub
            </p>
            <h2 className="font-heading rh-rise mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
              <span>One platform, three ways to </span>
              <span className="text-amber-600">close confidential deals</span>
            </h2>
            <p className="mt-6 text-slate-600 leading-relaxed">
              North America&apos;s institutional franchise resale infrastructure, replacing fragmented brokers and public boards with strict 2-tier confidentiality. Selling an operating franchise requires more than a generic classifieds listing: exposing store locations too early disrupts staff, alarms vendors, and slows down corporate brand sign-off.
            </p>
            <div className="relative mt-10 overflow-hidden rounded-3xl shadow-xl shadow-slate-900/15">
              <img
                src="/assets/images/hero-corporate-towers.jpg"
                alt="Corporate towers representing institutional franchise resale opportunities"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/20 bg-slate-950/70 p-4 text-white backdrop-blur-md">
                <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
                  Corporate brand protection
                </p>
                <p className="mt-1 text-sm text-slate-200">
                  Royalty continuity preservation and zero dark-store risk across single and multi-unit transfers.
                </p>
              </div>
            </div>
          </div>

          <div className="rh-steps lg:col-span-7 flex flex-col gap-6 lg:pt-4">
            <article className="rh-step rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-sm">
              <div className="flex items-center gap-4">
                <span className="font-mono text-sm text-amber-600">01</span>
                <span className="h-px flex-1 bg-slate-200" />
                <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
                  Blind teaser screening
                </span>
              </div>
              <h3 className="font-heading mt-6 text-2xl font-semibold">
                The Blind Resale Marketplace
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Existing operational stores publish anonymized regional teasers highlighting verified revenue tier, tenure, staffing count and investment metrics, while redacting brand marks and street coordinates from public search.
              </p>
              <a
                href="#listings"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-900"
              >
                <span>Browse blind listings</span>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </a>
            </article>

            <article className="rh-step rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-sm">
              <div className="flex items-center gap-4">
                <span className="font-mono text-sm text-amber-600">02</span>
                <span className="h-px flex-1 bg-slate-200" />
                <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
                  Digital NDA execution
                </span>
              </div>
              <h3 className="font-heading mt-6 text-2xl font-semibold">
                2-Tier NDA Virtual Data Room
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Once buyers verify capital liquidity and sign FDD-aligned NDAs, sellers release asking prices, 3-year P&amp;Ls, item 19 FDD comparables, commercial leases and protected GeoJSON maps inside a locked workspace.
              </p>
              <Link
                href="/buyers"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-900"
              >
                <span>Inspect NDA VDR specs</span>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </Link>
            </article>

            <article className="rh-step rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-sm">
              <div className="flex items-center gap-4">
                <span className="font-mono text-sm text-amber-600">03</span>
                <span className="h-px flex-1 bg-slate-200" />
                <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
                  Data room and approvals
                </span>
              </div>
              <h3 className="font-heading mt-6 text-2xl font-semibold">
                Corporate and Broker Pipeline
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Certified M&amp;A brokers earn protected 50/50 escrow commission splits on per-deal white-labeled buyer credentials, while corporate franchisors track a 6-stage transfer sequence built for compliance.
              </p>
              <Link
                href="/consultants#splits"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-900"
              >
                <span>View commission split schedule</span>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </Link>
            </article>

            <div className="rounded-3xl bg-slate-950 p-7 sm:p-10 text-white">
              <p className="text-slate-300 leading-relaxed">
                By uniting buyers, existing sellers, corporate franchisors and co-op M&amp;A advisors inside one structured approval pipeline, franchise resales move cleanly from screening to escrow settlement.
              </p>
              <Link
                href="/resources#nda-terms"
                className="rh-press mt-6 inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                <span>Read Security and NDA Specification</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Stakeholder Asymmetric Bento Grid */}
      <section id="audiences" className="bg-white py-14 lg:py-20 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Built for every side of the table
              </p>
              <h2 className="font-heading rh-rise mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
                <span>Help for every side of a </span>
                <span className="text-amber-600">franchise resale</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-slate-600 leading-relaxed">
              Whether you are acquiring an operating store, exiting confidentially, governing corporate brand transfers, or co-brokering mandates across U.S. markets, ResaleHub is a purpose-built portal.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {/* Franchise Sellers */}
            <article
              id="sellers"
              className="rh-rise md:col-span-2 lg:col-span-7 rounded-3xl bg-slate-950 p-8 sm:p-10 text-white shadow-xl shadow-slate-900/20 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />
                    </svg>
                  </span>
                  <h3 className="font-heading text-2xl font-semibold">Franchise Sellers</h3>
                </div>
                <p className="mt-5 max-w-xl text-slate-300">
                  Exit at institutional multiples without alerting employees, landlords, vendors, or local competitors before closing.
                </p>
                <ul className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm text-slate-200">
                  <li className="flex gap-3">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Instant SDE multiple valuation calculator</span>
                  </li>
                  <li className="flex gap-3">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                    <span>5-step confidential Seller Listing Studio</span>
                  </li>
                  <li className="flex gap-3">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                    <span>4 non-negotiable blind teaser privacy shields</span>
                  </li>
                  <li className="flex gap-3">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Structured LOI review and buyer liquidity verification</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 mb-6 text-center sm:text-left">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">Disclosure</p>
                    <p className="font-heading text-sm font-semibold text-white mt-0.5">NDA Gated</p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">Timeline</p>
                    <p className="font-heading text-sm font-semibold text-amber-300 mt-0.5">90-Day Exit</p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">Valuation</p>
                    <p className="font-heading text-sm font-semibold text-white mt-0.5">SDE Lens</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <Link
                    href="/sellers"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200"
                  >
                    <span>Explore seller services</span>
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M5 12h14m-6-6l6 6-6 6" />
                    </svg>
                  </Link>
                  <Link
                    href="/seller/create"
                    className="rh-press inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-amber-400/60 transition-colors"
                  >
                    <span>Launch Listing Studio</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* Franchise Buyers */}
            <article
              id="buyers"
              className="rh-rise lg:col-span-5 overflow-hidden rounded-3xl border border-slate-200 bg-stone-50"
            >
              <img
                src="/assets/images/hero-buyers-qsr.jpg"
                alt="Operating quick-service franchise location"
                className="h-48 w-full object-cover"
              />
              <div className="p-8">
                <h3 className="font-heading text-2xl font-semibold">Franchise Buyers</h3>
                <p className="mt-3 text-slate-600">
                  Bypass ground-up permitting delays and acquire cash-flowing units with seasoned teams and established customer books.
                </p>
                <ul className="mt-5 flex flex-col gap-2.5 text-sm text-slate-700">
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>SBA 7(a) debt service and 1.25x+ DSCR simulator</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>1-click digital NDA and encrypted Virtual Data Rooms</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>Recast 3-year P&amp;Ls and lease assignment audits</span>
                  </li>
                </ul>
                <Link
                  href="/buyers"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-900"
                >
                  <span>Explore buyer services</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </article>

            {/* Franchisors */}
            <article
              id="franchisors"
              className="rh-rise lg:col-span-5 relative overflow-hidden rounded-3xl text-white min-h-[26rem] flex flex-col justify-end"
            >
              <img
                src="/assets/images/hero-franchisors-enterprise.jpg"
                alt="Franchise headquarters overseeing unit transfers"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/10" />
              <div className="relative p-8">
                <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
                  Structured 6-stage transfer portal
                </p>
                <h3 className="font-heading mt-3 text-2xl font-semibold">Franchisors</h3>
                <p className="mt-3 text-slate-200">
                  Protect system-wide brand standards and unit royalty continuity by approving qualified multi-unit operators early.
                </p>
                <ul className="mt-5 flex flex-col gap-2 text-sm text-slate-200">
                  <li>Enforce brand liquidity, FICO and net worth floors</li>
                  <li>Audit buyer dossiers before discovery interviews</li>
                  <li>FIP remodel and escrow transfer fee enforcement</li>
                </ul>
                <Link
                  href="/franchisors"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200"
                >
                  <span>Explore franchise transfer portal</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </article>

            {/* Franchise Consultants */}
            <article
              id="consultants"
              className="rh-rise lg:col-span-7 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-stone-50 p-8 sm:p-10"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M16 11a4 4 0 10-8 0M4 20a8 8 0 0116 0M12 7a3 3 0 100-6 3 3 0 000 6z" />
                  </svg>
                </span>
                <h3 className="font-heading text-2xl font-semibold">Franchise Consultants</h3>
              </div>
              <p className="mt-5 max-w-xl text-slate-700">
                Co-broker qualified acquirers or refer confidential listings while locking legally protected 50/50 escrow commission splits.
              </p>
              <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="border-t border-amber-300 pt-4">
                  <dt className="font-heading text-3xl font-semibold">50/50</dt>
                  <dd className="mt-1 text-sm text-slate-600">
                    Guaranteed escrow commission schedule
                  </dd>
                </div>
                <div className="border-t border-amber-300 pt-4">
                  <dt className="font-heading text-3xl font-semibold">12 mo</dt>
                  <dd className="mt-1 text-sm text-slate-600">
                    Referral protection against circumvention
                  </dd>
                </div>
                <div className="border-t border-amber-300 pt-4">
                  <dt className="font-heading text-3xl font-semibold">Live</dt>
                  <dd className="mt-1 text-sm text-slate-600">
                    Co-Op portal for inbound leads and referrals
                  </dd>
                </div>
              </dl>
              <Link
                href="/consultants"
                className="rh-press mt-8 inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                <span>Join Co-Op Network</span>
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Live Opportunities / Blind Listings Grid */}
      <section id="listings" className="rh-listings bg-stone-50 py-14 lg:py-20">
        <div id="listings-grid" className="scroll-mt-24" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Live opportunities
              </p>
              <h2 className="font-heading rh-rise mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight">
                <span>Current blind </span>
                <span className="text-amber-600">resale listings</span>
              </h2>
              <p className="mt-4 max-w-xl text-slate-600">
                Blind teasers maintain brand and staff confidentiality until a digital NDA is completed.
              </p>
            </div>
            {!isAuthenticated && (
              <Link
                href="/login"
                className="rh-press inline-flex items-center justify-center gap-2 self-start lg:self-auto rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 018 0v4" />
                </svg>
                <span>Login to Unlock Financials</span>
              </Link>
            )}
          </div>

          {/* Search + Sector Bar */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-3 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
            <label className="md:col-span-7 flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-3">
              <svg className="h-4 w-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <span className="sr-only">Keyword search</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                placeholder="e.g. QSR, Gym, Denver..."
              />
            </label>
            <label className="md:col-span-5 flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-3">
              <span className="font-mono text-xs uppercase tracking-widest text-slate-400 shrink-0">
                Sector
              </span>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full bg-transparent text-sm outline-none cursor-pointer"
              >
                <option value="All Categories">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            <span className="font-semibold text-slate-900">{filteredListings.length}</span>{' '}
            verified blind listings
          </p>

          {loading ? (
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-96 rounded-3xl border border-slate-200 bg-white animate-pulse"
                />
              ))}
            </div>
          ) : filteredListings.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredListings.map((listing) => (
                <ListingTeaserCard key={listing._id} listing={listing} />
              ))}
              {filteredListings.length % 2 === 1 && (
                <article className="rounded-3xl bg-slate-950 p-7 sm:p-9 text-white flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                        Off-market sourcing
                      </span>
                      <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-slate-300">
                        Mandate Desk
                      </span>
                    </div>
                    <h3 className="font-heading mt-5 text-2xl sm:text-3xl font-semibold tracking-tight">
                      Looking for a specific market or unit brand?
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                      Many franchise transfers close quietly among vetted buyers before ever hitting public blind feeds. Register your acquisition criteria or confidentially onboard a unit for qualified review.
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <Link
                      href={isAuthenticated ? '/buyers' : '/signup'}
                      className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                    >
                      <span>{isAuthenticated ? 'Review Buyer Readiness' : 'Register Buyer Mandate'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/sellers"
                      className="rh-press inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:border-amber-400/60 transition-colors"
                    >
                      List Your Franchise
                    </Link>
                  </div>
                </article>
              )}
            </div>
          ) : (
            <p className="mt-8 rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
              No blind listings match these filters yet. Adjust your search or register a buyer alert.
            </p>
          )}
        </div>
      </section>

      {/* 5. FAQ Section */}
      <section
        id="resources"
        className="bg-white py-14 lg:py-20 border-t border-slate-200"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
              Resources
            </p>
            <h2 className="font-heading rh-rise mt-4 text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              <span>Franchise resale </span>
              <span className="text-amber-600">questions, answered</span>
            </h2>
            <p className="mt-5 text-slate-600">
              Confidentiality, valuation, SBA financing and franchisor approvals explained by our M&amp;A desk.
            </p>
            <a
              href="#contact"
              className="rh-press mt-8 inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold hover:border-slate-900 transition-colors"
            >
              <span>Talk to an advisor</span>
            </a>
          </div>

          <div className="lg:col-span-8 flex flex-col divide-y divide-slate-200 border-y border-slate-200">
            {HOMEPAGE_FAQS.map((faq, idx) => (
              <details
                key={faq.q}
                className="rh-faq group py-6"
                open={idx === 0}
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6">
                  <span className="font-heading text-lg font-medium text-slate-900">
                    {faq.q}
                  </span>
                  <svg
                    className="rh-faq-icon mt-1 h-5 w-5 shrink-0 text-amber-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </summary>
                <p className="mt-4 max-w-2xl text-slate-600 leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
