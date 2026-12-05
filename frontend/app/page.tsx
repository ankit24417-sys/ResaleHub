'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { HeroBanner } from '@/components/marketplace/HeroBanner';
import { SearchFilters } from '@/components/marketplace/SearchFilters';
import { ListingTeaserCard, ListingTeaser } from '@/components/marketplace/ListingTeaserCard';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { RainbowButton } from '@/registry/magicui/rainbow-button';
import { AuroraText } from '@/registry/magicui/aurora-text';
import { useAuth } from '@/context/AuthContext';
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  FileCheck,
  Building,
  TrendingUp,
  Layers,
  CheckCircle2,
  Users,
} from 'lucide-react';

export default function HomePage() {
  const { isAuthenticated, token } = useAuth();
  const [listings, setListings] = useState<ListingTeaser[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    search: '',
    category: 'All Categories',
    brand: 'All Brands',
    state: 'All States',
    priceRange: 'All Prices',
  });

  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        setFetchError(null);
        const headers: HeadersInit = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const params = new URLSearchParams();
        if (filters.brand !== 'All Brands') {
          params.set('brand', filters.brand);
        }

        const qs = params.toString();
        const url = qs ? `/api/listings?${qs}` : '/api/listings';

        const res = await fetch(url, { headers });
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
  }, [token, isAuthenticated, filters.brand]);

  useEffect(() => {
    if (!isAuthenticated && filters.priceRange !== 'All Prices') {
      setFilters((prev) => ({ ...prev, priceRange: 'All Prices' }));
    }
  }, [isAuthenticated, filters.priceRange]);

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
    <div className="min-h-screen bg-slate-50">
      
      {/* 1. Hero Banner */}
      <HeroBanner />

      {/* 2. Floating Search Container */}
      <SearchFilters
        filters={filters}
        onFilterChange={setFilters}
        onReset={handleResetFilters}
        totalCount={filteredListings.length}
        isAuthenticated={isAuthenticated}
      />

      {/* 3. Listings Grid Section */}
      <section id="listings-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 md:pt-16 md:pb-24">
        
        {/* Section Heading */}
        <ScrollReveal direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-4 mb-6 md:mb-10 pb-3 md:pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 uppercase tracking-tight">
              CURRENT BLIND <AuroraText surface="light">RESALE LISTINGS</AuroraText>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 font-medium">
              Blind teasers maintain brand and staff confidentiality until a digital NDA is completed.
            </p>
          </div>

          {!isAuthenticated && (
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/login"
                className="w-full md:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 text-white font-extrabold text-xs uppercase tracking-wider hover:bg-emerald-600 transition-colors shadow-sm"
              >
                <Lock className="w-3 h-3 text-emerald-400" />
                Login to Unlock Financials
              </Link>
            </div>
          )}
          </div>
        </ScrollReveal>

        {/* Listings Grid Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-100 shadow-lg overflow-hidden animate-pulse"
              >
                <div className="h-48 bg-slate-200" />
                <div className="p-6 space-y-4">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                  <div className="h-12 bg-slate-100 rounded" />
                  <div className="h-16 bg-slate-200 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : fetchError ? (
          <div className="py-12 sm:py-16 text-center bg-white rounded-2xl border border-rose-200 shadow-sm p-6 sm:p-8">
            <Building className="w-12 h-12 text-rose-300 mx-auto mb-4" />
            <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight">
              Database Connection Unavailable
            </h3>
            <p className="mt-2 text-xs text-slate-500 max-w-md mx-auto">
              {fetchError}
            </p>
          </div>
        ) : filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
            {filteredListings.map((listing, idx) => (
              <ScrollReveal key={listing._id} delayMs={(idx % 3) * 90} className="h-full">
                <ListingTeaserCard listing={listing} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="py-14 sm:py-20 text-center bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
            <Building className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight">
              No matching franchise resales found
            </h3>
            <p className="mt-2 text-xs text-slate-500 max-w-md mx-auto">
              Try adjusting your category or state filters, or search for different criteria.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-6 px-6 py-2.5 rounded-full bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider"
            >
              Reset All Filters
            </button>
          </div>
        )}

      </section>

      {/* 4. The 3-Tier Confidentiality Protocol */}
      <section className="bg-[#070a13] py-10 md:py-24 text-white border-y border-blue-950/60 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-luminosity"
          style={{
            backgroundImage: "url('/assets/images/hero-corporate-towers.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-section-cobalt-gradient pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <ScrollReveal direction="up">
            <div className="text-center max-w-3xl mx-auto mb-7 md:mb-16">
              <h2 className="font-black text-2xl sm:text-4xl lg:text-5xl uppercase tracking-tight">
                HOW RESALEHUB GUARDS{' '}
                <AuroraText>CONFIDENTIALITY</AuroraText>
              </h2>
              <p className="mt-3 md:mt-4 text-xs sm:text-sm md:text-base text-blue-100/85 font-medium">
                We eliminate the catastrophic risks of leaked listings. Your employees, customers, and competitors never learn you are selling until closing.
              </p>
            </div>
          </ScrollReveal>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 no-scrollbar md:grid md:grid-cols-3 md:gap-6 lg:gap-8 md:mx-0 md:px-0 md:pb-0">
            
            {/* Step 1 */}
            <ScrollReveal delayMs={0} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
              <div className="h-full p-5 md:p-6 lg:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl relative">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-black text-base md:text-lg mb-4 md:mb-6 border border-emerald-500/20">
                  01
                </div>
                <h3 className="font-black text-base md:text-lg text-white uppercase tracking-tight mb-2">
                  Blind Teaser Screening
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-normal">
                  Listings are stripped of brand marks, store numbers, and exact street coordinates. Public guests see only regional submarkets and financial ranges.
                </p>
                <div className="mt-5 md:mt-6 flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Zero unsolicited staff inquiries</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Step 2 */}
            <ScrollReveal delayMs={90} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
              <div className="h-full p-5 md:p-6 lg:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl relative">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-black text-base md:text-lg mb-4 md:mb-6 border border-emerald-500/20">
                  02
                </div>
                <h3 className="font-black text-base md:text-lg text-white uppercase tracking-tight mb-2">
                  Digital NDA Execution
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-normal">
                  Prospective buyers must register verified corporate identities, declare liquid capital, and execute a legally binding digital Non-Disclosure Agreement.
                </p>
                <div className="mt-5 md:mt-6 flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Time-stamped audit logs & IP binding</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Step 3 */}
            <ScrollReveal delayMs={180} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
              <div className="h-full p-5 md:p-6 lg:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl relative">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-black text-base md:text-lg mb-4 md:mb-6 border border-emerald-500/20">
                  03
                </div>
                <h3 className="font-black text-base md:text-lg text-white uppercase tracking-tight mb-2">
                  Virtual Data Room & Approvals
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-normal">
                  Access audited 3-year P&Ls, lease contracts, and franchisor approval checklists. Franchisor representatives review buyer qualification directly.
                </p>
                <div className="mt-5 md:mt-6 flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Smooth 6-stage franchisor signoff</span>
                </div>
              </div>
            </ScrollReveal>

          </div>

        </div>
      </section>

      {/* 5. Stakeholder Matrix */}
      <section className="py-10 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up">
          <div className="text-center max-w-2xl mx-auto mb-6 md:mb-16">
            <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 uppercase tracking-tight">
              BUILT FOR THE ENTIRE <AuroraText surface="light">M&amp;A ECOSYSTEM</AuroraText>
            </h2>
          </div>
        </ScrollReveal>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pt-4 pb-2 -mx-4 px-4 no-scrollbar md:grid md:grid-cols-3 md:gap-6 lg:gap-8 md:mx-0 md:px-0 md:pt-0 md:pb-0">
          
          {/* Buyers Card */}
          <ScrollReveal delayMs={0} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
          <div className="h-full bg-white rounded-2xl p-5 md:p-6 lg:p-8 border border-slate-100 shadow-xl flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center mb-6">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-black text-xl text-slate-900 uppercase tracking-tight">
                For Buyers
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Skip ground-up delays. Acquire verified, profitable franchise operations with existing cash flow, trained staff, and approved territories.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Audited 3-year financial statements
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  SBA 7(a) financing pre-approval packages
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Direct franchisor transfer guidance
                </li>
              </ul>
            </div>
            <Link
              href="/buyers"
              className="mt-8 inline-flex items-center justify-between w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-emerald-500 hover:text-white text-slate-900 font-extrabold text-xs uppercase tracking-wider transition-colors"
            >
              <span>Explore Buyer Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          </ScrollReveal>

          {/* Sellers Card */}
          <ScrollReveal delayMs={90} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
          <div className="h-full bg-white rounded-2xl p-5 md:p-6 lg:p-8 border-2 border-emerald-500/20 shadow-2xl flex flex-col justify-between relative">
            <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-emerald-500 text-white font-black text-[10px] uppercase tracking-widest shadow-md">
              High Demand
            </span>
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center mb-6 shadow-md">
                <Building className="w-6 h-6" />
              </div>
              <h3 className="font-black text-xl text-slate-900 uppercase tracking-tight">
                For Sellers
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Exit your franchise at maximum institutional multiple without alerting your staff, vendors, or competitors.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Multi-step confidential Listing Studio
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Strict 100% blind teaser privacy
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Average 60-90 day closing timeline
                </li>
              </ul>
            </div>
            <Link
              href="/sellers"
              className="mt-8 inline-flex items-center justify-between w-full py-3 px-4 rounded-xl bg-slate-950 text-white hover:bg-emerald-600 font-extrabold text-xs uppercase tracking-wider transition-colors shadow-md"
            >
              <span>Seller Solutions & Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          </ScrollReveal>

          {/* Franchisors Card */}
          <ScrollReveal delayMs={180} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
          <div className="h-full bg-white rounded-2xl p-5 md:p-6 lg:p-8 border border-slate-100 shadow-xl flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-black text-xl text-slate-900 uppercase tracking-tight">
                For Franchisors
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Maintain brand integrity during ownership transfers. Audit buyer backgrounds and manage multi-stage corporate transfer approvals in one portal.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Enforce brand liquidity & net worth floors
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Automated candidate discovery interviews
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Prevent unauthorized store closures
                </li>
              </ul>
            </div>
            <Link
              href="/franchisors"
              className="mt-8 inline-flex items-center justify-between w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-emerald-500 hover:text-white text-slate-900 font-extrabold text-xs uppercase tracking-wider transition-colors"
            >
              <span>Franchisor Enterprise Portal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          </ScrollReveal>

        </div>
      </section>

      {/* 6. Bottom Institutional CTA Strip */}
      <section className="bg-[#070a13] py-10 md:py-16 text-center border-t border-blue-950/60 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-section-cobalt-gradient pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
          <ScrollReveal direction="up">
            <h2 className="font-black text-2xl sm:text-4xl uppercase tracking-tight">
              READY TO ACQUIRE OR EXIT A{' '}
              <AuroraText>FRANCHISE?</AuroraText>
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-blue-50/90 font-medium">
              Join over 1,200 verified buyers and franchise owners conducting confidential transactions.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <RainbowButton asChild size="lg" className="w-full sm:w-auto">
                <Link href="/signup">
                  Create Confidential Account
                </Link>
              </RainbowButton>
              <a
                href="#footer-contact"
                className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-center rounded-full bg-white/95 hover:bg-emerald-50 text-[#081028] border border-blue-100/90 font-extrabold text-xs uppercase tracking-widest shadow-lg shadow-blue-950/25 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-200"
              >
                Speak with Senior Advisor
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

    </div>
  );
}

