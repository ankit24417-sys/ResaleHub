'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const BUYER_GUIDES = {
  checklist: {
    filename: 'resalehub-buyer-diligence-checklist.txt',
    content:
      'RESALEHUB BUYER DILIGENCE CHECKLIST\n\nUse this as a discussion aid with qualified legal, accounting, lending, and franchise advisors. Confirm the facts and source documents for each opportunity.\n\nFINANCIAL REVIEW\n- Request available historical financial statements and tax records.\n- Reconcile reported sales, expenses, owner add-backs, and working capital.\n- Review cash flow assumptions and debt service under multiple scenarios.\n- Confirm the basis for asking price and any stated seller discretionary earnings.\n\nOPERATIONS AND SITE\n- Understand staffing, management coverage, customer concentration, and operating hours.\n- Review lease term, renewal options, assignment conditions, and occupancy costs.\n- Confirm equipment condition, maintenance requirements, and included assets.\n\nFRANCHISE AND TRANSFER\n- Review the current Franchise Disclosure Document with franchise counsel.\n- Confirm transfer requirements, training, fees, remodel obligations, and approval timing.\n- Ask how territory, customer relationships, and supplier arrangements may change.\n\nTRANSACTION READINESS\n- Confirm funding sources, lender requirements, and buyer equity needs.\n- Track diligence deadlines, LOI terms, contingencies, and escrow milestones.\n- Keep confidential information within the terms of the signed NDA.\n\nThis checklist is educational and is not legal, tax, accounting, investment, or lending advice.',
  },
  multiples: {
    filename: 'resalehub-franchise-valuation-multiples-guide.txt',
    content:
      'RESALEHUB FRANCHISE VALUATION MULTIPLES GUIDE\n\nA valuation multiple is a comparison tool, not a price promise. Franchise resale values depend on the quality and transferability of cash flow, financial records, lease terms, brand requirements, market conditions, and buyer demand.\n\nHOW TO USE A MULTIPLE\n- Identify the earnings measure used, such as seller discretionary earnings or adjusted EBITDA.\n- Confirm that the earnings period and add-backs are supported by source documents.\n- Compare opportunities with similar sectors, scale, margins, locations, and operating models.\n- Apply the multiple only to a clearly defined earnings figure.\n\nFACTORS THAT CAN AFFECT VALUE\n- Stability and verifiability of earnings and revenue.\n- Owner dependence, management depth, staffing, and customer concentration.\n- Remaining lease term, occupancy costs, and assignment conditions.\n- Franchise term, transfer approval, required training, and remodel obligations.\n- Capital expenditure needs, working capital, and local market conditions.\n\nDILIGENCE QUESTIONS\n- Are adjustments documented and repeatable?\n- Do reported earnings reconcile to tax filings and bank records?\n- What cash investment is required after closing?\n- How does a lender assess debt service and buyer equity for this transaction?\n\nNo multiple in this guide is a current market quote or a valuation opinion. Obtain independent professional advice and verify all transaction data.',
  },
} as const;

