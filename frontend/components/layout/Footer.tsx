import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, Award, FileText, ExternalLink, Mail, Phone, MapPin } from 'lucide-react';
import { ScrollReveal } from '@/components/common/ScrollReveal';

export const Footer = () => {
  return (
    <footer className="bg-[#070a13] text-slate-300 border-t border-blue-950/60">
      {/* Top Value Assurance Ribbon */}
      <div className="border-b border-blue-950/60 bg-[#0b132b]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 text-left">
            <ScrollReveal delayMs={0}>
              <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 justify-start">
                <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <p className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-white">100% Blind Listings</p>
                  <p className="text-[10px] sm:text-[11px] text-slate-400">Zero brand or location leaks prior to signed NDA</p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={75}>
              <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 justify-start">
                <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <p className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-white">Vetted Buyers Only</p>
                  <p className="text-[10px] sm:text-[11px] text-slate-400">Audited net worth & liquid capital pre-qualifications</p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={150}>
              <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 justify-start">
                <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <Award className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <p className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-white">Franchisor Aligned</p>
                  <p className="text-[10px] sm:text-[11px] text-slate-400">Direct integration with corporate brand transfer desks</p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={225}>
              <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 justify-start">
                <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <p className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-white">Bank-Grade VDR</p>
                  <p className="text-[10px] sm:text-[11px] text-slate-400">Full 3-year P&L, lease, and asset schedules</p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Brand Info & Direct Contact */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <ScrollReveal direction="up" delayMs={60}>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 md:gap-12">
          
            {/* Brand Info & Mission */}
            <div className="space-y-3 md:space-y-4 max-w-md">
              <Link href="/" className="inline-flex items-center gap-2.5 group">
                <img
                  src="/assets/images/logo.png"
                  alt="ResaleHub Logo"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
                />
                <span className="font-semibold text-[22px] tracking-[-0.02em] text-white leading-none whitespace-nowrap antialiased translate-y-[0.5px]">
                  ResaleHub
                </span>
              </Link>
              <p className="text-xs leading-relaxed text-slate-400">
                The premier institutional brokerage platform built for confidential franchise resales. Connecting verified buyers, motivated franchise owners, and corporate franchisors through structured Virtual Data Rooms and strict NDA enforcement.
              </p>
            </div>

            {/* Direct Advisory Contact */}
            <div id="footer-contact" className="scroll-mt-24 space-y-2.5 text-xs text-slate-400 md:pt-1">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>100 Wall Street, 24th Floor, New York, NY 10005</span>
              </div>
              <a
                href="tel:+18008407372"
                className="flex items-center gap-2.5 hover:text-emerald-400 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>+1 (800) 840-RESALE (7372)</span>
              </a>
              <a
                href="mailto:advisory@resalehub.com"
                className="flex items-center gap-2.5 hover:text-emerald-400 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>advisory@resalehub.com</span>
              </a>
            </div>

          </div>
        </ScrollReveal>

        {/* Regulatory Disclaimers & Copyright */}
        <div className="mt-8 pt-6 md:mt-10 md:pt-8 border-t border-blue-950/60 text-[11px] text-slate-500 space-y-4">
          <p className="leading-relaxed">
            <strong className="text-slate-400">Brokerage & Compliance Disclaimer:</strong> ResaleHub is a specialized commercial M&A marketing and transaction platform. All franchise listing summaries and teaser financials are provided by sellers and certified by third-party accountants. Prospective buyers must execute a binding Non-Disclosure Agreement (NDA) and conduct independent accounting, operational, and legal due diligence before making any purchase commitment. All brand trademarks (e.g. Jersey Mike's, Anytime Fitness, AAMCO) are the proprietary property of their respective franchisors.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-center sm:text-left">
            <p>© {new Date().getFullYear()} ResaleHub Technologies LLC / FranTransfer. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-6 gap-y-2 text-slate-400">
              <Link href="/resources" className="hover:text-emerald-400">Privacy Policy</Link>
              <Link href="/resources" className="hover:text-emerald-400">Terms of Service</Link>
              <Link href="/resources" className="hover:text-emerald-400">Digital NDA Agreement</Link>
              <Link href="/resources#nda-terms" className="hover:text-emerald-400">Security &amp; NDA Standards</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

