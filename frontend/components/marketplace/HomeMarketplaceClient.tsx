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
  Handshake,
  Layers,
  MapPin,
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

const HOMEPAGE_FAQS = [
  {
    q: 'How does ResaleHub protect confidentiality before revealing the store brand or street address?',
    a: 'Every public listing is scrubbed of franchise brand trademarks, store unit numbers, and exact physical addresses. Unauthenticated guests view only general metro regions, industry categories, and operational highlights until they create a verified account, declare liquidity thresholds, and execute a binding 1-click Digital Non-Disclosure Agreement (FORM NDA-2026-FRANCHISE).',
  },
  {
    q: 'Why acquire an operational franchise resale instead of opening a new ground-up unit?',
    a: 'Ground-up openings commonly consume 9 to 18 months in site selection, municipal permitting, buildouts, and local hiring before generating revenue. Operating resales deliver established day-one brand awareness, tenured staff, active commercial leases, and verifiable unit-level EBITDA/SDE.',
  },
  {
    q: 'What documents unlock inside the Virtual Data Room (VDR) after signing the NDA?',
    a: 'Signing the digital NDA unlocks exact brand identity and store street address, a 3-year recast P&L schedule showing Net Seller Discretionary Earnings (SDE), an interactive GeoJSON protected territory polygon map, commercial lease rent/expiration summaries, and downloadable FDD Item 19 & tax return packages.',
  },
  {
    q: 'How does ResaleHub coordinate corporate franchisor transfer approval?',
    a: 'Unlike general classifieds that loop the franchisor in too late, ResaleHub routes qualified buyers directly into a structured franchisor transfer portal covering Initial Screening & Liquidity Verification, FDD Receipt Acknowledgement, Corporate Interviews, and Final Franchise Agreement Sign-off.',
  },
  {
    q: 'What capital benchmarks do corporate franchisors and SBA lenders typically require?',
    a: 'Franchisors commonly require unencumbered liquid capital between $100,000 and $350,000+ alongside audited net worth of $350,000 to $1,500,000 depending on unit price. National SBA 7(a) preferred lenders typically underwrite for a 1.25x+ Debt Service Coverage Ratio and 680+ personal credit scores with 10–15% buyer equity down.',
  },
  {
    q: 'How is an existing franchise valued in the Seller Listing Studio?',
    a: 'Existing operational units are typically priced as a multiple of Seller Discretionary Earnings (SDE) or adjusted EBITDA (commonly 3.2x to 3.8x depending on sector performance, lease remaining options, and Item 19 rankings). Our Valuation Calculator and 5-step Listing Studio help model fair market ranges confidentially.',
  },
  {
    q: 'How can M&A brokers and franchise consultants co-broke deals on ResaleHub?',
    a: 'Certified M&A advisors can register their buyers under 12-month client non-circumvention protection or refer sellers into our Listing Studio. Guaranteed 50/50 commission splits ($25,000 to $250,000+ depending on enterprise value) settle directly via escrow at closing.',
  },
  {
    q: 'How quickly can qualified buyers progress from NDA execution to a definitive LOI and closing?',
    a: 'Verified buyers with pre-uploaded Proof of Funds typically complete Virtual Data Room financial diligence and submit a structured Letter of Intent within 14 days, moving through franchisor corporate approval and lease assignment over an average 60 to 90 day closing cycle.',
  },
];

