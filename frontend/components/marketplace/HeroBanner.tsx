'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, ArrowRight, Calculator, Briefcase } from 'lucide-react';
import {
  useAuth,
  getWorkspaceHomeForRole,
  getWorkspaceLabelForRole,
} from '@/context/AuthContext';

const HERO_AUTHORITY_KPIS = [
  {
    value: '$140M+',
    label: 'Transaction Volume',
    sub: 'Multi-unit & single-unit transferred',
  },
  {
    value: '100%',
    label: 'Confidentiality',
    sub: 'Strict blind teaser gating protocol',
  },
  {
    value: '1,250+',
    label: 'Qualified Buyers',
    sub: 'Audited liquidity & net worth',
  },
  {
    value: '64 Days',
    label: 'Speed to Escrow',
    sub: 'Average NDA to definitive LOI',
  },
];

/**
 * FranchiseFlippers-inspired institutional landing hero:
 * two-line tagline, full uppercase H1, dual actions, inline Franchisor & Consultant funnels,
 * and an anchored 4-column authority KPI trust bar directly below the fold line.
 */
export const HeroBanner = () => {
  const { isAuthenticated, user } = useAuth();

  const secondaryAction =
    isAuthenticated && user
      ? user.role === 'buyer'
        ? {
            href: '/buyers#acquisition-calculator',
            label: 'MODEL ACQUISITION ROI',
            icon: <Calculator className="w-4 h-4 text-folio-goldInk shrink-0" />,
          }
        : user.role === 'seller'
        ? {
            href: '/seller/create',
            label: 'CREATE BLIND LISTING',
            icon: <Lock className="w-4 h-4 text-folio-goldInk shrink-0" />,
          }
        : {
            href: getWorkspaceHomeForRole(user.role),
            label: `OPEN ${getWorkspaceLabelForRole(user.role).toUpperCase()}`,
            icon: <Briefcase className="w-4 h-4 text-folio-goldInk shrink-0" />,
          }
      : {
          href: '/sellers',
          label: 'SELL MY FRANCHISE',
          icon: <Lock className="w-4 h-4 text-folio-goldInk shrink-0" />,
        };

  return (
    <div id="hero-top">
      <section className="relative overflow-hidden bg-folio-vault min-h-[540px] sm:min-h-[600px] lg:min-h-[630px] flex items-center border-b border-folio-goldBorder/35">
        <img
          src="/assets/images/hero-landing.jpg"
          alt="Executive M&A conference hall overseeing metropolitan skyline"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-atrium-hero-scrim pointer-events-none" />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 text-center">
          <p className="hero-entrance font-display font-extrabold text-sm sm:text-base lg:text-lg uppercase tracking-[0.16em] text-white mb-3">
            ONE PLATFORM. <span className="text-folio-goldInk">EVERY RESALE.</span>
          </p>

          <h1 className="hero-entrance font-display font-extrabold text-[30px] sm:text-5xl lg:text-[54px] text-white uppercase tracking-[-0.03em] leading-[1.06] max-w-4xl mx-auto">
            THE INSTITUTIONAL PLATFORM FOR{' '}
            <span className="text-folio-goldInk">FRANCHISE RESALES</span>
          </h1>

          <div className="hero-entrance-1 w-14 h-[2px] bg-folio-goldInk mx-auto mt-5" />

          <p className="hero-entrance-1 mt-4 sm:mt-5 text-sm sm:text-lg text-[#EDF4FA] max-w-[60ch] mx-auto leading-relaxed font-normal">
            Buy and sell profitable, operating franchise units with absolute confidentiality.
            Protect your staff, customers, and franchisor relationships behind verified blind teasers and digital NDAs.
          </p>

          <div className="hero-entrance-2 mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <a
              href="#listings-grid"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.1em] shadow-md transition-all duration-200"
            >
              <span>BROWSE ACTIVE RESALES</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5] text-folio-goldInk" />
            </a>

            <Link
              href={secondaryAction.href}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-sm bg-folio-vaultSurface/85 hover:bg-folio-vault text-white border border-folio-vaultRule hover:border-folio-goldInk backdrop-blur-sm font-bold text-xs uppercase tracking-[0.1em] transition-colors duration-200"
            >
              {secondaryAction.icon}
              <span>{secondaryAction.label}</span>
            </Link>
          </div>

          {/* Inline Stakeholder Funnels (Franchisors & Consultants) */}
          <div className="hero-entrance-2 mt-6 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-y-2 gap-x-7 text-xs sm:text-sm text-folio-vaultMuted">
            <p>
              <span className="text-folio-goldInk font-bold">Franchisor?</span>{' '}
              <Link
                href="/franchisors"
                className="text-white hover:text-folio-goldInk font-semibold underline-offset-4 hover:underline inline-flex items-center gap-1 transition-colors"
              >
                <span>See our corporate transfer plans</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </p>
            <p>
              <span className="text-folio-goldInk font-bold">Franchise consultant?</span>{' '}
              <Link
                href="/consultants"
                className="text-white hover:text-folio-goldInk font-semibold underline-offset-4 hover:underline inline-flex items-center gap-1 transition-colors"
              >
                <span>Join our Co-Op Advisor Network</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Anchored 4-Column Authority KPI Strip (clean 2x2 stack on 390px mobile) */}
      <section
        aria-label="ResaleHub Marketplace Metrics"
        className="bg-folio-stone border-b border-folio-rule"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-folio-rule border-x border-folio-rule bg-folio-sheet/75 tabular-nums">
            {HERO_AUTHORITY_KPIS.map((stat) => (
              <div key={stat.label} className="px-4 py-5 sm:px-6 sm:py-6 text-center">
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-folio-seal tracking-tight">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-folio-ink">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-[11px] sm:text-xs text-folio-inkMuted leading-snug">
                  {stat.sub}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
