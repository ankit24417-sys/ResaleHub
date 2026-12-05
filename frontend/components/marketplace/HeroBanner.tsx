'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Lock, ArrowRight, Building, CheckCircle2, TrendingUp } from 'lucide-react';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { RainbowButton } from '@/registry/magicui/rainbow-button';
import { AuroraText } from '@/registry/magicui/aurora-text';

export const HeroBanner = () => {
  return (
    <section className="relative bg-[#070a13] overflow-hidden pt-8 pb-12 sm:pt-10 sm:pb-16 md:pt-12 md:pb-32">
      {/* Background Local Asset Container with Luminosity Blend & Gradient */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity transform scale-105"
        style={{
          backgroundImage: "url('/assets/images/hero-landing.jpg')",
        }}
      />
      <div className="absolute inset-0 bg-landing-hero-gradient pointer-events-none" />

      {/* Decorative Grid Lines faded softly before bottom horizon */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b0a_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:linear-gradient(to_bottom,black_55%,transparent_95%)] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Main Headline with Montserrat Hierarchy & Emerald-Cyan Gradient Anchor */}
        <h1 className="font-black text-[26px] sm:text-5xl md:text-6xl lg:text-7xl text-white uppercase tracking-tight leading-[1.12] sm:leading-[1.08] max-w-5xl mx-auto break-words">
          THE INSTITUTIONAL PLATFORM FOR{' '}
          <AuroraText>FRANCHISE RESALES</AuroraText>
        </h1>

        {/* Subtitle */}
        <p className="mt-3 md:mt-6 text-sm sm:text-lg md:text-xl text-blue-50/90 max-w-3xl mx-auto font-medium leading-relaxed">
          Buy and sell profitable, operating franchise units with absolute confidentiality.
          Protect your staff, customers, and franchisor relationships behind verified blind teasers and digital NDAs.
        </p>

        {/* Primary CTA Buttons */}
        <div className="mt-6 md:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <RainbowButton asChild size="lg" className="w-full sm:w-auto">
            <a href="#listings-grid">
              <span>BROWSE ACTIVE RESALES</span>
              <ArrowRight className="w-4 h-4 stroke-[3] text-emerald-400" />
            </a>
          </RainbowButton>

          <Link
            href="/seller/create"
            className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-white/95 hover:bg-emerald-50 text-[#081028] border border-blue-100/90 font-extrabold text-xs uppercase tracking-widest shadow-lg shadow-blue-950/25 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-200"
          >
            <Lock className="w-4 h-4 text-emerald-600" />
            CREATE BLIND LISTING
          </Link>
        </div>

        {/* Executive Metric Cards Ribbon */}
        <div className="mt-7 md:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 max-w-5xl mx-auto text-left">
          <ScrollReveal delayMs={0} className="h-full">
            <div className="h-full p-3 md:p-5 rounded-2xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-xl shadow-blue-950/30">
              <div className="flex items-center gap-1.5 md:gap-2 text-emerald-400 mb-1">
                <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-slate-400">Transaction Volume</span>
              </div>
              <p className="font-black text-lg sm:text-2xl md:text-3xl text-white tracking-tight">$140M+</p>
              <p className="text-[10px] md:text-[11px] text-slate-400 mt-0.5 md:mt-1">Multi-unit & single-unit transferred</p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={80} className="h-full">
            <div className="h-full p-3 md:p-5 rounded-2xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-xl shadow-blue-950/30">
              <div className="flex items-center gap-1.5 md:gap-2 text-emerald-400 mb-1">
                <Lock className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-slate-400">Confidentiality</span>
              </div>
              <p className="font-black text-lg sm:text-2xl md:text-3xl text-white tracking-tight">100%</p>
              <p className="text-[10px] md:text-[11px] text-slate-400 mt-0.5 md:mt-1">Strict blind teaser gating protocol</p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={160} className="h-full">
            <div className="h-full p-3 md:p-5 rounded-2xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-xl shadow-blue-950/30">
              <div className="flex items-center gap-1.5 md:gap-2 text-emerald-400 mb-1">
                <Shield className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-slate-400">Qualified Buyers</span>
              </div>
              <p className="font-black text-lg sm:text-2xl md:text-3xl text-white tracking-tight">1,250+</p>
              <p className="text-[10px] md:text-[11px] text-slate-400 mt-0.5 md:mt-1">Audited liquidity & net worth</p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={240} className="h-full">
            <div className="h-full p-3 md:p-5 rounded-2xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-xl shadow-blue-950/30">
              <div className="flex items-center gap-1.5 md:gap-2 text-emerald-400 mb-1">
                <Building className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-slate-400">Speed to Escrow</span>
              </div>
              <p className="font-black text-lg sm:text-2xl md:text-3xl text-white tracking-tight">64 Days</p>
              <p className="text-[10px] md:text-[11px] text-slate-400 mt-0.5 md:mt-1">Average NDA to definitive LOI</p>
            </div>
          </ScrollReveal>
        </div>

      </div>
    </section>
  );
};