export function HomeMarketplaceClient({ initialListings = [] }: HomeMarketplaceClientProps) {
  const { user, isAuthenticated, token } = useAuth();
  const [listings, setListings] = useState<ListingTeaser[]>(initialListings);
  const [loading, setLoading] = useState(initialListings.length === 0);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [myOffers, setMyOffers] = useState<MyOfferSummary[]>([]);
  const [offersExpanded, setOffersExpanded] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
      {/* 1. Full-Viewport Architectural Hero + Inline Stakeholder Routing + 4-Col KPI Bar */}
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
                      className={`w-3.5 h-3.5 transition-transform motion-reduce:transition-none ${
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

      {/* 2. "What Is ResaleHub?" — Platform Overview + Confidentiality Showcase Split */}
      <section className="py-14 md:py-20 bg-folio-sheet border-b border-folio-rule">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left md:text-center max-w-3xl md:mx-auto mb-10 md:mb-12">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              WHAT IS <span className="text-folio-seal">RESALEHUB?</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-folio-inkSoft leading-relaxed">
              North America&apos;s institutional franchise resale infrastructure replacing fragmented brokers and public boards with strict 2-tier confidentiality.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-4">
                <p className="text-sm sm:text-base text-folio-inkSoft leading-relaxed">
                  Selling or acquiring an operating franchise requires more than a generic classifieds listing. Exposing store locations too early disrupts staff, alarms vendors, and slows down corporate brand sign-off.
                </p>
                <p className="text-sm sm:text-base text-folio-inkSoft leading-relaxed">
                  ResaleHub replaces unencrypted PDF emails and unqualified tire-kickers with a gated 2-tier ecosystem: unauthenticated visitors inspect blind regional teasers, while vetted buyers unlock audited P&amp;Ls, commercial leases, and GeoJSON boundaries inside an encrypted Virtual Data Room after executing a binding Digital NDA.
                </p>
                <p className="text-sm sm:text-base text-folio-inkSoft leading-relaxed">
                  By uniting Buyers, Exiting Sellers, Corporate Franchisors, and Co-Op M&amp;A Advisors inside one structured approval pipeline, transfers move cleanly from screening to escrow settlement.
                </p>

                <div className="pt-2">
                  <Link
                    href="/resources#nda-terms"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] transition-all shadow-sm"
                  >
                    <span>READ SECURITY &amp; NDA SPECIFICATION</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Confidentiality Architecture Visual Card */}
              <div className="lg:col-span-6 relative rounded-md bg-folio-vault text-white border border-folio-goldBorder/35 overflow-hidden shadow-xl">
                <img
                  src="/assets/images/hero-corporate-towers.jpg"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-[#07112A]/85 pointer-events-none" />
                <div className="relative z-10 p-6 sm:p-8 divide-y divide-folio-vaultRule">
                  <div className="pb-5 flex items-start gap-4">
                    <span className="font-mono text-lg font-bold text-folio-goldInk tabular-nums shrink-0">
                      01
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base uppercase tracking-tight text-white">
                        Blind Teaser Screening
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-folio-vaultMuted leading-relaxed">
                        Listings strip brand marks, unit numbers, and exact street addresses from public views to protect staff and goodwill.
                      </p>
                    </div>
                  </div>

                  <div className="py-5 flex items-start gap-4">
                    <span className="font-mono text-lg font-bold text-folio-goldInk tabular-nums shrink-0">
                      02
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base uppercase tracking-tight text-white">
                        Digital NDA Execution
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-folio-vaultMuted leading-relaxed">
                        Verified corporate buyers declare liquid capital and sign FORM NDA-2026-FRANCHISE with cryptographic IP binding.
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 flex items-start gap-4">
                    <span className="font-mono text-lg font-bold text-folio-goldInk tabular-nums shrink-0">
                      03
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base uppercase tracking-tight text-white">
                        Virtual Data Room &amp; Approvals
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-folio-vaultMuted leading-relaxed">
                        Unlock recast P&amp;Ls, lease assignments, GeoJSON maps, and sequential corporate franchisor sign-offs in one workspace.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. "Help for Every Side of a Franchise Resale" — 2x2 Stakeholder Matrix */}
      <section className="py-14 md:py-20 bg-folio-bone border-b border-folio-rule">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left md:text-center max-w-3xl md:mx-auto mb-10 md:mb-12">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              HELP FOR EVERY SIDE OF A <span className="text-folio-seal">FRANCHISE RESALE</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-folio-inkSoft leading-relaxed">
              Whether you are acquiring an operating store, exiting confidentially, governing corporate brand transfers, or co-brokering mandates across U.S. markets, ResaleHub has a purpose-built portal.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Franchise Sellers */}
              <div className="bg-folio-sheet rounded-md border border-folio-rule p-6 sm:p-8 shadow-sm hover:border-folio-seal/60 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-sm bg-folio-sealSoft text-folio-seal border border-folio-goldBorder/35 flex items-center justify-center shrink-0">
                      <Building className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-folio-ink uppercase tracking-tight">
                      <Link href="/sellers" className="hover:text-folio-seal transition-colors">
                        FRANCHISE SELLERS
                      </Link>
                    </h3>
                  </div>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Exit at institutional multiples without alerting employees, landlords, vendors, or local competitors before closing.
                  </p>
                  <ul className="mt-4 pt-4 border-t border-folio-ruleMuted space-y-2 text-sm text-folio-inkSoft">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Instant SDE multiple valuation calculator</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>5-step confidential Seller Listing Studio</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>4 non-negotiable blind teaser privacy shields</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Structured LOI review &amp; buyer liquidity verification</span>
                    </li>
                  </ul>
                </div>
                <Link
                  href="/sellers"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                >
                  <span>Explore Seller Services</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Franchise Buyers */}
              <div className="bg-folio-sheet rounded-md border border-folio-rule p-6 sm:p-8 shadow-sm hover:border-folio-clearance/60 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-sm bg-folio-clearanceSoft text-folio-clearance border border-folio-clearance/30 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-folio-ink uppercase tracking-tight">
                      <Link href="/buyers" className="hover:text-folio-clearance transition-colors">
                        FRANCHISE BUYERS
                      </Link>
                    </h3>
                  </div>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Bypass ground-up permitting delays and acquire cash-flowing units with tenured teams and established customer books.
                  </p>
                  <ul className="mt-4 pt-4 border-t border-folio-ruleMuted space-y-2 text-sm text-folio-inkSoft">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>SBA 7(a) debt service &amp; 1.25x+ DSCR simulator</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>1-click Digital NDA &amp; encrypted Virtual Data Rooms</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Recast 3-year P&amp;Ls &amp; lease assignment audits</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Interactive GeoJSON protected territory polygons</span>
                    </li>
                  </ul>
                </div>
                <Link
                  href="/buyers"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                >
                  <span>Explore Buyer Services</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Franchisors */}
              <div className="bg-folio-sheet rounded-md border border-folio-rule p-6 sm:p-8 shadow-sm hover:border-folio-sapphire/60 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-sm bg-folio-sapphireSoft text-folio-sapphire border border-folio-sapphire/25 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-folio-ink uppercase tracking-tight">
                      <Link href="/franchisors" className="hover:text-folio-sapphire transition-colors">
                        FRANCHISORS
                      </Link>
                    </h3>
                  </div>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Protect system-wide brand standards and unit royalty continuity by approving qualified multi-unit operators early.
                  </p>
                  <ul className="mt-4 pt-4 border-t border-folio-ruleMuted space-y-2 text-sm text-folio-inkSoft">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-sapphire shrink-0 mt-0.5" />
                      <span>Enforce brand liquidity, FICO, &amp; net worth floors</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-sapphire shrink-0 mt-0.5" />
                      <span>Audit buyer dossiers before discovery interviews</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-sapphire shrink-0 mt-0.5" />
                      <span>Sequential 6-stage corporate sign-off workflow</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-sapphire shrink-0 mt-0.5" />
                      <span>PIP remodel &amp; escrow transfer fee enforcement</span>
                    </li>
                  </ul>
                </div>
                <Link
                  href="/franchisors"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                >
                  <span>Franchisor Resale Services</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Franchise Consultants */}
              <div className="bg-folio-sheet rounded-md border border-folio-rule p-6 sm:p-8 shadow-sm hover:border-folio-seal/60 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-sm bg-folio-sealSoft text-folio-seal border border-folio-goldBorder/35 flex items-center justify-center shrink-0">
                      <Handshake className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-folio-ink uppercase tracking-tight">
                      <Link href="/consultants" className="hover:text-folio-seal transition-colors">
                        FRANCHISE CONSULTANTS
                      </Link>
                    </h3>
                  </div>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Co-broker qualified acquirers or refer confidential listings while locking legally protected 50/50 escrow commission splits.
                  </p>
                  <ul className="mt-4 pt-4 border-t border-folio-ruleMuted space-y-2 text-sm text-folio-inkSoft">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Guaranteed 50/50 escrow commission schedule</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>12-month protected buyer non-circumvention</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Bank-ready VDR dossiers built for SBA lending</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                      <span>Real-time Co-Op Portal for inbound leads &amp; referrals</span>
                    </li>
                  </ul>
                </div>
                <Link
                  href="/consultants"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                >
                  <span>Join Co-Op Network</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. "One Platform, Three Ways to Close Confidential Deals" — 3-Pillar Architecture */}
      <section className="py-14 md:py-20 bg-folio-sheet border-b border-folio-rule">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left md:text-center max-w-3xl md:mx-auto mb-10 md:mb-12">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              ONE PLATFORM, THREE WAYS TO{' '}
              <span className="text-folio-seal">CLOSE CONFIDENTIAL DEALS</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-folio-inkSoft leading-relaxed">
              Every resale opportunity connects seamlessly across blind discovery, encrypted financial underwriting, and corporate franchisor approval without exposing sensitive store data.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-folio-bone rounded-md border border-folio-rule p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-sm bg-folio-vault text-folio-goldInk border border-folio-vaultRule flex items-center justify-center mb-5">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-extrabold text-lg text-folio-ink uppercase tracking-tight mb-3">
                    The Blind Resale Marketplace
                  </h3>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Existing operational stores publish anonymized regional teasers highlighting verified revenue tier, tenure, staffing count, and investment merits while redacting brand marks and street coordinates from public search.
                  </p>
                </div>
                <a
                  href="#listings-grid"
                  className="mt-6 pt-4 border-t border-folio-rule inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                >
                  <span>Browse Blind Listings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="bg-folio-bone rounded-md border border-folio-rule p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-sm bg-folio-vault text-folio-clearanceInk border border-folio-vaultRule flex items-center justify-center mb-5">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-extrabold text-lg text-folio-ink uppercase tracking-tight mb-3">
                    2-Tier NDA Virtual Data Room
                  </h3>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Once buyers verify capital liquidity and sign FORM NDA-2026-FRANCHISE, exact asking prices, 3-year P&amp;Ls, Item 19 FDD comparables, commercial leases, and protected GeoJSON maps unlock inside an audited workspace.
                  </p>
                </div>
                <Link
                  href="/resources#nda-terms"
                  className="mt-6 pt-4 border-t border-folio-rule inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                >
                  <span>Inspect NDA v2.4 Spec</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="bg-folio-bone rounded-md border border-folio-rule p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-sm bg-folio-vault text-folio-goldInk border border-folio-vaultRule flex items-center justify-center mb-5">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-extrabold text-lg text-folio-ink uppercase tracking-tight mb-3">
                    Corporate &amp; Broker Pipeline
                  </h3>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Certified M&amp;A brokers earn protected 50/50 escrow commission splits ($25k–$250k+ per deal) while franchisors review buyer credentials across a 6-stage transfer sequence built for compliance.
                  </p>
                </div>
                <Link
                  href="/consultants#splits"
                  className="mt-6 pt-4 border-t border-folio-rule inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                >
                  <span>View Commission Split Schedule</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. "Personalized Tools for Buyers & Sellers" — 2-Col Photo-Header Service Cards */}
      <section className="py-14 md:py-20 bg-folio-bone border-b border-folio-rule">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left md:text-center max-w-3xl md:mx-auto mb-10 md:mb-12">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              PERSONALIZED TOOLS FOR <span className="text-folio-seal">BUYERS &amp; SELLERS</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-folio-inkSoft leading-relaxed">
              Interactive calculators, blind listing authoring, legal transfer documentation, and structured diligence workflows tailored to your transaction side.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              {/* Seller Services Photo Card */}
              <div className="bg-folio-sheet rounded-md border border-folio-rule overflow-hidden shadow-sm flex flex-col justify-between">
                <div>
                  <div className="relative h-48 overflow-hidden border-b border-folio-rule">
                    <img
                      src="/assets/images/hero-sellers-analytics.jpg"
                      alt="Franchise valuation and seller exit analytics"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-[#08142C]/25" />
                  </div>
                  <div className="p-6 sm:p-8">
                    <h3 className="font-display font-extrabold text-xl text-folio-ink uppercase tracking-tight mb-4">
                      SELLER SERVICES &amp; STUDIO
                    </h3>
                    <ul className="space-y-3 text-sm text-folio-inkSoft">
                      <li>
                        <Link href="/sellers#calculator" className="font-bold text-folio-seal hover:underline">
                          SDE Resale Valuation Estimator
                        </Link>{' '}
                        — Instantly benchmark expected exit prices across QSR, fitness, and service multiples
                      </li>
                      <li>
                        <Link href="/seller/create" className="font-bold text-folio-seal hover:underline">
                          5-Step Seller Listing Studio
                        </Link>{' '}
                        — Author blind teasers, financial recasts, and protected GeoJSON boundaries
                      </li>
                      <li>
                        <Link href="/sellers#privacy" className="font-bold text-folio-seal hover:underline">
                          4 Non-Negotiable Privacy Shields
                        </Link>{' '}
                        — Protect employee retention, vendor terms, and landlord notifications
                      </li>
                      <li>
                        <Link href="/sellers#timeline" className="font-bold text-folio-seal hover:underline">
                          60-Day Structured Exit Roadmap
                        </Link>{' '}
                        — Track progression from teaser launch to franchisor escrow disbursement
                      </li>
                      <li>
                        <Link href="/seller/offers" className="font-bold text-folio-seal hover:underline">
                          Purchase Offers (LOI) Console
                        </Link>{' '}
                        — Review NDA-cleared buyer down payments, SBA financing, and closing timelines
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="px-6 sm:px-8 py-4 border-t border-folio-ruleMuted bg-folio-bone/50">
                  <Link
                    href="/sellers"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                  >
                    <span>See all seller services</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Buyer Services Photo Card */}
              <div className="bg-folio-sheet rounded-md border border-folio-rule overflow-hidden shadow-sm flex flex-col justify-between">
                <div>
                  <div className="relative h-48 overflow-hidden border-b border-folio-rule">
                    <img
                      src="/assets/images/hero-buyers-qsr.jpg"
                      alt="Operating quick service franchise location"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-[#08142C]/25" />
                  </div>
                  <div className="p-6 sm:p-8">
                    <h3 className="font-display font-extrabold text-xl text-folio-ink uppercase tracking-tight mb-4">
                      BUYER SERVICES &amp; DILIGENCE
                    </h3>
                    <ul className="space-y-3 text-sm text-folio-inkSoft">
                      <li>
                        <Link href="/buyers#acquisition-calculator" className="font-bold text-folio-seal hover:underline">
                          Acquisition ROI &amp; DSCR Calculator
                        </Link>{' '}
                        — Model buyer equity down, SBA 7(a) debt service, and Year-1 Cash-on-Cash returns
                      </li>
                      <li>
                        <Link href="/buyers#qualification" className="font-bold text-folio-seal hover:underline">
                          Franchisor Buyer Pre-Qualification
                        </Link>{' '}
                        — Align proof of liquidity, audited net worth, and FICO standards up front
                      </li>
                      <li>
                        <Link href="/buyers#buyer-guide" className="font-bold text-folio-seal hover:underline">
                          4-Step Buyer Onboarding Guide
                        </Link>{' '}
                        — Progress cleanly from confidential screening to binding LOI submission
                      </li>
                      <li>
                        <a href="#listings-grid" className="font-bold text-folio-seal hover:underline">
                          Gated Virtual Data Rooms
                        </a>{' '}
                        — Execute 1-click Digital NDAs to unlock 3-year P&amp;Ls, lease terms, and FDD packages
                      </li>
                      <li>
                        <Link href="/resources#resources-guides" className="font-bold text-folio-seal hover:underline">
                          Downloadable Guides &amp; Multiples Reports
                        </Link>{' '}
                        — Access Asset vs. Stock Sale legal checklists and SBA underwriting briefs
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="px-6 sm:px-8 py-4 border-t border-folio-ruleMuted bg-folio-bone/50">
                  <Link
                    href="/buyers"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-seal hover:text-folio-clearance transition-colors"
                  >
                    <span>See all buyer services</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <p className="mt-8 max-w-4xl mx-auto text-center text-xs text-folio-inkMuted leading-relaxed">
            ResaleHub facilitates confidential blind teaser discovery, NDA-gated document rooms, and franchisor transfer workflow coordination. Franchisees and prospective buyers should conduct independent CPA, legal, and lender due diligence prior to closing.
          </p>
        </div>
      </section>

      {/* 6. "Corporate Resale Services for Franchisors" — Asymmetric Split */}
      <section className="py-14 md:py-20 bg-folio-sheet border-b border-folio-rule">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left md:text-center max-w-3xl md:mx-auto mb-10 md:mb-12">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              FRANCHISE RESALE SERVICES FOR <span className="text-folio-seal">FRANCHISORS</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-folio-inkSoft leading-relaxed">
              Keep royalties performing, enforce operator qualification standards, and centralize multi-stage corporate approvals in one system.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                <div className="bg-folio-bone rounded-md border border-folio-rule p-6 sm:p-7 space-y-2.5">
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-folio-seal">
                    Automated Buyer Qualification
                  </p>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-folio-ink tracking-tight">
                    &ldquo;We don&apos;t have time to screen unqualified prospects.&rdquo;
                  </h3>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Every prospective candidate must clear your brand&apos;s liquid capital, audited net worth, credit score, and background standards before ever reaching your franchise development team for discovery interviews.
                  </p>
                </div>

                <div className="bg-folio-bone rounded-md border border-folio-rule p-6 sm:p-7 space-y-2.5">
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-folio-clearance">
                    Structured 6-Stage Transfer Portal
                  </p>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-folio-ink tracking-tight">
                    &ldquo;We manage corporate transfer approvals internally.&rdquo;
                  </h3>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Track FDD receipt acknowledgement, score corporate discovery interviews, enforce mandatory remodel &amp; PIP escrow reserves, and collect $10,000–$20,000 transfer fees in one compliance audit trail.
                  </p>
                </div>

                <div>
                  <Link
                    href="/franchisors"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] transition-all shadow-sm"
                  >
                    <span>EXPLORE FRANCHISOR TRANSFER PORTAL</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] rounded-md overflow-hidden border border-folio-rule shadow-md bg-folio-vault">
                <img
                  src="/assets/images/hero-franchisors-enterprise.jpg"
                  alt="Corporate franchise headquarters governing unit transfers"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-[#08142C]/35 pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-folio-vault/90 border-t border-folio-vaultRule">
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-folio-goldInk">
                    Corporate Brand Protection
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Royalty continuity preservation and zero dark-store risk across single and multi-unit transfers.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 7. Embedded Live Confidential Resale Marketplace */}
      <div className="bg-folio-bone border-b border-folio-rule pb-14 md:pb-20">
        <SearchFilters
          filters={filters}
          onFilterChange={setFilters}
          onReset={handleResetFilters}
          totalCount={filteredListings.length}
          isAuthenticated={isAuthenticated}
        />

        <section id="listings-grid" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14">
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

      {/* 8. "Franchise Resale Questions, Answered" — Exclusive Single-Open FAQ Accordion */}
      <section id="homepage-faq" className="scroll-mt-20 py-14 md:py-20 bg-folio-sheet">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left md:text-center mb-8 md:mb-10 pb-4 border-b border-folio-rule">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              FRANCHISE RESALE <span className="text-folio-seal">QUESTIONS, ANSWERED</span>
            </h2>
          </div>

          <ScrollReveal direction="up">
            <div className="bg-atrium-card rounded-md border border-folio-rule divide-y divide-folio-rule overflow-hidden shadow-sm">
              {HOMEPAGE_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-folio-stone/70 transition-colors"
                    >
                      <span className="font-bold text-sm sm:text-base text-folio-ink">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-folio-clearance shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 sm:px-6 pb-5 pt-2 text-sm text-folio-inkSoft leading-relaxed bg-folio-bone">
                          {faq.a}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
