'use client';

import React from 'react';
import Link from 'next/link';

export const HeroBanner = () => {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-slate-950 text-white"
    >
      <img
        src="/assets/images/hero-landing.jpg"
        alt="Executive conference hall overlooking a metropolitan skyline"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="rh-hero-veil absolute inset-0" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 pt-14 pb-12 lg:pt-20 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
              <span>One platform.</span>
              <span className="text-white">Every resale.</span>
            </p>

            <h1 className="font-heading mt-7 text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight break-words">
              <span>The institutional platform for </span>
              <span className="text-amber-400">franchise resales</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg text-slate-300 leading-relaxed">
              Buy and sell profitable, operating franchise units with absolute confidentiality. Protect your staff, customers, and franchisor relationships behind verified blind teasers and digital NDAs.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row flex-wrap gap-3">
              <a
                href="#listings"
                className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                <span>Browse Active Resales</span>
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </a>
              <Link
                href="/sellers"
                className="rh-press inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/10 transition-colors"
              >
                Sell My Franchise
              </Link>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-x-8 gap-y-3 text-sm text-slate-400">
              <Link href="/franchisors" className="hover:text-amber-300 transition-colors">
                Franchisor?{' '}
                <span className="text-white underline decoration-amber-400/60 underline-offset-4">
                  See our corporate transfer plans
                </span>
              </Link>
              <Link href="/consultants" className="hover:text-amber-300 transition-colors">
                Franchise consultant?{' '}
                <span className="text-white underline decoration-amber-400/60 underline-offset-4">
                  Join our Co-Op Advisor Network
                </span>
              </Link>
            </div>
          </div>

          {/* 3D Pointer-Tracking VDR Card */}
          <div className="lg:col-span-5 rh-persp">
            <div className="rh-tilt relative rounded-3xl border border-white/15 bg-slate-900/60 p-6 sm:p-7 backdrop-blur-xl shadow-2xl shadow-amber-950/40">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                  Virtual Data Room
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>NDA executed</span>
                </span>
              </div>

              <p className="font-heading mt-5 text-xl font-semibold">
                Listing #1301 · Health &amp; Medical
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Charlotte Metro, NC · Est. 2019
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-slate-400">Adj. EBITDA</p>
                  <p className="font-heading mt-1 text-lg font-semibold text-amber-300">
                    Verified
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-slate-400">SBA eligibility</p>
                  <p className="font-heading mt-1 text-lg font-semibold">
                    Pre-qualified
                  </p>
                </div>
              </div>

              <ul className="mt-6 flex flex-col gap-3 text-sm">
                <li className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-slate-300">Audited P&amp;L statements</span>
                  <span className="font-mono text-xs text-emerald-300">UNLOCKED</span>
                </li>
                <li className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-slate-300">Commercial lease assignment</span>
                  <span className="font-mono text-xs text-emerald-300">UNLOCKED</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-slate-300">Franchisor transfer approval</span>
                  <span className="font-mono text-xs text-amber-300">STAGE 4 / 6</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom 4-Column KPI Strip */}
        <div className="mt-12 lg:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-3xl border border-white/15 bg-white/15">
          <div className="bg-slate-950/80 backdrop-blur p-6 sm:p-8">
            <p className="font-heading text-3xl sm:text-4xl font-semibold">$140M+</p>
            <p className="mt-2 font-mono text-xs uppercase tracking-widest text-amber-300">
              Transaction volume
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Multi-unit and single-unit transferred
            </p>
          </div>
          <div className="bg-slate-950/80 backdrop-blur p-6 sm:p-8">
            <p className="font-heading text-3xl sm:text-4xl font-semibold">100%</p>
            <p className="mt-2 font-mono text-xs uppercase tracking-widest text-amber-300">
              Confidentiality
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Blind teaser before gating protocol
            </p>
          </div>
          <div className="bg-slate-950/80 backdrop-blur p-6 sm:p-8">
            <p className="font-heading text-3xl sm:text-4xl font-semibold">1,250+</p>
            <p className="mt-2 font-mono text-xs uppercase tracking-widest text-amber-300">
              Qualified buyers
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Liquidity verified to net worth
            </p>
          </div>
          <div className="bg-slate-950/80 backdrop-blur p-6 sm:p-8">
            <p className="font-heading text-3xl sm:text-4xl font-semibold">64 Days</p>
            <p className="mt-2 font-mono text-xs uppercase tracking-widest text-amber-300">
              Speed to escrow
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Average NDA to definitive LOI
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
