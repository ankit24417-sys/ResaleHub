'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Lock, ArrowRight, Building, CheckCircle2, TrendingUp } from 'lucide-react';
import { ScrollReveal } from '@/components/common/ScrollReveal';

export const HeroBanner = () => {
  return (
    <section className="relative bg-[#070a13] overflow-hidden pt-10 pb-20 sm:pt-12 sm:pb-24 md:pb-32">
      {/* Background Local Asset Container with Luminosity Blend & Gradient */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity transform scale-105"
        style={{
          backgroundImage: "url('/assets/images/hero-landing.jpg')",
        }}
      />
      <div className="absolute inset-0 bg-landing-hero-gradient pointer-events-none" />

      {/* Decorative Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b0a_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0a_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Main Headline with Montserrat Hierarchy & Emerald-Cyan Gradient Anchor */}
        <h1 className="font-black text-[26px] sm:text-5xl md:text-6xl lg:text-7xl text-white uppercase tracking-tight leading-[1.12] sm:leading-[1.08] max-w-5xl mx-auto break-words">
          THE INSTITUTIONAL PLATFORM FOR{' '}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            FRANCHISE RESALES
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-4 sm:mt-6 text-sm sm:text-lg md:text-xl text-blue-50/90 max-w-3xl mx-auto font-medium leading-relaxed">
          Buy and sell profitable, operating franchise units with absolute confidentiality.
          Protect your staff, customers, and franchisor relationships behind verified blind teasers and digital NDAs.
        </p>

        {/* Primary CTA Buttons */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <a
            href="#listings-grid"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-xs uppercase tracking-widest shadow-xl shadow-teal-500/25 hover:shadow-cyan-400/35 transition-all duration-200 hover:-translate-y-0.5"
          >
            BROWSE ACTIVE RESALES
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </a>

          <Link
            href="/seller/create"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-extrabold text-xs uppercase tracking-widest shadow-lg hover:border-slate-500 transition-all duration-200"
          >
            <Lock className="w-4 h-4 text-emerald-400" />
            CREATE BLIND LISTING
          </Link>
        </div>

        {/* Executive Metric Cards Ribbon */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto text-left">
          <ScrollReveal delayMs={0} className="h-full">
            <div className="h-full p-3.5 sm:p-5 rounded-2xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-xl shadow-blue-950/30">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-slate-400">Transaction Volume</span>
              </div>
              <p className="font-black text-xl sm:text-3xl text-white tracking-tight">$140M+</p>
              <p className="text-[11px] text-slate-400 mt-1">Multi-unit & single-unit transferred</p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={80} className="h-full">
            <div className="h-full p-3.5 sm:p-5 rounded-2xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-xl shadow-blue-950/30">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">
                <Lock className="w-4 h-4 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-slate-400">Confidentiality</span>
              </div>
              <p className="font-black text-xl sm:text-3xl text-white tracking-tight">100%</p>
              <p className="text-[11px] text-slate-400 mt-1">Strict blind teaser gating protocol</p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={160} className="h-full">
            <div className="h-full p-3.5 sm:p-5 rounded-2xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-xl shadow-blue-950/30">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">
                <Shield className="w-4 h-4 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-slate-400">Qualified Buyers</span>
              </div>
              <p className="font-black text-xl sm:text-3xl text-white tracking-tight">1,250+</p>
              <p className="text-[11px] text-slate-400 mt-1">Audited liquidity & net worth</p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={240} className="h-full">
            <div className="h-full p-3.5 sm:p-5 rounded-2xl bg-[#081028]/90 border border-blue-300/20 backdrop-blur-md shadow-xl shadow-blue-950/30">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">
                <Building className="w-4 h-4 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-slate-400">Speed to Escrow</span>
              </div>
              <p className="font-black text-xl sm:text-3xl text-white tracking-tight">64 Days</p>
              <p className="text-[11px] text-slate-400 mt-1">Average NDA to definitive LOI</p>
            </div>
          </ScrollReveal>
        </div>

      </div>
    </section>
  );
};

