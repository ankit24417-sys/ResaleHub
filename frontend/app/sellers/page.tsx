'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { PageHeader } from '@/components/common/PageHeader';
import { PageQuickNav } from '@/components/common/PageQuickNav';
import {
  ShieldAlert,
  Lock,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Building,
} from 'lucide-react';

export default function SellersPage() {
  const [revenue, setRevenue] = useState<number>(1200000);
  const [cashFlow, setCashFlow] = useState<number>(320000);
  const [industryMultiplier, setIndustryMultiplier] = useState<number>(3.2);

  const estimatedLow = Math.round(cashFlow * (industryMultiplier - 0.3));
  const estimatedHigh = Math.round(cashFlow * (industryMultiplier + 0.4));
  const averageVal = Math.round(cashFlow * industryMultiplier);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const timelineSteps = [
    {
      phase: 'Weeks 1 – 2',
      title: 'Valuation & Blind Studio Setup',
      desc: 'Our M&A advisors normalize your P&Ls, add back discretionary owner expenses, and build your confidential blind teaser inside the Seller Listing Studio.',
    },
    {
      phase: 'Weeks 3 – 5',
      title: 'Buyer Matching & NDA Clearance',
      desc: 'We market your blind teaser to our 1,200+ verified corporate and private equity buyers. Interested parties execute binding digital NDAs and verify liquidity.',
    },
    {
      phase: 'Weeks 6 – 8',
      title: 'Franchisor Transfer Submission',
      desc: 'Once an acceptable Letter of Intent (LOI) is executed, buyer applications are submitted to the franchisor corporate transfer desk for approval.',
    },
    {
      phase: 'Weeks 9 – 10',
      title: 'Closing & Escrow Disbursement',
      desc: 'Franchise agreement assignment, commercial lease transfer, and escrow disbursement of acquisition funds with zero store downtime.',
    },
  ];

  return (
    <div className="bg-folio-bone">
      {/* 1. Full-Viewport Clear Photo Hero */}
      <PageHeader
        fullHeight
        title="SELL YOUR FRANCHISE"
        highlightWord="CONFIDENTIALLY"
        subtitle="Exit at peak valuation without alerting your staff, suppliers, or competitors. We engineer airtight blind marketing packages and pre-screen every prospective buyer."
        bgImageUrl="/assets/images/hero-sellers-analytics.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 sm:gap-4">
          <Link
            href="/seller/create"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.1em] shadow-md transition-colors"
          >
            LAUNCH SELLER STUDIO
          </Link>
          <a
            href="#calculator"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-folio-vault/80 hover:bg-folio-vault text-white border border-white/35 backdrop-blur-sm font-bold text-xs uppercase tracking-[0.1em] transition-colors"
          >
            FREE VALUATION CALCULATOR
          </a>
        </div>
      </PageHeader>

      <PageQuickNav
        ariaLabel="Seller sections and portals"
        items={[
          { label: 'SDE Valuation Calculator', href: '#calculator' },
          { label: '4 Privacy Shields', href: '#privacy' },
          { label: '60-Day Exit Roadmap', href: '#timeline' },
          { label: 'Seller Listing Studio', href: '/seller/create', accent: true },
          { label: 'Purchase Offers (LOIs)', href: '/seller/offers', accent: true },
        ]}
      />

      {/* 2. Interactive Valuation Calculator */}
      <section
        id="calculator"
        className="scroll-mt-20 bg-folio-bone py-14 md:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em] leading-tight">
                    ESTIMATE YOUR <span className="text-folio-clearance">RESALE VALUE</span>
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-folio-inkSoft leading-relaxed">
                    Franchise resales trade on a multiple of Seller&apos;s Discretionary Earnings (SDE) or adjusted EBITDA. Calculate your expected exit valuation instantly using current market transaction benchmarks.
                  </p>
                </div>

                <div className="bg-atrium-card rounded-md border border-folio-rule p-5 space-y-2.5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-folio-ink flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-folio-seal shrink-0" />
                    <span>Discretionary Owner Add-Backs</span>
                  </p>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    Remember to add back owner salary, personal vehicle allowances, health benefits, and one-time non-recurring expenses to your net net income to determine true SDE cash flow.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 bg-atrium-card rounded-md border border-folio-rule shadow-md overflow-hidden">
              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2 gap-3">
                    <label
                      htmlFor="seller-gross-revenue"
                      className="text-xs font-bold uppercase tracking-wider text-folio-ink"
                    >
                      Annual Gross Revenue
                    </label>
                    <span className="font-mono font-bold text-sm text-folio-ink tabular-nums">
                      {formatCurrency(revenue)}
                    </span>
                  </div>
                  <input
                    id="seller-gross-revenue"
                    type="range"
                    min="300000"
                    max="5000000"
                    step="50000"
                    value={revenue}
                    onChange={(e) => setRevenue(Number(e.target.value))}
                    className="w-full h-2 bg-folio-stone rounded-full appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2 gap-3">
                    <label
                      htmlFor="seller-sde"
                      className="text-xs font-bold uppercase tracking-wider text-folio-ink"
                    >
                      Seller Discretionary Earnings (SDE / Cash Flow)
                    </label>
                    <span className="font-mono font-bold text-sm text-folio-clearance tabular-nums">
                      {formatCurrency(cashFlow)}
                    </span>
                  </div>
                  <input
                    id="seller-sde"
                    type="range"
                    min="50000"
                    max="1500000"
                    step="10000"
                    value={cashFlow}
                    onChange={(e) => setCashFlow(Number(e.target.value))}
                    className="w-full h-2 bg-folio-stone rounded-full appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-folio-ink block mb-2">
                    Industry Multiple Benchmark
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { label: 'QSR / Food', val: 3.5 },
                      { label: 'Fitness & Auto', val: 3.2 },
                      { label: 'Services / Health', val: 3.8 },
                    ].map((m) => (
                      <button
                        key={m.label}
                        type="button"
                        onClick={() => setIndustryMultiplier(m.val)}
                        className={`min-h-[42px] py-2.5 px-3 rounded-sm text-xs font-bold transition-colors border ${
                          industryMultiplier === m.val
                            ? 'bg-atrium-twilight text-folio-goldInk border-folio-goldBorder/60'
                            : 'bg-white text-folio-inkSoft border-folio-rule hover:bg-folio-stone'
                        }`}
                      >
                        {m.label} ({m.val}x)
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-atrium-twilight text-white p-6 sm:p-8 border-t border-folio-goldBorder/40">
                <span className="text-xs font-bold uppercase tracking-wider text-folio-vaultMuted block">
                  Estimated Resale Market Valuation
                </span>
                <p className="font-display font-extrabold text-3xl sm:text-4xl text-folio-goldInk mt-1 tabular-nums">
                  {formatCurrency(averageVal)}
                </p>
                <p className="text-xs font-bold text-folio-clearanceInk mt-1 tabular-nums">
                  Expected Asking Range: {formatCurrency(estimatedLow)} – {formatCurrency(estimatedHigh)}
                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/seller/create"
                    className="flex-1 min-h-[44px] py-3 px-4 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider text-center flex items-center justify-center transition-all"
                  >
                    Build Blind Listing in Studio
                  </Link>
                  <a
                    href="#footer-contact"
                    className="min-h-[44px] py-3 px-4 rounded-sm border border-folio-vaultRule bg-folio-vaultSurface/80 hover:border-folio-goldInk text-white font-bold text-xs uppercase tracking-wider text-center flex items-center justify-center transition-colors"
                  >
                    Request Certified CPA Opinion
                  </a>
                </div>
              </div>
            </div>
          </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Blind Listing Privacy Shields */}
      <section
        id="privacy"
        className="scroll-mt-20 bg-folio-vault text-white py-14 md:py-20 border-y border-folio-goldBorder/35"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 md:mb-10 pb-5 border-b border-folio-vaultRule flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[-0.02em]">
              4 NON-NEGOTIABLE <span className="text-folio-goldInk">PRIVACY SHIELDS</span>
            </h2>
            <p className="text-sm sm:text-base text-folio-vaultMuted max-w-[54ch]">
              We understand what is at stake. An unshielded listing leads to employee walkouts, landlord hold-ups, and franchisor friction.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="bg-folio-vaultSurface/80 rounded-md border border-folio-vaultRule grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-folio-vaultRule overflow-hidden shadow-lg">
              <div className="p-6 hover:bg-white/[0.03] transition-colors">
                <Lock className="w-5 h-5 text-folio-goldInk mb-4" />
                <h3 className="font-display font-bold text-base text-white uppercase tracking-tight mb-2">
                  Blind Geographical Teasers
                </h3>
                <p className="text-sm text-folio-vaultMuted leading-relaxed">
                  Listings are cataloged only by broader metro regions (e.g., &quot;North Denver Metro, CO&quot;) with zero address or unit numbers visible publicly.
                </p>
              </div>

              <div className="p-6 hover:bg-white/[0.03] transition-colors">
                <ShieldAlert className="w-5 h-5 text-folio-clearanceInk mb-4" />
                <h3 className="font-display font-bold text-base text-white uppercase tracking-tight mb-2">
                  Mandatory Legal NDAs
                </h3>
                <p className="text-sm text-folio-vaultMuted leading-relaxed">
                  Every prospective buyer must sign a binding NDA with severe liquidated damages before viewing store brand identity or financials.
                </p>
              </div>

              <div className="p-6 hover:bg-white/[0.03] transition-colors">
                <FileSpreadsheet className="w-5 h-5 text-folio-goldInk mb-4" />
                <h3 className="font-display font-bold text-base text-white uppercase tracking-tight mb-2">
                  Redacted Due Diligence
                </h3>
                <p className="text-sm text-folio-vaultMuted leading-relaxed">
                  Employee names and sensitive vendor account numbers are redacted in all P&amp;Ls and tax schedules until an executed LOI is delivered.
                </p>
              </div>

              <div className="p-6 hover:bg-white/[0.03] transition-colors">
                <Building className="w-5 h-5 text-folio-clearanceInk mb-4" />
                <h3 className="font-display font-bold text-base text-white uppercase tracking-tight mb-2">
                  Zero Landlord Notification
                </h3>
                <p className="text-sm text-folio-vaultMuted leading-relaxed">
                  Commercial landlords are only engaged at the lease assignment stage after full buyer approval and franchisor certification.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Seller Process Timeline */}
      <section
        id="timeline"
        className="scroll-mt-20 py-14 md:py-20 bg-folio-bone"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 md:space-y-16">
          <div>
            <div className="mb-8 pb-4 border-b border-folio-rule">
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
                THE 60-DAY SELLER <span className="text-folio-clearance">ROADMAP</span>
              </h2>
            </div>

            <ScrollReveal direction="up">
              <div className="bg-atrium-card rounded-md border border-folio-rule grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-folio-rule overflow-hidden shadow-sm">
                {timelineSteps.map((s, idx) => (
                  <div key={idx} className="p-6 flex flex-col justify-between hover:bg-folio-bone transition-colors">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-sm text-xs font-mono font-bold uppercase tracking-wider bg-folio-vault text-folio-goldInk border border-folio-goldBorder/35 mb-4">
                        {s.phase}
                      </span>
                      <h3 className="font-display font-bold text-base text-folio-ink uppercase tracking-tight mb-2">
                        {s.title}
                      </h3>
                      <p className="text-sm text-folio-inkSoft leading-relaxed">
                        {s.desc}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-folio-ruleMuted flex items-center gap-1.5 text-xs font-bold text-folio-clearance">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>On-schedule execution</span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal direction="up">
            <div className="relative rounded-md bg-folio-vault text-white p-6 sm:p-10 lg:p-12 overflow-hidden border border-folio-goldBorder/35 shadow-xl">
              <img
                src="/assets/images/hero-boardroom-default.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-[#07112A]/85 pointer-events-none" />
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="max-w-xl">
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-[-0.02em] text-white">
                    READY TO BUILD YOUR{' '}
                    <span className="text-folio-goldInk">BLIND LISTING?</span>
                  </h3>
                  <p className="mt-2.5 text-sm text-folio-vaultMuted leading-relaxed">
                    Our 5-step Seller Listing Studio guides you through financial recasting, territory polygon definition, and instant blind teaser generation.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                  <Link
                    href="/seller/create"
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] transition-all shadow-md"
                  >
                    <span>LAUNCH SELLER LISTING STUDIO</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/seller/offers"
                    className="min-h-[46px] inline-flex items-center justify-center px-6 py-3 rounded-sm border border-folio-vaultRule bg-folio-vaultSurface/80 hover:border-folio-goldInk text-white font-bold text-xs uppercase tracking-[0.09em] transition-colors"
                  >
                    REVIEW PURCHASE OFFERS (LOIS)
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