export default function BuyersPage() {
  const { isAuthenticated } = useAuth();

  const [purchasePrice, setPurchasePrice] = useState<number>(1250000);
  const [equityContribution, setEquityContribution] = useState<number>(250000);
  const [annualCashFlow, setAnnualCashFlow] = useState<number>(300000);

  const safePrice = Math.max(0, Number(purchasePrice) || 0);
  const safeEquity = Math.max(0, Number(equityContribution) || 0);
  const safeCashflow = Math.max(0, Number(annualCashFlow) || 0);

  const principal = Math.max(0, safePrice - safeEquity);
  const monthlyRate = 0.105 / 12;
  const numPayments = 120;
  const monthlyPayment =
    principal === 0
      ? 0
      : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -numPayments));
  const annualDebtService = monthlyPayment * 12;
  const dscr = annualDebtService > 0 ? safeCashflow / annualDebtService : 0;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const handleDownloadGuide = (key: keyof typeof BUYER_GUIDES) => {
    const guide = BUYER_GUIDES[key];
    const blob = new Blob([guide.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = guide.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-stone-50 text-slate-900">
      {/* 1. Ambient Dark Hero + Acquisition Workspace */}
      <section
        id="top"
        className="relative overflow-hidden bg-slate-950 py-14 text-white lg:py-20"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(245,158,11,0.14),_rgba(15,23,42,0.22)_45%,_transparent_70%)]" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                <span>For qualified acquirers</span>
                <span className="text-white">A clearer path to ownership</span>
              </p>

              <h1 className="font-heading mt-7 break-words text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                <span>Find the right franchise resale, </span>
                <span className="text-amber-400">with confidence</span>
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
                Explore operating franchise opportunities without exposing your search or the seller&apos;s business. ResaleHub brings buyer verification, financing estimates, confidential diligence, and transaction milestones into one guided process.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/#listings"
                  className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  <span>Explore blind listings</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </Link>
                <a
                  href="#buyer-tools"
                  className="rh-press inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
                >
                  Review buyer tools
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-amber-950/20 sm:p-8">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                      Your acquisition workspace
                    </p>
                    <p className="font-heading mt-2 text-xl font-semibold">
                      A search built around readiness
                    </p>
                  </div>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M4 19.5A2.5 2.5 0 016.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
                      <path d="M8 7h8M8 11h6" />
                    </svg>
                  </span>
                </div>

                <div className="mt-5 flex flex-col gap-4">
                  <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <span className="font-mono text-sm text-amber-300">01</span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Set your acquisition criteria
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        Clarify capital, sector, geography, and operating goals.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <span className="font-mono text-sm text-amber-300">02</span>
                    <div>
                      <p className="text-sm font-semibold text-white">Verify buyer readiness</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        Build a credible profile before requesting protected details.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <span className="font-mono text-sm text-amber-300">03</span>
                    <div>
                      <p className="text-sm font-semibold text-white">Evaluate behind the NDA</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        Review diligence materials in a gated Virtual Data Room.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5 text-sm text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Confidentiality stays central at every stage</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SBA 7(a) Calculator & Readiness Checklist */}
      <section id="buyer-tools" className="bg-stone-50 py-14 lg:py-20">
        <div id="acquisition-calculator" className="scroll-mt-24" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Acquisition tools
              </p>
              <h2 className="font-heading rh-rise mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                <span>Pressure-test the numbers </span>
                <span className="text-amber-600">before you pursue a deal</span>
              </h2>
            </div>
            <p className="lg:col-span-5 leading-relaxed text-slate-600">
              Use an illustrative SBA 7(a) payment estimate and debt service coverage ratio to frame a conversation with your lender. A calculator is a planning aid, not a financing decision or lending offer.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="rh-buyer-calculator rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-amber-700">
                      Planning estimate
                    </p>
                    <h3 className="font-heading mt-2 text-2xl font-semibold">
                      SBA 7(a) and DSCR calculator
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                      Illustration assumes a 10-year term and 10.5% annual interest. Actual eligibility, rate, term, fees, and loan structure vary by lender and transaction.
                    </p>
                  </div>
                  <span className="inline-flex w-fit shrink-0 rounded-full bg-amber-50 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-amber-800">
                    Estimate only
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                    Purchase price
                    <span className="flex items-center rounded-xl border border-slate-200 bg-stone-50 px-3">
                      <span className="text-slate-400">$</span>
                      <input
                        className="w-full bg-transparent px-2 py-3 text-slate-900 outline-none tabular-nums"
                        type="number"
                        min="1"
                        step="10000"
                        value={purchasePrice}
                        onChange={(e) => setPurchasePrice(Number(e.target.value))}
                        inputMode="decimal"
                        aria-label="Purchase price"
                      />
                    </span>
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                    Buyer equity contribution
                    <span className="flex items-center rounded-xl border border-slate-200 bg-stone-50 px-3">
                      <span className="text-slate-400">$</span>
                      <input
                        className="w-full bg-transparent px-2 py-3 text-slate-900 outline-none tabular-nums"
                        type="number"
                        min="0"
                        step="5000"
                        value={equityContribution}
                        onChange={(e) => setEquityContribution(Number(e.target.value))}
                        inputMode="decimal"
                        aria-label="Buyer equity contribution"
                      />
                    </span>
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
                    Estimated annual cash flow available for debt service
                    <span className="flex items-center rounded-xl border border-slate-200 bg-stone-50 px-3">
                      <span className="text-slate-400">$</span>
                      <input
                        className="w-full bg-transparent px-2 py-3 text-slate-900 outline-none tabular-nums"
                        type="number"
                        min="0"
                        step="5000"
                        value={annualCashFlow}
                        onChange={(e) => setAnnualCashFlow(Number(e.target.value))}
                        inputMode="decimal"
                        aria-label="Estimated annual cash flow available for debt service"
                      />
                    </span>
                  </label>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
                  <div className="bg-stone-50 p-4 sm:p-5">
                    <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
                      Illustrative loan
                    </p>
                    <p className="font-heading mt-2 text-xl font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(principal)}
                    </p>
                  </div>
                  <div className="bg-stone-50 p-4 sm:p-5">
                    <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
                      Monthly payment
                    </p>
                    <p className="font-heading mt-2 text-xl font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(monthlyPayment)}
                    </p>
                  </div>
                  <div className="bg-stone-50 p-4 sm:p-5">
                    <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
                      Estimated DSCR
                    </p>
                    <p className="font-heading mt-2 text-xl font-semibold text-amber-700 tabular-nums">
                      {dscr.toFixed(2)}x
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                  DSCR is estimated annual cash flow divided by annual principal and interest payments shown here. Lenders may calculate cash flow and debt service differently.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full rounded-3xl bg-slate-950 p-7 text-white sm:p-9 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                    Before you request a data room
                  </p>
                  <h3 className="font-heading mt-4 text-2xl font-semibold leading-tight">
                    A strong buyer profile makes the search more useful.
                  </h3>
                  <p className="mt-4 leading-relaxed text-slate-300">
                    Share your intended investment range, available liquidity, acquisition experience, and preferred markets. A completed profile helps sellers assess fit without disclosing sensitive details to unverified parties.
                  </p>
                  <div className="mt-7 border-t border-white/10 pt-6">
                    <p className="font-mono text-xs uppercase tracking-widest text-slate-400">
                      Buyer readiness checklist
                    </p>
                    <ul className="mt-4 flex flex-col gap-3 text-sm text-slate-200">
                      <li className="flex gap-3">
                        <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Documented liquid capital and funding plan</span>
                      </li>
                      <li className="flex gap-3">
                        <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Clear operating role and acquisition criteria</span>
                      </li>
                      <li className="flex gap-3">
                        <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Readiness to complete diligence and franchisor review</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-7 border-t border-white/10 pt-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Step 02 · Pre-NDA Screening
                  </span>
                  <Link
                    href={isAuthenticated ? '/#listings' : '/signup'}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
                  >
                    <span>{isAuthenticated ? 'Open active opportunities' : 'Create buyer profile'}</span>
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M5 12h14m-6-6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Your Acquisition Path */}
      <section
        id="buyer-journey"
        className="border-y border-slate-200 bg-white py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Your acquisition path
              </p>
              <h2 className="font-heading rh-rise mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                <span>From blind teaser </span>
                <span className="text-amber-600">to escrow</span>
              </h2>
              <p className="mt-5 leading-relaxed text-slate-600">
                A practical four-step onboarding guide for qualified acquirers. Progress at a considered pace, with access to sensitive seller information reserved for verified buyers who have signed the required NDA.
              </p>
              <Link
                href="/#listings"
                className="rh-press mt-7 inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-900"
              >
                <span>Browse available opportunities</span>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </Link>
            </div>

            <div className="lg:col-span-8">
              <ol className="flex flex-col divide-y divide-slate-200 border-y border-slate-200">
                <li className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-5 sm:py-7">
                  <div className="sm:col-span-2">
                    <span className="font-mono text-sm text-amber-700">01 / Explore</span>
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-heading text-xl font-semibold">
                      Start with an anonymized teaser
                    </h3>
                    <p className="mt-2 leading-relaxed text-slate-600">
                      Compare sector, region, operating profile, and investment range while brand identity and exact location remain protected.
                    </p>
                  </div>
                </li>
                <li className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-5 sm:py-7">
                  <div className="sm:col-span-2">
                    <span className="font-mono text-sm text-amber-700">02 / Verify</span>
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-heading text-xl font-semibold">
                      Create your verified buyer profile
                    </h3>
                    <p className="mt-2 leading-relaxed text-slate-600">
                      Provide acquisition criteria and buyer credentials, then confirm your funding capacity and readiness for the opportunity under review.
                    </p>
                  </div>
                </li>
                <li className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-5 sm:py-7">
                  <div className="sm:col-span-2">
                    <span className="font-mono text-sm text-amber-700">03 / Evaluate</span>
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-heading text-xl font-semibold">
                      Sign the NDA and enter the Virtual Data Room
                    </h3>
                    <p className="mt-2 leading-relaxed text-slate-600">
                      After seller approval and digital NDA execution, review available financials, lease information, operating records, and other diligence materials in a gated workspace.
                    </p>
                  </div>
                </li>
                <li className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-5 sm:py-7">
                  <div className="sm:col-span-2">
                    <span className="font-mono text-sm text-amber-700">04 / Advance</span>
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-heading text-xl font-semibold">
                      Submit an LOI and move toward escrow
                    </h3>
                    <p className="mt-2 leading-relaxed text-slate-600">
                      Work through an informed letter of intent, confirm diligence and financing milestones, coordinate franchisor transfer requirements, and proceed toward a definitive agreement and escrow.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Protected Diligence & Gated VDR */}
      <section id="buyer-diligence" className="bg-stone-50 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Protected diligence
              </p>
              <h2 className="font-heading rh-rise mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                <span>Evaluate the operation, </span>
                <span className="text-amber-600">not just the teaser</span>
              </h2>
              <p className="mt-5 leading-relaxed text-slate-600">
                A blind listing is an introduction, not a substitute for diligence. Once access is approved, the Virtual Data Room organizes seller-provided materials so buyers and their professional advisors can examine the opportunity with the right context.
              </p>

              <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <p className="font-mono text-xs uppercase tracking-widest text-amber-800">
                  Keep in mind
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  Financials and listing summaries should be independently reviewed with legal, accounting, lending, and franchise advisors before any purchase commitment.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                      Gated Virtual Data Room
                    </p>
                    <h3 className="font-heading mt-2 text-xl font-semibold">
                      Materials unlock in the right order
                    </h3>
                  </div>
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Approved buyer access
                  </span>
                </div>

                <ul className="flex flex-col divide-y divide-slate-100 px-6 sm:px-8">
                  <li className="flex items-start gap-4 py-5">
                    <span className="mt-0.5 font-mono text-xs text-amber-700">01</span>
                    <div>
                      <p className="font-semibold text-slate-900">Financial performance</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        Seller-provided historical statements and recast operating information, when available.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4 py-5">
                    <span className="mt-0.5 font-mono text-xs text-amber-700">02</span>
                    <div>
                      <p className="font-semibold text-slate-900">Site and lease context</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        Lease terms, assignment considerations, and location details shared subject to seller approval.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4 py-5">
                    <span className="mt-0.5 font-mono text-xs text-amber-700">03</span>
                    <div>
                      <p className="font-semibold text-slate-900">
                        Franchise and operating records
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        Relevant franchise documentation, staffing and equipment details, and transfer requirements as provided.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4 py-5">
                    <span className="mt-0.5 font-mono text-xs text-amber-700">04</span>
                    <div>
                      <p className="font-semibold text-slate-900">Structured follow-through</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        Keep questions, LOI review, financing steps, and approval milestones organized as diligence advances.
                      </p>
                    </div>
                  </li>
                </ul>

                <div className="border-t border-slate-200 bg-stone-50 px-6 py-5 text-sm leading-relaxed text-slate-600 sm:px-8">
                  Access is subject to buyer verification, seller authorization, and executed confidentiality terms. Materials and timing vary by listing.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Buyer Library & First Step Card */}
      <section
        id="buyer-guides"
        className="border-y border-slate-200 bg-white py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Buyer library
              </p>
              <h2 className="font-heading rh-rise mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                <span>Make the next step </span>
                <span className="text-amber-600">an informed one</span>
              </h2>
              <p className="mt-5 leading-relaxed text-slate-600">
                Get practical reference material for evaluating an operating franchise resale. Download concise buyer guides and a valuation multiples report to support your early diligence conversations.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => handleDownloadGuide('checklist')}
                  className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
                  </svg>
                  <span>Download diligence checklist</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadGuide('multiples')}
                  className="rh-press inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-900"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M4 19V5m0 14h16M8 15l3-4 3 2 5-7" />
                  </svg>
                  <span>Download valuation multiples report</span>
                </button>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                Reference materials are educational and do not constitute a valuation, investment, legal, tax, or lending opinion. Multiples vary by business and transaction.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-slate-950 p-7 text-white sm:p-9">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                  Take the first step
                </p>
                <h3 className="font-heading mt-4 text-2xl font-semibold leading-tight sm:text-3xl">
                  Build a verified buyer profile.
                </h3>
                <p className="mt-4 max-w-xl leading-relaxed text-slate-300">
                  Tell us what you are looking to acquire and how you plan to fund it. A verified profile helps match your criteria to confidential opportunities and gives sellers a clearer view of buyer readiness.
                </p>
                <div className="mt-7 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">Ready to begin?</p>
                    <p className="mt-1 text-sm text-slate-400">
                      Start with current blind listings.
                    </p>
                  </div>
                  <Link
                    href={isAuthenticated ? '/#listings' : '/signup'}
                    className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                  >
                    <span>
                      {isAuthenticated ? 'Browse current blind listings' : 'Create a verified buyer profile'}
                    </span>
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M5 12h14m-6-6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
