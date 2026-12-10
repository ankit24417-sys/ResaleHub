'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, ArrowRight, Calculator, Briefcase } from 'lucide-react';
import {
  useAuth,
  getWorkspaceHomeForRole,
  getWorkspaceLabelForRole,
} from '@/context/AuthContext';

/**
 * Full-bleed opening banner for ResaleHub with sovereign sapphire photographic scrim,
 * warm gold accent rule, crisp entrance choreography, and role-aware secondary action.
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
          href: '/seller/create',
          label: 'CREATE BLIND LISTING',
          icon: <Lock className="w-4 h-4 text-folio-goldInk shrink-0" />,
        };

  return (
    <section
      id="hero-top"
      className="relative overflow-hidden bg-folio-vault hero-viewport-height flex items-center border-b border-folio-goldBorder/35"
    >
      <img
        src="/assets/images/hero-landing.jpg"
        alt="Executive M&A conference hall overseeing metropolitan skyline"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-atrium-hero-scrim pointer-events-none" />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
        <h1 className="hero-entrance font-display font-extrabold text-[30px] sm:text-5xl lg:text-[56px] text-white uppercase tracking-[-0.03em] leading-[1.06] max-w-4xl mx-auto">
          THE INSTITUTIONAL PLATFORM FOR{' '}
          <span className="text-folio-clearanceInk">FRANCHISE RESALES</span>
        </h1>

        <div className="hero-entrance-1 w-14 h-[2px] bg-folio-goldInk mx-auto mt-5" />

        <p className="hero-entrance-1 mt-4 sm:mt-5 text-sm sm:text-lg text-[#EDF4FA] max-w-[60ch] mx-auto leading-relaxed font-normal">
          Buy and sell profitable, operating franchise units with absolute confidentiality.
          Protect your staff, customers, and franchisor relationships behind verified blind teasers and digital NDAs.
        </p>

        <div className="hero-entrance-2 mt-7 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <a
            href="#listings-grid"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.1em] shadow-md transition-all duration-200"
          >
            <span>BROWSE ACTIVE RESALES</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5] text-folio-goldInk" />
          </a>

          <Link
            href={secondaryAction.href}
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-sm bg-folio-vaultSurface/80 hover:bg-folio-vault text-white border border-folio-vaultRule hover:border-folio-goldInk backdrop-blur-sm font-bold text-xs uppercase tracking-[0.1em] transition-colors duration-200"
          >
            {secondaryAction.icon}
            <span>{secondaryAction.label}</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
