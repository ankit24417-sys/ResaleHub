'use client';

import React from 'react';
import Link from 'next/link';

const SELLER_FAQS = [
  {
    q: 'How is my franchise resale value estimated?',
    a: 'The SDE estimator provides an initial planning range using seller discretionary earnings and relevant business context such as lease terms, franchise obligations, owner dependence and operating history. It is not a formal appraisal or a promise of sale price.',
  },
  {
    q: 'How do you keep my sale confidential?',
    a: 'Public blind teasers omit identifying brand, location, people and detailed financial information. Further details are shared in stages with qualified buyers following the required verification and NDA process.',
  },
  {
    q: 'Do I need every document ready before speaking with an advisor?',
    a: 'No. An initial conversation can help identify the records to gather, including financial statements, tax returns, lease details and franchise documents. Your advisor can help outline a preparation sequence.',
  },
  {
    q: 'Does the 90-day roadmap guarantee a sale?',
    a: 'No. It is a structured planning framework, not a guarantee. Timing depends on buyer interest, diligence, financing, lease discussions and any required franchisor review or approval.',
  },
];

export default function SellersPage() {
  return (
    <div className="bg-stone-50 text-slate-900">
      {/* 1. Dark Photographic Hero + Seller Desk */}
      <section
        id="seller-services"
        className="relative overflow-hidden bg-slate-950 text-white"
      >
        <img
          src="/assets/images/hero-sellers-room.jpg"
          alt="Quiet modern meeting room prepared for a confidential business discussion"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/40" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                <span>Seller services</span>
                <span className="text-white">Confidential by design</span>
              </p>

              <h1 className="font-heading mt-7 max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight break-words">
                Plan your franchise exit with{' '}
                <span className="text-amber-400">control and discretion</span>
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
                A clear valuation, protected listing and structured buyer process can help you move toward a sale without putting your team, customers or franchisor relationship in the spotlight.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row flex-wrap gap-3">
                <a
                  href="mailto:advisor@resalehub.com?subject=Confidential%20franchise%20valuation"
                  className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <span>Request a confidential valuation</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
                <a
                  href="#exit-roadmap"
                  className="rh-press inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/10 transition-colors"
                >
                  See the 90-day roadmap
                </a>
              </div>

              <p className="mt-7 font-mono text-xs uppercase tracking-widest text-slate-400">
                Private conversation · No public listing · No obligation
              </p>
            </div>

            <div className="lg:col-span-5 lg:pl-6">
              <div className="rounded-3xl border border-white/15 bg-slate-950/75 p-6 sm:p-8 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                      Seller desk
                    </p>
                    <p className="font-heading mt-2 text-xl font-semibold">
                      A measured path to market
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />
                    </svg>
                  </span>
                </div>

                <div className="mt-5 flex flex-col gap-4">
                  <div className="flex gap-4">
                    <span className="font-mono text-sm text-amber-300">01</span>
                    <div>
                      <p className="font-medium">Understand value</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        Benchmark SDE with the context behind your numbers.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="font-mono text-sm text-amber-300">02</span>
                    <div>
                      <p className="font-medium">Prepare discreetly</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        Build a blind teaser that protects sensitive details.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="font-mono text-sm text-amber-300">03</span>
                    <div>
                      <p className="font-medium">Engage qualified buyers</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        Screen interest before sharing confidential materials.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="font-mono text-sm text-amber-300">04</span>
                    <div>
                      <p className="font-medium">Move through offers</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        Compare terms and keep LOI review organized.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm leading-relaxed text-slate-200">
                  Your identity and exact location stay out of public-facing listing materials.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Valuation Lens, 5-Step Listing Studio & Privacy Shields */}
      <section id="valuation-and-listing" className="bg-stone-50 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Prepare the right story
              </p>
              <h2 className="font-heading mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight">
                Start with a credible view of <span className="text-amber-600">value</span>
              </h2>
              <p className="mt-6 leading-relaxed text-slate-600">
                The SDE resale valuation estimator gives you a grounded starting point for a conversation about price. It considers seller discretionary earnings alongside the operating details that can change how buyers view a business.
              </p>

              <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
                <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
                  Valuation lens
                </p>
                <div className="mt-5 flex flex-col divide-y divide-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-4">
                    <span className="text-slate-700">Normalized SDE and add-backs</span>
                    <span className="font-mono text-xs text-amber-700">EARNINGS</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-4">
                    <span className="text-slate-700">Lease term and occupancy cost</span>
                    <span className="font-mono text-xs text-amber-700">LOCATION</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-4">
                    <span className="text-slate-700">Franchise term and transfer requirements</span>
                    <span className="font-mono text-xs text-amber-700">SYSTEM</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-4">
                    <span className="text-slate-700">Staff stability and owner dependence</span>
                    <span className="font-mono text-xs text-amber-700">OPERATIONS</span>
                  </div>
                </div>
                <p className="mt-6 border-t border-slate-200 pt-5 text-sm leading-relaxed text-slate-500">
                  An estimator is a planning tool, not an appraisal or guarantee of sale price. Final value depends on buyer diligence, deal structure and market conditions.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 lg:pt-3">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="relative">
                  <img
                    src="/assets/images/hero-sellers-studio.jpg"
                    alt="Thoughtfully arranged office table for preparing a business sale"
                    className="h-56 sm:h-72 w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent" />
                  <p className="absolute bottom-5 left-6 font-mono text-xs uppercase tracking-widest text-amber-300">
                    Seller Listing Studio
                  </p>
                </div>

                <div className="p-6 sm:p-9">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <h3 className="font-heading text-2xl sm:text-3xl font-semibold">
                        A five-step listing, built with care
                      </h3>
                      <p className="mt-3 max-w-xl leading-relaxed text-slate-600">
                        Move from initial business details to a market-ready blind teaser, with control over what gets shared and when.
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs uppercase tracking-widest text-amber-700">
                      01 — 05
                    </span>
                  </div>

                  <ol className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                    <li className="flex gap-4 border-t border-slate-200 pt-4">
                      <span className="font-mono text-sm text-amber-600">01</span>
                      <div>
                        <p className="font-semibold">Business profile</p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                          Outline units, sector, tenure and operating model.
                        </p>
                      </div>
                    </li>
                    <li className="flex gap-4 border-t border-slate-200 pt-4">
                      <span className="font-mono text-sm text-amber-600">02</span>
                      <div>
                        <p className="font-semibold">Financial picture</p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                          Organize earnings, add-backs and supporting records.
                        </p>
                      </div>
                    </li>
                    <li className="flex gap-4 border-t border-slate-200 pt-4">
                      <span className="font-mono text-sm text-amber-600">03</span>
                      <div>
                        <p className="font-semibold">Value and positioning</p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                          Review valuation context and buyer-facing strengths.
                        </p>
                      </div>
                    </li>
                    <li className="flex gap-4 border-t border-slate-200 pt-4">
                      <span className="font-mono text-sm text-amber-600">04</span>
                      <div>
                        <p className="font-semibold">Privacy review</p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                          Remove details that could identify your location or brand.
                        </p>
                      </div>
                    </li>
                    <li className="flex gap-4 border-t border-slate-200 pt-4 sm:col-span-2">
                      <span className="font-mono text-sm text-amber-600">05</span>
                      <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold">Final approval</p>
                          <p className="mt-1 text-sm leading-relaxed text-slate-500">
                            Confirm the blind teaser before qualified buyers can see it.
                          </p>
                        </div>
                        <Link
                          href="/seller/create"
                          className="rh-press inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shrink-0"
                        >
                          <span>Launch Studio</span>
                          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M5 12h14m-6-6l6 6-6 6" />
                          </svg>
                        </Link>
                      </div>
                    </li>
                  </ol>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <article className="rounded-3xl bg-slate-950 p-6 sm:p-7 text-white">
                  <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
                    Privacy shields
                  </p>
                  <h3 className="font-heading mt-3 text-xl font-semibold">
                    Four details stay protected
                  </h3>
                  <ul className="mt-5 flex flex-col gap-3 text-sm text-slate-300">
                    <li className="flex gap-3">
                      <span className="font-mono text-amber-300">01</span>
                      <span>No franchise brand marks or identifying logos.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-mono text-amber-300">02</span>
                      <span>No street address, unit number or exact coordinates.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-mono text-amber-300">03</span>
                      <span>No seller, staff or customer identities.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-mono text-amber-300">04</span>
                      <span>No detailed financials before verification and NDA.</span>
                    </li>
                  </ul>
                </article>

                <div className="flex flex-col justify-between rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-stone-50 p-6 sm:p-7">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-widest text-amber-800">
                      Access by design
                    </p>
                    <h3 className="font-heading mt-3 text-xl font-semibold">
                      Disclosure happens in stages
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      Public-facing materials stay intentionally broad. More sensitive records are reserved for verified buyers who have completed the required NDA steps.
                    </p>
                  </div>
                  <Link
                    href="/resources#nda-terms"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-800 hover:text-amber-950"
                  >
                    <span>Review confidentiality standards</span>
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

      {/* 3. 90-Day Exit Roadmap + Purchase Offers Console */}
      <section id="exit-roadmap" className="border-y border-slate-200 bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                From preparation to offer
              </p>
              <h2 className="font-heading mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight">
                A structured 90-day <span className="text-amber-600">exit roadmap</span>
              </h2>
            </div>
            <p className="lg:col-span-5 leading-relaxed text-slate-600">
              A practical sequence to prepare your business, engage qualified interest and keep a potential transaction moving. Timing varies with diligence, financing and franchisor approvals.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <article className="flex-1 grid grid-cols-1 sm:grid-cols-[7rem_1fr] items-center gap-4 rounded-3xl border border-slate-200 bg-stone-50 p-6 sm:p-7">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-amber-700">
                    Days 01–30
                  </p>
                  <p className="font-heading mt-2 text-xl font-semibold">Prepare</p>
                </div>
                <div className="border-t border-slate-200 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <p className="font-semibold">Build a solid foundation</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Review SDE and supporting records, identify diligence gaps, assemble your operating story and approve a carefully redacted blind teaser.
                  </p>
                </div>
              </article>

              <article className="flex-1 grid grid-cols-1 sm:grid-cols-[7rem_1fr] items-center gap-4 rounded-3xl border border-slate-200 bg-stone-50 p-6 sm:p-7">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-amber-700">
                    Days 31–60
                  </p>
                  <p className="font-heading mt-2 text-xl font-semibold">Qualify</p>
                </div>
                <div className="border-t border-slate-200 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <p className="font-semibold">Protect your time and information</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Review buyer fit, verify readiness, coordinate NDA execution and decide which information is appropriate to release into the data room.
                  </p>
                </div>
              </article>

              <article className="flex-1 grid grid-cols-1 sm:grid-cols-[7rem_1fr] items-center gap-4 rounded-3xl border border-slate-200 bg-stone-50 p-6 sm:p-7">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-amber-700">
                    Days 61–90
                  </p>
                  <p className="font-heading mt-2 text-xl font-semibold">Negotiate</p>
                </div>
                <div className="border-t border-slate-200 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <p className="font-semibold">Compare terms and plan next steps</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Assess offers, negotiate key terms, coordinate LOI diligence and map out financing, lease and franchisor transfer requirements.
                  </p>
                </div>
              </article>
            </div>

            <aside className="lg:col-span-5 rounded-3xl bg-slate-950 p-7 sm:p-9 text-white shadow-xl shadow-slate-900/15 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
                      Purchase offers and LOI console
                    </p>
                    <h3 className="font-heading mt-3 text-2xl font-semibold">
                      Compare the whole deal
                    </h3>
                  </div>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-amber-300">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                    </svg>
                  </span>
                </div>

                <p className="mt-4 leading-relaxed text-slate-300">
                  A headline number is only part of an offer. Keep buyer proposals and LOI details organized to make differences easier to review.
                </p>

                <div className="mt-7 flex flex-col divide-y divide-white/10">
                  <div className="flex items-start justify-between gap-4 py-4">
                    <span className="text-sm text-slate-300">Purchase price and structure</span>
                    <span className="font-mono text-xs text-amber-300">TERMS</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-4">
                    <span className="text-sm text-slate-300">Financing, deposit and contingencies</span>
                    <span className="font-mono text-xs text-amber-300">CAPITAL</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-4">
                    <span className="text-sm text-slate-300">Diligence dates and exclusivity period</span>
                    <span className="font-mono text-xs text-amber-300">TIMING</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 pt-4">
                    <span className="text-sm text-slate-300">Lease, training and franchisor approval</span>
                    <span className="font-mono text-xs text-amber-300">TRANSFER</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5 space-y-4">
                <Link
                  href="/seller/offers"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
                >
                  <span>Open Purchase Offers &amp; LOI Console</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </Link>
                <p className="text-sm leading-relaxed text-slate-400">
                  ResaleHub helps keep the process organized. Consult your legal, tax and financial advisors before accepting an offer or signing an LOI.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 4. Seller Questions FAQ + Bottom CTA */}
      <section id="seller-faq" className="bg-stone-50 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Seller questions
              </p>
              <h2 className="font-heading mt-4 text-3xl sm:text-4xl font-semibold leading-tight tracking-tight">
                A more informed <span className="text-amber-600">first step</span>
              </h2>
              <p className="mt-5 leading-relaxed text-slate-600">
                Selling a franchise is a significant decision. Start with the questions owners ask when weighing a confidential sale.
              </p>
            </div>

            <div className="lg:col-span-8 flex flex-col divide-y divide-slate-200 border-y border-slate-200">
              {SELLER_FAQS.map((faq, idx) => (
                <details key={faq.q} className="rh-faq group py-6" open={idx === 0}>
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
                  <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="mt-14 overflow-hidden rounded-3xl bg-slate-950 px-6 py-10 sm:px-10 lg:px-14 lg:py-12 text-white">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                  A private conversation, on your terms
                </p>
                <h3 className="font-heading mt-4 text-2xl sm:text-3xl font-semibold tracking-tight">
                  Find out what a thoughtful exit could look like.
                </h3>
                <p className="mt-3 max-w-2xl leading-relaxed text-slate-300">
                  Request a confidential valuation conversation with the ResaleHub seller desk. No public listing is created by reaching out.
                </p>
              </div>
              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <a
                  href="mailto:advisor@resalehub.com?subject=Confidential%20franchise%20valuation"
                  className="rh-press inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <span>Request a confidential valuation</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
