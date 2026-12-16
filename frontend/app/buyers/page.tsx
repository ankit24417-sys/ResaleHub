'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { PageHeader } from '@/components/common/PageHeader';
import { PageQuickNav } from '@/components/common/PageQuickNav';
import { useAuth } from '@/context/AuthContext';
import {
  ShieldCheck,
  CheckCircle2,
  FileText,
  UserCheck,
  Key,
  DollarSign,
  ArrowRight,
  ChevronDown,
  TrendingUp,
  MapPin,
  Lock,
  Layers,
  XCircle,
} from 'lucide-react';

export default function BuyersPage() {
  const { isAuthenticated } = useAuth();
  const [askingPrice, setAskingPrice] = useState(850000);
  const [annualSde, setAnnualSde] = useState(265000);
  const [downPct, setDownPct] = useState(0.15);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const downPayment = Math.round(askingPrice * downPct);
  const loanPrincipal = Math.max(askingPrice - downPayment, 0);
  const monthlyRate = 0.105 / 12;
  const termMonths = 120;
  const monthlyPayment =
    loanPrincipal > 0
      ? (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
        (Math.pow(1 + monthlyRate, termMonths) - 1)
      : 0;
  const annualDebtService = Math.round(monthlyPayment * 12);
  const netAfterDebt = annualSde - annualDebtService;
  const cashOnCash = downPayment > 0 ? (netAfterDebt / downPayment) * 100 : 0;
  const dscr = annualDebtService > 0 ? annualSde / annualDebtService : 0;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const steps = [
    {
      num: '01',
      title: 'Confidential Buyer Profile',
      desc: 'Create an encrypted investor profile specifying target franchise categories (QSR, Automotive, Fitness, Home Services), preferred regions, and unit count.',
      icon: UserCheck,
      tag: '2-Minute Setup',
    },
    {
      num: '02',
      title: 'Capital & Credit Readiness',
      desc: 'Declare verified liquid capital ($100k–$1M+) and net worth ranges so sellers and corporate franchisors fast-track your buyer approval.',
      icon: DollarSign,
      tag: 'Pre-Qualification',
    },
    {
      num: '03',
      title: 'One-Click Digital NDA',
      desc: 'Execute a listing-specific digital Non-Disclosure Agreement and download your cryptographically time-stamped PDF copy with zero brokerage delays.',
      icon: FileText,
      tag: 'Instant Unlock',
    },
    {
      num: '04',
      title: 'VDR Review & Binding LOI',
      desc: 'Inspect 3-year certified P&Ls, commercial leases, GeoJSON territory maps, and submit structured Purchase Offers (LOIs) straight to the seller.',
      icon: Key,
      tag: '60–90 Day Close',
    },
  ];

  const comparisonRows = [
    {
      metric: 'Time to Revenue',
      resale: 'Day-1 cash distributions upon escrow transfer',
      groundUp: '9–18 months of site search, permitting & buildout',
    },
    {
      metric: 'Financial Certainty',
      resale: '3-year store P&Ls, POS sales & Form 1120-S tax returns',
      groundUp: 'Brand-wide Item 19 averages with unproven local ramp',
    },
    {
      metric: 'Workforce & Operations',
      resale: 'Trained managers, certified staff & active vendor accounts',
      groundUp: 'Full recruiting, hiring & store opening burn period',
    },
    {
      metric: 'Financing & SBA Access',
      resale: 'Historical DSCR qualifies for 10–15% down SBA 7(a) loans',
      groundUp: 'Higher equity reserves & construction contingencies',
    },
    {
      metric: 'Protected Territory',
      resale: 'Established trade-area demand & verifiable GeoJSON map',
      groundUp: 'Untested foot traffic and competitive cannibalization risk',
    },
  ];

  const vdrDeliverables = [
    '3-Year Recast P&L Statements & SDE Add-Back Schedules',
    'Corporate Tax Returns & Trailing 12-Month POS Summaries',
    'Executed Commercial Lease, Base Rent & Renewal Options',
    'Interactive GeoJSON Protected Territory Boundary Map',
    'Turnkey Equipment, FF&E & Depreciation Asset Schedule',
    'Current FDD & Franchisor Transfer Requirement Checklist',
  ];

  const preQualCriteria = [
    {
      title: 'Minimum Liquid Capital',
      val: '$100,000 – $350,000+',
      detail:
        'Unencumbered cash, marketable securities, or HELOC capacity allocated for acquisition equity and working reserves.',
    },
    {
      title: 'Minimum Net Worth',
      val: '$350,000 – $1,500,000',
      detail:
        'Standard net worth floor set by national Tier-1 QSR, wellness, automotive, and multi-unit franchisors.',
    },
    {
      title: 'Credit Score Benchmark',
      val: '680+ FICO Score',
      detail:
        'Baseline personal credit strength required for landlord lease assignment and SBA 7(a) acquisition underwriting.',
    },
    {
      title: 'Operational Commitment',
      val: 'Owner-Operator or Area GM',
      detail:
        'Readiness to complete mandatory 2–6 week corporate brand training prior to formal franchise transfer.',
    },
  ];

  const faqs = [
    {
      q: 'Why acquire an operating franchise resale instead of opening a new unit?',
      a: 'Ground-up openings regularly consume 9–18 months in real estate permitting, contractor buildouts, and local hiring with zero store cash flow. Operating resales deliver established brand awareness, tenured staff, active commercial leases, and verifiable unit-level EBITDA from day one.',
    },
    {
      q: 'How does ResaleHub protect confidentiality before revealing the store address?',
      a: 'Public teasers strip exact brand names, store numbers, and street coordinates. Only registered buyers who verify acquisition capacity and sign the digital Non-Disclosure Agreement unlock the Virtual Data Room, identity, and exact GeoJSON territory.',
    },
    {
      q: 'Who covers franchisor transfer and corporate training fees?',
      a: 'National franchisors typically assess a $7,500 to $15,000 transfer fee plus certification training costs. Responsibility for these fees is explicitly structured inside your Letter of Intent (LOI)—commonly borne by the buyer or negotiated as a closing credit.',
    },
    {
      q: 'How quickly can I move from NDA execution to closing?',
      a: 'Qualified buyers with pre-arranged SBA 7(a) or liquid financing routinely review Virtual Data Room financials within 48 hours, submit a formal LOI in week two, and complete franchisor approval and escrow closing within 60 to 90 days.',
    },
  ];

  return (
    <div className="bg-folio-bone">
      {/* 1. Full-Viewport Clear Photo Hero */}
      <PageHeader
        fullHeight
        title="BUYER RESALE"
        highlightWord="SERVICES"
        subtitle="Bypass ground-up permitting delays. Acquire verified, cash-flowing franchise operations with trained staff, protected GeoJSON territories, and bank-ready Virtual Data Rooms."
        bgImageUrl="/assets/images/hero-buyers-qsr.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 sm:gap-4">
          <Link
            href="/#listings-grid"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.1em] shadow-md transition-colors"
          >
            BROWSE ACTIVE RESALES
          </Link>
          <Link
            href={isAuthenticated ? '#acquisition-calculator' : '/signup'}
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-folio-vault/80 hover:bg-folio-vault text-white border border-white/35 backdrop-blur-sm font-bold text-xs uppercase tracking-[0.1em] transition-colors"
          >
            {isAuthenticated ? 'MODEL ACQUISITION ROI' : 'VERIFY BUYER PROFILE'}
          </Link>
        </div>
      </PageHeader>

      <PageQuickNav
        ariaLabel="Buyer sections and tools"
        items={[
          { label: 'Active Blind Resales', href: '/#listings-grid', accent: true },
          { label: 'Acquisition ROI Calculator', href: '#acquisition-calculator' },
          { label: '4-Step Onboarding Guide', href: '#buyer-guide' },
          { label: 'Franchisor Pre-Qualification', href: '#qualification' },
          { label: 'Buying FAQ', href: '#faq' },
        ]}
      />

      {/* 2. Interactive Acquisition ROI Estimator */}
      <section
        id="acquisition-calculator"
        className="scroll-mt-20 bg-folio-bone py-14 md:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em] leading-tight">
                    MODEL YOUR <span className="text-folio-clearance">ACQUISITION ROI</span>
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-folio-inkSoft leading-relaxed max-w-[56ch]">
                    Simulate equity requirements, estimated SBA 7(a) debt service, and post-debt buyer cash flow before requesting Virtual Data Room access on a blind teaser.
                  </p>
                </div>

                <div className="bg-atrium-card rounded-md border border-folio-rule p-5 space-y-2.5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-folio-ink flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-folio-seal shrink-0" />
                    <span>1.25x+ DSCR Lender Benchmark</span>
                  </p>
                  <p className="text-sm text-folio-inkSoft leading-relaxed">
                    National SBA preferred lenders look for a Debt Service Coverage Ratio (Annual SDE / Annual Loan Payments) of 1.25x or higher to approve 10–15% down franchise transfers.
                  </p>
                </div>

                <div className="bg-atrium-card rounded-md border border-folio-rule grid grid-cols-2 divide-x divide-folio-rule shadow-sm">
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
                      NDA-to-LOI Speed
                    </p>
                    <p className="font-display font-extrabold text-2xl text-folio-ink mt-1 tabular-nums">
                      14 Days
                    </p>
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
                      Typical Equity Down
                    </p>
                    <p className="font-display font-extrabold text-2xl text-folio-clearance mt-1 tabular-nums">
                      10% – 15%
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-atrium-card rounded-md border border-folio-rule shadow-md overflow-hidden">
              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2 gap-3">
                    <label
                      htmlFor="buyer-asking-price"
                      className="text-xs font-bold uppercase tracking-wider text-folio-ink"
                    >
                      Target Resale Asking Price
                    </label>
                    <span className="font-mono font-bold text-sm text-folio-ink tabular-nums">
                      {formatCurrency(askingPrice)}
                    </span>
                  </div>
                  <input
                    id="buyer-asking-price"
                    type="range"
                    min="250000"
                    max="3500000"
                    step="50000"
                    value={askingPrice}
                    onChange={(e) => setAskingPrice(Number(e.target.value))}
                    className="w-full h-2 bg-folio-stone rounded-full appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2 gap-3">
                    <label
                      htmlFor="buyer-annual-sde"
                      className="text-xs font-bold uppercase tracking-wider text-folio-ink"
                    >
                      Verified Store Cash Flow (SDE / EBITDA)
                    </label>
                    <span className="font-mono font-bold text-sm text-folio-clearance tabular-nums">
                      {formatCurrency(annualSde)}
                    </span>
                  </div>
                  <input
                    id="buyer-annual-sde"
                    type="range"
                    min="75000"
                    max="950000"
                    step="10000"
                    value={annualSde}
                    onChange={(e) => setAnnualSde(Number(e.target.value))}
                    className="w-full h-2 bg-folio-stone rounded-full appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-folio-ink block mb-2">
                    Acquisition Financing Structure
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { label: '10% Down (SBA 7a)', val: 0.1 },
                      { label: '15% Down (Standard)', val: 0.15 },
                      { label: '25% Down (Multi-Unit)', val: 0.25 },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setDownPct(opt.val)}
                        className={`min-h-[42px] py-2.5 px-3 rounded-sm text-xs font-bold transition-colors border ${
                          downPct === opt.val
                            ? 'bg-atrium-twilight text-folio-clearanceInk border-folio-vault'
                            : 'bg-white text-folio-inkSoft border-folio-rule hover:bg-folio-stone'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dark Twilight Readout Sheet */}
              <div className="bg-atrium-twilight text-white p-6 sm:p-8 space-y-5 border-t border-folio-goldBorder/40">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 tabular-nums">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-folio-vaultMuted block">
                      Buyer Down Payment
                    </span>
                    <p className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                      {formatCurrency(downPayment)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-folio-vaultMuted block">
                      Net Cash After Debt
                    </span>
                    <p
                      className={`font-display font-extrabold text-xl sm:text-2xl mt-1 ${
                        netAfterDebt >= 0 ? 'text-folio-clearanceInk' : 'text-rose-300'
                      }`}
                    >
                      {formatCurrency(netAfterDebt)}
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-folio-vaultMuted block">
                      Year-1 Cash-on-Cash
                    </span>
                    <p className="font-display font-extrabold text-xl sm:text-2xl text-folio-goldInk mt-1">
                      {cashOnCash.toFixed(0)}%
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-folio-vaultRule flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                  <span className="text-folio-vaultMuted">
                    Illustrative 10-yr SBA benchmark (10.5% APR):{' '}
                    <strong className="text-white">{formatCurrency(annualDebtService)}/yr</strong>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm font-mono font-bold uppercase tracking-wider text-xs whitespace-nowrap ${
                      dscr >= 1.25
                        ? 'bg-folio-clearanceSoft text-folio-clearance'
                        : 'bg-folio-sealSoft text-folio-seal'
                    }`}
                  >
                    <span>DSCR {dscr.toFixed(2)}x</span>
                    <span aria-hidden="true">/</span>
                    <span>{dscr >= 1.25 ? 'SBA Ready' : 'Adjust Equity'}</span>
                  </span>
                </div>

                <div className="pt-1 flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/#listings-grid"
                    className="flex-1 min-h-[44px] py-3 px-4 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider text-center flex items-center justify-center transition-all"
                  >
                    Match With Active Resales
                  </Link>
                  <a
                    href="#qualification"
                    className="min-h-[44px] py-3 px-4 rounded-sm border border-folio-vaultRule bg-folio-vaultSurface/80 hover:border-folio-goldInk text-white font-bold text-xs uppercase tracking-wider text-center flex items-center justify-center transition-colors"
                  >
                    View Capital Thresholds
                  </a>
                </div>
              </div>
            </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Turnkey Resale vs Ground-Up Buildout */}
      <section className="bg-folio-vault text-white py-14 md:py-20 border-y border-folio-goldBorder/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 md:mb-10 pb-5 border-b border-folio-vaultRule flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[-0.02em]">
              WHY ACQUIRE A <span className="text-folio-goldInk">TURNKEY RESALE</span>
            </h2>
            <p className="text-sm sm:text-base text-folio-vaultMuted max-w-[56ch]">
              Compare proven store-level cash flow against the multi-quarter delays and ramp uncertainty of ground-up franchise construction.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="bg-folio-vaultSurface/80 rounded-md border border-folio-vaultRule overflow-hidden shadow-lg">
              <div className="hidden md:grid grid-cols-12 border-b border-folio-vaultRule bg-white/[0.04] px-6 py-4 text-xs font-bold uppercase tracking-wider">
                <div className="col-span-3 text-folio-vaultMuted">Evaluation Factor</div>
                <div className="col-span-5 text-folio-goldInk">ResaleHub Turnkey Acquisition</div>
                <div className="col-span-4 text-folio-vaultMuted">New Ground-Up Opening</div>
              </div>

              <div className="divide-y divide-folio-vaultRule">
                {comparisonRows.map((row) => (
                  <div
                    key={row.metric}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-5 sm:px-6 py-5 items-center text-sm hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="md:col-span-3 font-display font-bold uppercase tracking-tight text-white">
                      {row.metric}
                    </div>
                    <div className="md:col-span-5 flex items-start gap-2.5 text-white font-medium">
                      <CheckCircle2 className="w-4 h-4 text-folio-clearanceInk shrink-0 mt-0.5" />
                      <span>{row.resale}</span>
                    </div>
                    <div className="md:col-span-4 flex items-start gap-2.5 text-folio-vaultMuted">
                      <XCircle className="w-4 h-4 text-folio-vaultMuted shrink-0 mt-0.5" />
                      <span>{row.groundUp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Step-by-Step Buyer Onboarding Guide */}
      <section
        id="buyer-guide"
        className="scroll-mt-20 py-14 md:py-20 bg-folio-bone"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 md:mb-10 pb-5 border-b border-folio-rule flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              THE 4-STEP BUYER <span className="text-folio-clearance">ONBOARDING GUIDE</span>
            </h2>
            <p className="text-sm sm:text-base text-folio-inkSoft max-w-[54ch]">
              A disciplined path from blind teaser screening to verified Virtual Data Room access and closing.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="bg-atrium-card rounded-md border border-folio-rule shadow-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-folio-rule">
              {steps.map((st) => {
                const Icon = st.icon;
                return (
                  <div key={st.num} className="p-6 flex flex-col justify-between hover:bg-folio-bone transition-colors">
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <span className="font-mono text-2xl font-bold text-folio-seal tabular-nums">
                          {st.num}
                        </span>
                        <Icon className="w-5 h-5 text-folio-clearance" />
                      </div>
                      <h3 className="font-display font-bold text-base text-folio-ink uppercase tracking-tight mb-2">
                        {st.title}
                      </h3>
                      <p className="text-sm text-folio-inkSoft leading-relaxed">
                        {st.desc}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-folio-ruleMuted flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-clearance">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{st.tag}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. Pre-Qualification Criteria & Data Room Packet */}
      <section
        id="qualification"
        className="scroll-mt-20 py-14 md:py-20 bg-folio-sheet border-y border-folio-rule"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em] leading-tight">
                    FRANCHISOR BUYER <span className="text-folio-clearance">PRE-QUALIFICATION</span>
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-folio-inkSoft leading-relaxed">
                    Franchise transfers require direct corporate brand approval alongside seller agreement. Completing capital verification up front unlocks immediate Data Room access and priority seller review.
                  </p>
                </div>

                <div className="bg-folio-sealSoft/45 rounded-md border border-folio-goldBorder/35 p-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-folio-ink flex items-center gap-2">
                    <Layers className="w-4 h-4 text-folio-seal shrink-0" />
                    <span>Unlocked Inside Every Virtual Data Room</span>
                  </p>
                  <ul className="space-y-2">
                    {vdrDeliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-folio-inkSoft">
                        <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={isAuthenticated ? '/#listings-grid' : '/signup'}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
                >
                  <span>{isAuthenticated ? 'Open Active Deal Rooms' : 'Complete Buyer Verification'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="lg:col-span-7 bg-atrium-card rounded-md border border-folio-rule shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-folio-vault border-b border-folio-vaultRule flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                  <ShieldCheck className="w-4 h-4 text-folio-goldInk" />
                  <span>Corporate Transfer Benchmark</span>
                </div>
                <div className="divide-y divide-folio-rule">
                  {preQualCriteria.map((c) => (
                    <div key={c.title} className="p-6">
                      <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                        {c.title}
                      </span>
                      <p className="font-display font-extrabold text-xl text-folio-ink mt-1 tabular-nums">
                        {c.val}
                      </p>
                      <p className="mt-2 text-sm text-folio-inkSoft leading-relaxed">
                        {c.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 6. Interactive Buyer FAQ & Bottom CTA */}
      <section id="faq" className="scroll-mt-20 py-14 md:py-20 bg-folio-bone">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 pb-4 border-b border-folio-rule">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-folio-ink uppercase tracking-[-0.02em]">
              BUYING A FRANCHISE RESALE <span className="text-folio-clearance">FAQ</span>
            </h2>
          </div>

          <div className="bg-atrium-card rounded-md border border-folio-rule divide-y divide-folio-rule overflow-hidden shadow-sm">
            {faqs.map((faq, idx) => {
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

          {/* Closing Conversion Plate */}
          <ScrollReveal direction="up">
            <div className="mt-12 md:mt-16 relative rounded-md bg-folio-vault text-white p-6 sm:p-10 lg:p-12 overflow-hidden border border-folio-goldBorder/35 shadow-xl">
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
                    READY TO ACQUIRE A{' '}
                    <span className="text-folio-goldInk">CASH-FLOWING FRANCHISE?</span>
                  </h3>
                  <p className="mt-2.5 text-sm text-folio-vaultMuted leading-relaxed">
                    Explore active blind teasers across QSR, fitness, automotive, and home-service networks, or create your verified buyer profile in minutes.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-wider text-folio-goldInk">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      NDA-Protected Deal Rooms
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-folio-clearanceInk">
                      <MapPin className="w-3.5 h-3.5" />
                      GeoJSON Territories
                    </span>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                  <Link
                    href="/#listings-grid"
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] transition-all"
                  >
                    <span>VIEW ACTIVE BLIND RESALES</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={isAuthenticated ? '#acquisition-calculator' : '/signup'}
                    className="min-h-[46px] inline-flex items-center justify-center px-6 py-3 rounded-sm border border-folio-vaultRule bg-folio-vaultSurface/80 hover:border-folio-goldInk text-white font-bold text-xs uppercase tracking-[0.09em] transition-colors"
                  >
                    {isAuthenticated ? 'MODEL ACQUISITION ROI' : 'CREATE BUYER ACCOUNT'}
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
