import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, Award, FileText, Mail, Phone, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-folio-vault text-folio-vaultMuted border-t border-folio-goldBorder/35">
      {/* Top Value Assurance Ribbon */}
      <div className="border-b border-folio-vaultRule bg-folio-vaultSurface/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 text-left">
            <div className="flex items-start gap-3">
              <Lock className="w-4 h-4 text-folio-goldInk shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white">100% Blind Listings</p>
                <p className="text-xs text-folio-vaultMuted mt-0.5">
                  Zero brand or location leaks prior to signed NDA
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-folio-clearanceInk shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white">Vetted Buyers Only</p>
                <p className="text-xs text-folio-vaultMuted mt-0.5">
                  Audited net worth &amp; liquid capital pre-qualifications
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Award className="w-4 h-4 text-folio-goldInk shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white">Franchisor Aligned</p>
                <p className="text-xs text-folio-vaultMuted mt-0.5">
                  Direct integration with corporate brand transfer desks
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FileText className="w-4 h-4 text-folio-clearanceInk shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white">Bank-Grade VDR</p>
                <p className="text-xs text-folio-vaultMuted mt-0.5">
                  Full 3-year P&amp;L, lease, and asset schedules
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Brand Info & Direct Contact */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 md:py-12">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 md:gap-12">
          <div className="space-y-3 md:space-y-4 max-w-md">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <img
                src="/assets/images/logo.png?v=2"
                alt="ResaleHub Logo"
                width={26}
                height={26}
                className="w-[26px] h-[26px] object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
              />
              <span className="font-display font-extrabold text-[21px] tracking-[-0.02em] text-white leading-none whitespace-nowrap">
                Resale<span className="text-folio-goldInk">Hub</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-folio-vaultMuted">
              The premier institutional brokerage platform built for confidential franchise resales. Connecting verified buyers, motivated franchise owners, and corporate franchisors through structured Virtual Data Rooms and strict NDA enforcement.
            </p>
          </div>

          <div id="footer-contact" className="scroll-mt-24 space-y-2.5 text-sm text-folio-vaultMuted md:pt-1">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-folio-goldInk shrink-0" />
              <span>100 Wall Street, 24th Floor, New York, NY 10005</span>
            </div>
            <a
              href="tel:+18008407372"
              className="flex items-center gap-2.5 hover:text-folio-goldInk transition-colors"
            >
              <Phone className="w-4 h-4 text-folio-goldInk shrink-0" />
              <span>+1 (800) 840-RESALE (7372)</span>
            </a>
            <a
              href="mailto:advisory@resalehub.com"
              className="flex items-center gap-2.5 hover:text-folio-goldInk transition-colors"
            >
              <Mail className="w-4 h-4 text-folio-goldInk shrink-0" />
              <span>advisory@resalehub.com</span>
            </a>
          </div>
        </div>

        {/* Regulatory Disclaimers & Copyright */}
        <div className="mt-8 pt-6 md:mt-10 md:pt-8 border-t border-folio-vaultRule text-xs text-folio-vaultMuted space-y-4">
          <p className="leading-relaxed max-w-[75ch]">
            <strong className="text-white">Brokerage &amp; Compliance Disclaimer:</strong> ResaleHub is a specialized commercial M&amp;A marketing and transaction platform. All franchise listing summaries and teaser financials are provided by sellers and certified by third-party accountants. Prospective buyers must execute a binding Non-Disclosure Agreement (NDA) and conduct independent accounting, operational, and legal due diligence before making any purchase commitment. All brand trademarks (e.g. Jersey Mike&apos;s, Anytime Fitness, AAMCO) are the proprietary property of their respective franchisors.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-center sm:text-left">
            <p>© {new Date().getFullYear()} ResaleHub Technologies LLC / FranTransfer. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-6 gap-y-2 text-folio-vaultMuted">
              <Link href="/resources" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/resources" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/resources" className="hover:text-white transition-colors">Digital NDA Agreement</Link>
              <Link href="/resources#nda-terms" className="hover:text-white transition-colors">Security &amp; NDA Standards</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
