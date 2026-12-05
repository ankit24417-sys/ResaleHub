'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/common/PageHeader';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { RainbowButton } from '@/registry/magicui/rainbow-button';
import { AuroraText } from '@/registry/magicui/aurora-text';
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
  // Interactive Buyer Acquisition & SBA 7(a) Return Estimator
  const [askingPrice, setAskingPrice] = useState(850000);
  const [annualSde, setAnnualSde] = useState(265000);
  const [downPct, setDownPct] = useState(0.15);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const downPayment = Math.round(askingPrice * downPct);
  const loanPrincipal = Math.max(askingPrice - downPayment, 0);
  const monthlyRate = 0.105 / 12; // Illustrative 10.5% APR SBA 7(a) benchmark
  const termMonths = 120; // Standard 10-year business acquisition term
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
      detail: 'Unencumbered cash, marketable securities, or HELOC capacity allocated for acquisition equity and working reserves.',
    },
    {
      title: 'Minimum Net Worth',
      val: '$350,000 – $1,500,000',
      detail: 'Standard net worth floor set by national Tier-1 QSR, wellness, automotive, and multi-unit franchisors.',
    },
    {
      title: 'Credit Score Benchmark',
      val: '680+ FICO Score',
      detail: 'Baseline personal credit strength required for landlord lease assignment and SBA 7(a) acquisition underwriting.',
    },
    {
      title: 'Operational Commitment',
      val: 'Owner-Operator or Area GM',
      detail: 'Readiness to complete mandatory 2–6 week corporate brand training prior to formal franchise transfer.',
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
    <div className="bg-slate-50">
      {/* 1. Full-Viewport Hero Header */}
      <PageHeader
        fullHeight
        title="BUYER RESALE"
        highlightWord="SERVICES"
        subtitle="Bypass ground-up permitting delays. Acquire verified, cash-flowing franchise operations with trained staff, protected GeoJSON territories, and bank-ready Virtual Data Rooms."
        bgImageUrl="/assets/images/hero-buyers-qsr.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 sm:gap-4">
          <RainbowButton asChild size="lg" className="w-full sm:w-auto">
            <Link href="/#listings-grid">
              BROWSE ACTIVE RESALES
            </Link>
          </RainbowButton>
          <Link
            href="/signup"
            className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-center rounded-full bg-white/95 hover:bg-emerald-50 text-[#081028] border border-blue-100/90 font-extrabold text-xs uppercase tracking-widest shadow-lg shadow-blue-950/25 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-200"
          >
            VERIFY BUYER PROFILE
          </Link>
        </div>
      </PageHeader>

      {/* 2. Interactive Acquisition & SBA 7(a) Financing Estimator */}
      <section
        id="acquisition-calculator"
        className="scroll-mt-20 py-8 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-center">
          <ScrollReveal direction="right" className="lg:col-span-5">
            <div className="space-y-5">
              <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 uppercase tracking-tight leading-tight">
                MODEL YOUR <AuroraText surface="light">ACQUISITION ROI</AuroraText>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Simulate equity requirements, estimated SBA 7(a) debt service, and post-debt buyer cash flow before requesting Virtual Data Room access on a blind teaser.
              </p>

              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5">
                <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
                  1.25x+ DSCR Lender Benchmark
                </p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  National SBA preferred lenders look for a Debt Service Coverage Ratio (Annual SDE / Annual Loan Payments) of 1.25x or higher to approve 10–15% down franchise transfers.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                    NDA-to-LOI Speed
                  </p>
                  <p className="font-black text-xl text-slate-900 mt-1">14 Days</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                    Typical Equity Down
                  </p>
                  <p className="font-black text-xl text-emerald-600 mt-1">10% – 15%</p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delayMs={100} className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-2xl space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Target Resale Asking Price
                  </label>
                  <span className="font-black text-sm text-slate-900">
                    {formatCurrency(askingPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min="250000"
                  max="3500000"
                  step="50000"
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Verified Store Cash Flow (SDE / EBITDA)
                  </label>
                  <span className="font-black text-sm text-emerald-600">
                    {formatCurrency(annualSde)}
                  </span>
                </div>
                <input
                  type="range"
                  min="75000"
                  max="950000"
                  step="10000"
                  value={annualSde}
                  onChange={(e) => setAnnualSde(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-900 block mb-2">
                  Acquisition Financing Structure
                </label>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
                  {[
                    { label: '10% Down (SBA 7a)', val: 0.1 },
                    { label: '15% Down (Standard)', val: 0.15 },
                    { label: '25% Down (Multi-Unit)', val: 0.25 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setDownPct(opt.val)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border ${
                        downPct === opt.val
                          ? 'bg-slate-950 text-emerald-400 border-slate-950 shadow-md'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
                      Buyer Down Payment
                    </span>
                    <p className="font-black text-lg sm:text-2xl text-slate-900 tracking-tight mt-0.5">
                      {formatCurrency(downPayment)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
                      Net Cash After Debt
                    </span>
                    <p
                      className={`font-black text-lg sm:text-2xl tracking-tight mt-0.5 ${
                        netAfterDebt >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {formatCurrency(netAfterDebt)}
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
                      Year-1 Cash-on-Cash
                    </span>
                    <p className="font-black text-lg sm:text-2xl text-slate-900 tracking-tight mt-0.5">
                      {cashOnCash.toFixed(0)}%
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500 font-medium">
                    Illustrative 10-yr SBA benchmark (10.5% APR):{' '}
                    <strong className="text-slate-700">{formatCurrency(annualDebtService)}/yr</strong>
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider text-[10px] ${
                      dscr >= 1.25
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    DSCR {dscr.toFixed(2)}x {dscr >= 1.25 ? '• SBA Ready' : '• Adjust Equity'}
                  </span>
                </div>

                <div className="pt-1 flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/#listings-grid"
                    className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs uppercase tracking-widest text-center shadow-md transition-all"
                  >
                    Match With Active Resales
                  </Link>
                  <a
                    href="#qualification"
                    className="py-3 px-4 rounded-xl bg-slate-900 text-white font-extrabold text-xs uppercase tracking-widest text-center hover:bg-slate-800 transition-colors"
                  >
                    View Capital Thresholds
                  </a>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Turnkey Resale vs Ground-Up Buildout Comparison */}
      <section className="py-8 md:py-20 bg-[#070a13] text-white border-y border-blue-950/60 relative overflow-hidden">
        <div className="absolute inset-0 bg-section-cobalt-gradient pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="text-center max-w-3xl mx-auto mb-6 md:mb-14">
              <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight">
                WHY ACQUIRE A <AuroraText>TURNKEY RESALE</AuroraText>
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-blue-100/85 font-medium">
                Compare proven store-level cash flow against the multi-quarter delays and ramp uncertainty of ground-up franchise construction.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delayMs={80}>
            <div className="rounded-3xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-2xl overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-blue-300/15 bg-white/[0.03] px-5 sm:px-8 py-4 text-[11px] font-black uppercase tracking-widest">
                <div className="md:col-span-3 text-blue-200/75">Evaluation Factor</div>
                <div className="md:col-span-5 text-emerald-400 mt-1 md:mt-0">ResaleHub Turnkey Acquisition</div>
                <div className="md:col-span-4 text-slate-400 mt-1 md:mt-0">New Ground-Up Opening</div>
              </div>

              <div className="divide-y divide-blue-300/10">
                {comparisonRows.map((row) => (
                  <div
                    key={row.metric}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-5 sm:px-8 py-4 sm:py-5 items-center text-xs"
                  >
                    <div className="md:col-span-3 font-black uppercase tracking-wider text-white">
                      {row.metric}
                    </div>
                    <div className="md:col-span-5 flex items-start gap-2 text-blue-50/95 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{row.resale}</span>
                    </div>
                    <div className="md:col-span-4 flex items-start gap-2 text-slate-400">
                      <XCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      <span>{row.groundUp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Step-by-Step Buyer Onboarding Flow */}
      <section
        id="buyer-guide"
        className="scroll-mt-20 py-8 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <ScrollReveal direction="up">
          <div className="text-center max-w-3xl mx-auto mb-6 md:mb-16">
            <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 uppercase tracking-tight">
              THE 4-STEP BUYER <AuroraText surface="light">ONBOARDING GUIDE</AuroraText>
            </h2>
            <p className="mt-2 md:mt-3 text-xs sm:text-sm text-slate-600 font-medium">
              A disciplined path from blind teaser screening to verified Virtual Data Room access and closing.
            </p>
          </div>
        </ScrollReveal>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 no-scrollbar md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6 lg:gap-8 md:mx-0 md:px-0 md:pb-0">
          {steps.map((st, idx) => {
            const Icon = st.icon;
            return (
              <ScrollReveal key={st.num} delayMs={idx * 80} className="w-[80vw] max-w-[300px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
                <div className="h-full bg-white rounded-2xl p-5 md:p-7 border border-slate-100 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-2xl font-black text-emerald-600 tracking-tight">
                        {st.num}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-900 flex items-center justify-center border border-slate-200">
                        <Icon className="w-5 h-5 text-emerald-500" />
                      </div>
                    </div>
                    <h3 className="font-black text-base text-slate-900 uppercase tracking-tight mb-2">
                      {st.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {st.desc}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{st.tag}</span>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* 5. Pre-Qualification Criteria & Data Room Packet */}
      <section id="qualification" className="scroll-mt-20 py-8 md:py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10 lg:gap-12 items-center">
            <ScrollReveal direction="right" className="lg:col-span-5">
              <div className="space-y-6">
                <h2 className="font-black text-3xl sm:text-4xl text-slate-900 uppercase tracking-tight leading-tight">
                  FRANCHISOR BUYER <AuroraText surface="light">PRE-QUALIFICATION</AuroraText>
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  Franchise transfers require direct corporate brand approval alongside seller agreement. Completing capital verification up front unlocks immediate Data Room access and priority seller review.
                </p>

                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-500 shrink-0" />
                    Unlocked Inside Every Virtual Data Room
                  </p>
                  <ul className="space-y-2">
                    {vdrDeliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-slate-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-950 text-white font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-colors shadow-md"
                >
                  <span>Complete Buyer Verification</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </ScrollReveal>

            <div className="lg:col-span-7 grid grid-cols-2 gap-3 md:gap-4">
              {preQualCriteria.map((c, i) => (
                <ScrollReveal key={c.title} delayMs={i * 80} className="h-full">
                  <div className="h-full p-4 md:p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] md:text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                        {c.title}
                      </span>
                      <p className="font-black text-sm sm:text-base md:text-xl text-slate-900 uppercase tracking-tight mt-1 mb-1.5 md:mb-2">
                        {c.val}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {c.detail}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-emerald-600">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Corporate transfer benchmark</span>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Interactive Buyer FAQ & Bottom CTA Banner */}
      <section className="py-8 md:py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up">
          <div className="text-center mb-6 md:mb-12">
            <h2 className="font-black text-2xl sm:text-3xl text-slate-900 uppercase tracking-tight">
              BUYING A FRANCHISE RESALE <AuroraText surface="light">FAQ</AuroraText>
            </h2>
          </div>
        </ScrollReveal>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <ScrollReveal key={faq.q} delayMs={idx * 60}>
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <span className="font-bold text-sm text-slate-900 uppercase tracking-tight">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-emerald-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bottom Royal-Cobalt Buyer Conversion Box */}
        <ScrollReveal direction="scale" delayMs={80}>
          <div className="mt-8 md:mt-16 bg-[#070a13] rounded-3xl p-5 sm:p-10 lg:p-12 text-white text-center shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-section-cobalt-gradient pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-emerald-400 mb-3">
                <Lock className="w-3.5 h-3.5" />
                <span>NDA-Protected Deal Rooms</span>
                <span className="text-blue-300/40">•</span>
                <MapPin className="w-3.5 h-3.5" />
                <span>GeoJSON Territories</span>
              </div>
              <h3 className="font-black text-2xl sm:text-4xl uppercase tracking-tight">
                READY TO ACQUIRE A{' '}
                <AuroraText>CASH-FLOWING FRANCHISE?</AuroraText>
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-blue-50/90 leading-relaxed">
                Explore active blind teasers across QSR, fitness, automotive, and home-service networks, or create your verified buyer profile in minutes.
              </p>
              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                <RainbowButton asChild size="lg" className="w-full sm:w-auto">
                  <Link href="/#listings-grid">
                    <span>VIEW ACTIVE BLIND RESALES</span>
                    <ArrowRight className="w-4 h-4 stroke-[3] text-emerald-400" />
                  </Link>
                </RainbowButton>
                <Link
                  href="/signup"
                  className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-center rounded-full bg-white/95 hover:bg-emerald-50 text-[#081028] border border-blue-100/90 font-extrabold text-xs uppercase tracking-widest shadow-lg shadow-blue-950/25 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-200"
                >
                  CREATE BUYER ACCOUNT
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
