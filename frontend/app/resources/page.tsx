'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { PageHeader } from '@/components/common/PageHeader';
import { PageQuickNav } from '@/components/common/PageQuickNav';
import { useAuth } from '@/context/AuthContext';
import {
  Download,
  Lock,
  CheckCircle2,
  HelpCircle,
  X,
} from 'lucide-react';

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
    <div className="bg-folio-bone">
      {/* 1. Full-Viewport Clear Photo Masthead (Clean Hero without Reference Index) */}
      <PageHeader
        fullHeight
        title="FRANCHISE RESALE"
        highlightWord="KNOWLEDGE CENTER"
        subtitle="Institutional research, proprietary valuation multiples, and legal documentation frameworks curated by senior franchise brokers and M&A attorneys."
        bgImageUrl="/assets/images/hero-resources-research.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 sm:gap-4">
          <a
            href="#resources-guides"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.1em] shadow-md transition-colors"
          >
            BROWSE GUIDES &amp; REPORTS
          </a>
          <a
            href="#nda-terms"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-folio-vault/80 hover:bg-folio-vault text-white border border-white/35 backdrop-blur-sm font-bold text-xs uppercase tracking-[0.1em] transition-colors"
          >
            VIEW NDA SPECIFICATION
          </a>
        </div>
      </PageHeader>

      <PageQuickNav
        ariaLabel="Resource sections and specifications"
        items={[
          { label: 'Downloadable Guides & Reports', href: '#resources-guides' },
          { label: 'Digital NDA v2.4 Spec', href: '#nda-terms' },
          { label: 'Legal Transfer Documentation FAQ', href: '#faq' },
        ]}
      />

      {/* Download Toast */}
      {downloadSuccess && (
        <div className="sticky top-20 z-40 max-w-md mx-4 sm:mx-auto my-4 p-3.5 rounded-sm bg-atrium-twilight text-white border border-folio-clearanceInk font-bold text-xs shadow-lg flex items-center justify-between">
          <span>{downloadSuccess}</span>
          <button
            type="button"
            onClick={() => setDownloadSuccess(null)}
            aria-label="Dismiss notification"
            className="ml-3 text-folio-clearanceInk hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Downloadable Guides & Reports */}
      <section
        id="resources-guides"
        className="scroll-mt-20 bg-folio-bone py-14 md:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 md:mb-10 pb-5 border-b border-folio-rule">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              DOWNLOADABLE GUIDES &amp;{' '}
              <span className="text-folio-clearance">M&amp;A REPORTS</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {guides.map((g, idx) => (
              <ScrollReveal key={g.id} delayMs={Math.min(idx, 3) * 60}>
                <div className="h-full bg-atrium-card rounded-md p-6 sm:p-8 border border-folio-rule shadow-sm hover:border-folio-goldBorder/60 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider border ${
                          idx % 2 === 0
                            ? 'bg-folio-clearanceSoft text-folio-clearance border-folio-clearance/30'
                            : 'bg-folio-sealSoft text-folio-seal border-folio-goldBorder/40'
                        }`}
                      >
                        {g.category}
                      </span>
                      <span className="text-xs font-mono text-folio-inkMuted">{g.size}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-folio-ink uppercase tracking-tight mb-2">
                      {g.title}
                    </h3>
                    <p className="text-sm text-folio-inkSoft leading-relaxed">
                      {g.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-folio-ruleMuted flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs text-folio-inkMuted font-medium tabular-nums">{g.reads}</span>
                    <button
                      type="button"
                      onClick={() => handleDownload(g.id, g.title)}
                      className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-folio-vault hover:bg-folio-vaultSurface text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5 text-folio-goldInk shrink-0" />
                      <span>Download Guide</span>
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Sample Digital NDA Specification */}
      <section
        id="nda-terms"
        className="scroll-mt-20 bg-folio-vault text-white py-14 md:py-20 border-y border-folio-goldBorder/35"
      >
        <div id="vdr" className="scroll-mt-20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[-0.02em]">
                    DIGITAL NON-DISCLOSURE{' '}
                    <span className="text-folio-goldInk">AGREEMENT (NDA)</span>
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-folio-vaultMuted leading-relaxed">
                    Every deal room on ResaleHub is protected by our standard v2.4 Franchise Resale Confidentiality Agreement. Binding liquidated damages, restrictive covenant non-solicits, and IP-verified digital execution prevent unauthorized leaks.
                  </p>
                </div>

                <div className="bg-folio-vaultSurface/80 rounded-md border border-folio-vaultRule divide-y divide-folio-vaultRule overflow-hidden shadow-lg">
                  <div className="p-5 flex items-start gap-3">
                    <Lock className="w-4 h-4 text-folio-goldInk mt-1 shrink-0" />
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                        24-Month Non-Circumvention
                      </h3>
                      <p className="text-sm text-folio-vaultMuted mt-1">
                        Prospective buyers agree not to approach franchise employees, landlords, or franchisors directly without broker representation.
                      </p>
                    </div>
                  </div>

                  <div className="p-5 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-folio-clearanceInk mt-1 shrink-0" />
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                        Cryptographic Audit Trail
                      </h3>
                      <p className="text-sm text-folio-vaultMuted mt-1">
                        Execution timestamps, IPv4/IPv6 addresses, and verified corporate identity fingerprints attached permanently to the contract.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 bg-folio-vaultSurface/85 rounded-md p-6 sm:p-7 border border-folio-goldBorder/35 font-mono text-xs text-folio-vaultMuted space-y-4 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-folio-vaultRule">
                  <span className="font-bold text-folio-goldInk uppercase tracking-wider">
                    FORM NDA-2026-FRANCHISE
                  </span>
                  <span className="text-folio-vaultMuted">SECURE DRAFT</span>
                </div>
                <div className="space-y-4 text-folio-vaultMuted leading-relaxed font-sans text-sm">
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
                <div className="pt-4 border-t border-folio-vaultRule flex flex-wrap items-center justify-between gap-3 font-sans text-xs">
                  <span className="text-folio-goldInk font-bold uppercase tracking-wider">
                    Standard 1-Year Term
                  </span>
                  <Link
                    href={isAuthenticated ? '/#listings-grid' : '/login'}
                    className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-sm bg-atrium-cta text-white font-bold uppercase tracking-wider"
                  >
                    {isAuthenticated ? 'Open Active Deal Rooms' : 'Execute with Account'}
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Legal Transfer FAQ */}
      <section
        id="faq"
        className="scroll-mt-20 py-14 md:py-20 bg-folio-bone"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 pb-4 border-b border-folio-rule">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-folio-ink uppercase tracking-[-0.02em]">
              LEGAL TRANSFER <span className="text-folio-clearance">DOCUMENTATION FAQ</span>
            </h2>
          </div>

          <ScrollReveal direction="up">
            <div className="bg-atrium-card rounded-md border border-folio-rule divide-y divide-folio-rule overflow-hidden shadow-sm">
              <div className="p-6">
                <h3 className="font-bold text-sm sm:text-base text-folio-ink flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-folio-seal shrink-0" />
                  <span>What is the difference between an Asset Sale and a Stock Sale in franchise resales?</span>
                </h3>
                <p className="mt-2 text-sm text-folio-inkSoft leading-relaxed">
                  Over 95% of franchise resales are structured as Asset Sales. The buyer creates a new operating LLC to acquire the store assets, inventory, and goodwill, while avoiding historical liabilities, tax liens, or labor claims of the seller&apos;s entity.
                </p>
              </div>

              <div className="p-6">
                <h3 className="font-bold text-sm sm:text-base text-folio-ink flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-folio-clearance shrink-0" />
                  <span>How is the commercial lease transferred during closing?</span>
                </h3>
                <p className="mt-2 text-sm text-folio-inkSoft leading-relaxed">
                  The buyer executes a formal Lease Assignment and Assumption Agreement approved in writing by the landlord. Most landlords require personal credit scores of 680+ and 2 years of business tax returns before releasing the prior tenant&apos;s personal guarantee.
                </p>
              </div>

              <div className="p-6">
                <h3 className="font-bold text-sm sm:text-base text-folio-ink flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-folio-sapphire shrink-0" />
                  <span>What role does Item 19 of the Franchisor FDD play?</span>
                </h3>
                <p className="mt-2 text-sm text-folio-inkSoft leading-relaxed">
                  Item 19 (Financial Performance Representations) of the brand&apos;s Franchise Disclosure Document outlines corporate system average unit volumes (AUV). Comparing the specific resale store&apos;s historical P&amp;Ls against Item 19 benchmarks reveals whether the unit is outperforming or underperforming the brand average.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
