import React from 'react';
import Link from 'next/link';
import { FeedbackFooterButton } from '@/components/feedback/FeedbackModal';

export const Footer = () => {
  return (
    <footer id="contact" className="bg-slate-950 text-slate-400 pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10">
          <div className="bg-slate-950 p-6">
            <p className="font-heading text-sm font-semibold text-white">100% Blind Listings</p>
            <p className="mt-1 text-xs">Zero brand or location leaks prior to signed NDA</p>
          </div>
          <div className="bg-slate-950 p-6">
            <p className="font-heading text-sm font-semibold text-white">Vetted Buyers Only</p>
            <p className="mt-1 text-xs">Verified net worth and liquid capital</p>
          </div>
          <div className="bg-slate-950 p-6">
            <p className="font-heading text-sm font-semibold text-white">Franchisor Aligned</p>
            <p className="mt-1 text-xs">Direct integration with corporate transfer teams</p>
          </div>
          <div className="bg-slate-950 p-6">
            <p className="font-heading text-sm font-semibold text-white">Bank Grade VDR</p>
            <p className="mt-1 text-xs">Full P&amp;L files, lease and seller financials</p>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6">
            <Link href="/" aria-label="ResaleHub home" className="inline-flex items-center gap-3">
              <img
                src="/assets/images/logo.png?v=2"
                alt="ResaleHub"
                width={48}
                height={48}
                className="h-12 w-12 object-contain"
              />
              <span className="font-heading text-xl font-semibold tracking-tight text-white">
                Resale<span className="text-amber-400">Hub</span>
              </span>
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed">
              The premier institutional franchise brokerage platform built for confidential
              franchise resales. Connecting verified buyers, motivated franchise owners, and
              corporate franchisors through structured Virtual Data Rooms and strict NDA
              enforcement.
            </p>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-3 text-sm lg:items-end">
            <p>100 Wall Street, 20th Floor, New York, NY 10005</p>
            <a
              href="tel:+18888407372"
              className="text-white hover:text-amber-300 transition-colors"
            >
              +1 (888) 840-RESALE
            </a>
            <a
              href="mailto:advisor@resalehub.com"
              className="text-white hover:text-amber-300 transition-colors"
            >
              advisor@resalehub.com
            </a>
          </div>
        </div>

        <p className="mt-12 border-t border-white/10 pt-8 text-xs leading-relaxed text-slate-500">
          Brokerage and Compliance Disclaimer: ResaleHub is a specialized commercial M&amp;A
          marketing and transaction platform. All franchise listing summaries and teaser
          financials are provided by sellers and qualified by third-party accountants. Prospective
          buyers must execute a binding Non-Disclosure Agreement and conduct independent legal,
          accounting and operational due diligence before making any purchase commitment. All
          brand trademarks remain the property of their respective owners.
        </p>

        <div className="mt-8 flex flex-col md:flex-row justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} ResaleHub Technologies LLC. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact Advisory
            </Link>
            <FeedbackFooterButton />
            <Link href="/#top" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/#top" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/resources#nda-terms" className="hover:text-white transition-colors">
              Digital NDA Agreement
            </Link>
            <Link href="/resources#nda-terms" className="hover:text-white transition-colors">
              Security and NDA Standards
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
