'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Download, Lock, CheckCircle2, X } from 'lucide-react';

export default function ResourcesPage() {
  const { isAuthenticated } = useAuth();
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const guides = [
    {
      id: 'valuation-report',
      title: '2026 North American Franchise Resale Multiples Report',
      category: 'M&A Market Valuation',
      desc: 'Comprehensive analysis of 650+ franchise transactions across QSR, fitness, auto, and home services. Multiple benchmarks by brand tier and geographic region.',
      size: '4.8 MB PDF',
      reads: '1,420 Downloads',
    },
    {
      id: 'due-diligence-playbook',
      title: 'Institutional Franchise Buyer Due Diligence Playbook',
      category: 'Buyer Guide',
      desc: 'The essential 45-point audit checklist covering P&L normalization, POS transaction logs, mystery shopper audits, and royalty calculations.',
      size: '3.2 MB PDF',
      reads: '2,150 Downloads',
    },
    {
      id: 'sba-financing-guide',
      title: 'SBA 7(a) & 504 Franchise Acquisition Financing Guide',
      category: 'Lending & Capital',
      desc: 'How to structure franchise resale acquisitions with 10% equity down. Preferred lender benchmarks, DSCR ratios, and working capital buffers.',
      size: '2.9 MB PDF',
      reads: '980 Downloads',
    },
    {
      id: 'seller-exit-strategy',
      title: 'The Confidential Seller Exit Strategy & Tax Optimization',
      category: 'Seller Advisory',
      desc: 'Asset sale vs stock sale considerations, section 1060 purchase price allocation, and avoiding unauthorized landlord lease assignment defaults.',
      size: '3.5 MB PDF',
      reads: '1,120 Downloads',
    },
  ];

  const handleDownload = async (guideId: string, title: string) => {
    try {
      const res = await fetch(`/api/resources/download/${guideId}`);
      if (!res.ok) throw new Error('Download failed.');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ResaleHub-${guideId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setDownloadSuccess(`Downloaded "${title}". Check your downloads.`);
      setTimeout(() => setDownloadSuccess(null), 4000);
    } catch {
      setDownloadSuccess(`Unable to download "${title}". Please try again.`);
      setTimeout(() => setDownloadSuccess(null), 4000);
    }
  };

  return (
    <div className="bg-stone-50 text-slate-900">
      {/* 1. Dark Photographic Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-14 lg:py-20">
        <img
          src="/assets/images/hero-resources-research.jpg"
          alt="Institutional franchise research and M&A documentation library"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="rh-hero-veil absolute inset-0" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
              Research &amp; Legal Standards
            </p>
            <h1 className="font-heading mt-7 text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight break-words">
              Franchise resale{' '}
              <span className="text-amber-400">knowledge center</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-300 leading-relaxed">
              Institutional research, proprietary valuation multiples, and legal documentation frameworks curated by senior franchise brokers and M&amp;A attorneys.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row flex-wrap gap-3">
              <a
                href="#resources-guides"
                className="rh-press inline-flex items-center justify-center rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                Browse Guides &amp; Reports
              </a>
              <a
                href="#nda-terms"
                className="rh-press inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/10 transition-colors"
              >
                View NDA Specification
              </a>
            </div>
          </div>
        </div>
      </section>

      {downloadSuccess && (
        <div className="sticky top-20 z-40 max-w-md mx-5 sm:mx-auto my-4 p-4 rounded-2xl bg-slate-950 text-white border border-amber-400/40 text-xs font-medium shadow-xl flex items-center justify-between">
          <span>{downloadSuccess}</span>
          <button
            type="button"
            onClick={() => setDownloadSuccess(null)}
            aria-label="Dismiss notification"
            className="ml-3 text-amber-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Downloadable Guides & Reports */}
      <section id="resources-guides" className="scroll-mt-20 py-14 lg:py-20 bg-stone-50">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
              Downloads
            </p>
            <h2 className="font-heading rh-rise mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight">
              Downloadable guides &amp;{' '}
              <span className="text-amber-600">M&amp;A reports</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {guides.map((g) => (
              <div
                key={g.id}
                className="rounded-3xl p-7 sm:p-8 border border-slate-200 bg-white shadow-sm flex flex-col justify-between hover:border-amber-300 transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800">
                      {g.category}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{g.size}</span>
                  </div>
                  <h3 className="font-heading font-semibold text-xl text-slate-900 mb-2">
                    {g.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{g.desc}</p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 font-medium tabular-nums">
                    {g.reads}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownload(g.id, g.title)}
                    className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
                  >
                    <Download className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Download Guide</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Digital NDA Specification */}
      <section
        id="nda-terms"
        className="scroll-mt-20 bg-slate-950 text-white py-14 lg:py-20"
      >
        <div id="vdr" className="scroll-mt-20" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                Standard v2.4 Spec
              </p>
              <h2 className="font-heading mt-4 text-3xl sm:text-4xl font-semibold tracking-tight">
                Digital Non-Disclosure{' '}
                <span className="text-amber-400">Agreement (NDA)</span>
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                Every deal room on ResaleHub is protected by our standard v2.4 Franchise Resale Confidentiality Agreement. Binding liquidated damages, restrictive covenant non-solicits, and IP-verified digital execution prevent unauthorized leaks.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 divide-y divide-white/10 overflow-hidden">
              <div className="p-6 flex items-start gap-3">
                <Lock className="w-4 h-4 text-amber-300 mt-1 shrink-0" />
                <div>
                  <h3 className="font-heading text-sm font-semibold text-white">
                    24-Month Non-Circumvention
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Prospective buyers agree not to approach franchise employees, landlords, or franchisors directly without broker representation.
                  </p>
                </div>
              </div>

              <div className="p-6 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 mt-1 shrink-0" />
                <div>
                  <h3 className="font-heading text-sm font-semibold text-white">
                    Cryptographic Audit Trail
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Execution timestamps, IPv4/IPv6 addresses, and verified corporate identity fingerprints attached permanently to the contract.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-white/15 bg-white/[0.04] p-7 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="font-mono text-xs uppercase tracking-wider text-amber-300">
                FORM NDA-2026-FRANCHISE
              </span>
              <span className="font-mono text-xs text-slate-400">SECURE DRAFT</span>
            </div>

            <div className="space-y-4 text-slate-300 leading-relaxed text-sm">
              <p>
                <strong className="text-white">1. Confidential Information:</strong> The term &quot;Confidential Material&quot; encompasses all financial statements, P&amp;L schedules, customer volumes, franchisor Item 19 addenda, and lease terms disclosed via the ResaleHub Virtual Data Room.
              </p>
              <p>
                <strong className="text-white">2. Non-Disclosure &amp; Staff Protection:</strong> The Recipient shall not contact any employee, store manager, shift supervisor, landlord, or franchisor representative without prior written consent of ResaleHub.
              </p>
              <p>
                <strong className="text-white">3. Liquidated Damages:</strong> Unauthorized disclosure resulting in employee disruption or franchisor lease termination shall subject the violating party to liquidated damages of up to $100,000 per violation plus legal fees.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-mono uppercase tracking-wider text-amber-300">
                Standard 1-Year Term
              </span>
              <Link
                href={isAuthenticated ? '/#listings' : '/login'}
                className="rh-press inline-flex items-center justify-center rounded-full bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                {isAuthenticated ? 'Open Active Deal Rooms' : 'Execute with Account'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Legal Transfer FAQ */}
      <section id="faq" className="scroll-mt-20 py-14 lg:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
              Legal &amp; Tax Reference
            </p>
            <h2 className="font-heading rh-rise mt-4 text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              Legal transfer <span className="text-amber-600">documentation FAQ</span>
            </h2>
            <p className="mt-5 leading-relaxed text-slate-600">
              Key asset purchase, commercial lease assignment, and FDD Item 19 diligence checkpoints reviewed prior to closing.
            </p>
          </div>

          <div className="lg:col-span-8 flex flex-col divide-y divide-slate-200 border-y border-slate-200">
            <details className="rh-faq group py-6" open>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6">
                <span className="font-heading text-lg font-medium text-slate-900">
                  What is the difference between an Asset Sale and a Stock Sale in franchise resales?
                </span>
                <svg className="rh-faq-icon mt-1 h-5 w-5 shrink-0 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </summary>
              <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
                Over 95% of franchise resales are structured as Asset Sales. The buyer creates a new operating LLC to acquire the store assets, inventory, and goodwill, while avoiding historical liabilities, tax liens, or labor claims of the seller&apos;s entity.
              </p>
            </details>

            <details className="rh-faq group py-6">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6">
                <span className="font-heading text-lg font-medium text-slate-900">
                  How is the commercial lease transferred during closing?
                </span>
                <svg className="rh-faq-icon mt-1 h-5 w-5 shrink-0 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </summary>
              <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
                The buyer executes a formal Lease Assignment and Assumption Agreement approved in writing by the landlord. Most landlords require personal credit scores of 680+ and 2 years of business tax returns before releasing the prior tenant&apos;s personal guarantee.
              </p>
            </details>

            <details className="rh-faq group py-6">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6">
                <span className="font-heading text-lg font-medium text-slate-900">
                  What role does Item 19 of the Franchisor FDD play?
                </span>
                <svg className="rh-faq-icon mt-1 h-5 w-5 shrink-0 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </summary>
              <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
                Item 19 (Financial Performance Representations) of the brand&apos;s Franchise Disclosure Document outlines corporate system average unit volumes (AUV). Comparing the specific resale store&apos;s historical P&amp;Ls against Item 19 benchmarks reveals whether the unit is outperforming or underperforming the brand average.
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
