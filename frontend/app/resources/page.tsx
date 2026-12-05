'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/common/PageHeader';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { RainbowButton } from '@/registry/magicui/rainbow-button';
import { AuroraText } from '@/registry/magicui/aurora-text';
import {
  FileText,
  Download,
  BookOpen,
  Lock,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  FileSpreadsheet,
  ArrowRight,
} from 'lucide-react';

export default function ResourcesPage() {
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
      if (!res.ok) {
        throw new Error('Download failed.');
      }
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
    <div className="bg-slate-50">
      {/* 1. Hero Header */}
      <PageHeader
        fullHeight
        title="FRANCHISE RESALE"
        highlightWord="KNOWLEDGE CENTER"
        subtitle="Institutional research, proprietary valuation multiples, and legal documentation frameworks curated by senior franchise brokers and M&A attorneys."
        bgImageUrl="/assets/images/hero-resources-research.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 sm:gap-4">
          <RainbowButton asChild size="lg" className="w-full sm:w-auto">
            <a href="#resources-guides">
              BROWSE GUIDES &amp; REPORTS
            </a>
          </RainbowButton>
          <a
            href="#nda-terms"
            className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-center rounded-full bg-white/95 hover:bg-emerald-50 text-[#081028] border border-blue-100/90 font-extrabold text-xs uppercase tracking-widest shadow-lg shadow-blue-950/25 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-200"
          >
            VIEW NDA SPECIFICATION
          </a>
        </div>
      </PageHeader>

      {/* Download Alert Toast */}
      {downloadSuccess && (
        <div className="sticky top-20 sm:top-24 z-40 max-w-md mx-4 sm:mx-auto my-4 p-3.5 sm:p-4 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-2xl flex items-center justify-between animate-in fade-in">
          <span>{downloadSuccess}</span>
          <button onClick={() => setDownloadSuccess(null)} className="ml-2 font-black">
            ✕
          </button>
        </div>
      )}

      {/* 2. Downloadable Guides Grid */}
      <section
        id="resources-guides"
        className="scroll-mt-20 py-8 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <ScrollReveal direction="up">
          <div className="text-center max-w-3xl mx-auto mb-6 md:mb-16">
            <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 uppercase tracking-tight">
              DOWNLOADABLE GUIDES &amp; <AuroraText surface="light">M&amp;A REPORTS</AuroraText>
            </h2>
          </div>
        </ScrollReveal>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 no-scrollbar md:grid md:grid-cols-2 md:gap-6 lg:gap-8 md:mx-0 md:px-0 md:pb-0">
          {guides.map((g, idx) => (
            <ScrollReveal key={g.id} delayMs={(idx % 2) * 90} className="w-[82vw] max-w-[330px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
              <div className="h-full bg-white rounded-2xl p-5 md:p-8 border border-slate-200 shadow-xl flex flex-col justify-between hover:shadow-2xl transition-all">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {g.category}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">{g.size}</span>
                  </div>
                  <h3 className="font-black text-lg sm:text-xl text-slate-900 uppercase tracking-tight mb-2">
                    {g.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {g.desc}
                  </p>
                </div>

                <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400 font-medium">{g.reads}</span>
                  <button
                    type="button"
                    onClick={() => handleDownload(g.id, g.title)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-slate-950 hover:bg-emerald-600 text-white font-extrabold text-xs uppercase tracking-wider transition-colors shadow-md"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Download Guide</span>
                  </button>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 3. Sample Digital NDA Specification Section */}
      <section id="nda-terms" className="scroll-mt-20 py-8 md:py-20 bg-[#070a13] text-white border-y border-blue-950/60 relative overflow-hidden">
        <div id="vdr" className="scroll-mt-20" />
        <div className="absolute inset-0 bg-section-cobalt-gradient pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            <ScrollReveal direction="right" className="lg:col-span-6">
              <div className="space-y-6">
                <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight">
                  DIGITAL NON-DISCLOSURE{' '}
                  <AuroraText>AGREEMENT (NDA)</AuroraText>
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                  Every deal room on ResaleHub is protected by our standard v2.4 Franchise Resale Confidentiality Agreement. Binding liquidated damages, restrictive covenant non-solicits, and IP-verified digital execution prevent unauthorized leaks.
                </p>

                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                    <Lock className="w-4 h-4 text-emerald-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase">24-Month Non-Circumvention</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Prospective buyers agree not to approach franchise employees, landlords, or franchisors directly without broker representation.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase">Cryptographic Audit Trail</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Execution timestamps, IPv4/IPv6 addresses, and verified corporate identity fingerprints attached permanently to the contract.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Simulated NDA Contract Box */}
            <ScrollReveal direction="left" delayMs={100} className="lg:col-span-6">
              <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-2xl font-mono text-[11px] text-slate-300 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="font-bold text-emerald-400 uppercase tracking-widest text-xs">
                  FORM NDA-2026-FRANCHISE
                </span>
                <span className="text-slate-500">SECURE DRAFT</span>
              </div>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-2 custom-scrollbar text-slate-400 leading-relaxed font-sans text-xs">
                <p>
                  <strong className="text-white">1. Confidential Information:</strong> The term "Confidential Material" encompasses all financial statements, P&L schedules, customer volumes, franchisor Item 19 addenda, and lease terms disclosed via the ResaleHub Virtual Data Room.
                </p>
                <p>
                  <strong className="text-white">2. Non-Disclosure & Staff Protection:</strong> The Recipient shall not contact any employee, store manager, shift supervisor, landlord, or franchisor representative without prior written consent of ResaleHub.
                </p>
                <p>
                  <strong className="text-white">3. Liquidated Damages:</strong> Unauthorized disclosure resulting in employee disruption or franchisor lease termination shall subject the violating party to liquidated damages of up to $100,000 per violation plus legal fees.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-bold">Standard 1-Year Term</span>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full bg-emerald-500 text-slate-950 font-black uppercase text-[10px] tracking-wider"
                >
                  Execute with Account
                </Link>
              </div>
              </div>
            </ScrollReveal>

          </div>
        </div>
      </section>

      {/* 4. Resale Transfer FAQ */}
      <section id="faq" className="py-10 md:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up">
          <div className="text-center mb-6 md:mb-12">
            <h2 className="font-black text-3xl text-slate-900 uppercase tracking-tight">
              LEGAL TRANSFER <AuroraText surface="light">DOCUMENTATION FAQ</AuroraText>
            </h2>
          </div>
        </ScrollReveal>

        <div className="space-y-4">
          <ScrollReveal delayMs={0}>
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h4 className="font-bold text-sm text-slate-900 uppercase tracking-tight flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-500" />
                What is the difference between an Asset Sale and a Stock Sale in franchise resales?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Over 95% of franchise resales are structured as Asset Sales. The buyer creates a new operating LLC to acquire the store assets, inventory, and goodwill, while avoiding historical liabilities, tax liens, or labor claims of the seller's entity.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={80}>
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h4 className="font-bold text-sm text-slate-900 uppercase tracking-tight flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-500" />
                How is the commercial lease transferred during closing?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                The buyer executes a formal Lease Assignment and Assumption Agreement approved in writing by the landlord. Most landlords require personal credit scores of 680+ and 2 years of business tax returns before releasing the prior tenant's personal guarantee.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={160}>
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h4 className="font-bold text-sm text-slate-900 uppercase tracking-tight flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-500" />
                What role does Item 19 of the Franchisor FDD play?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Item 19 (Financial Performance Representations) of the brand's Franchise Disclosure Document outlines corporate system average unit volumes (AUV). Comparing the specific resale store's historical P&Ls against Item 19 benchmarks reveals whether the unit is outperforming or underperforming the brand average.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}

