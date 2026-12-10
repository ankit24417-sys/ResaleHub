'use client';

import React, { useState } from 'react';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { PageHeader } from '@/components/common/PageHeader';
import {
  ShieldCheck,
  CheckCircle2,
  FileCheck,
  Send,
  TrendingUp,
} from 'lucide-react';

export default function FranchisorsPage() {
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    corporateEmail: '',
    franchiseBrand: '',
    unitCount: '50 - 200 Units',
    phone: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/inquiries/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit demo request.');
      }
      setDemoSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.message || 'Unable to reach advisory server.');
    } finally {
      setSubmitting(false);
    }
  };

  const workflowStages = [
    {
      step: '01',
      title: 'Automated Candidate Financial Screen',
      desc: 'Verify liquid capital ($150k+) and net worth criteria automatically against your brand standards before releasing confidential store units.',
    },
    {
      step: '02',
      title: 'Digital Discovery Day & Interview',
      desc: 'Schedule and record virtual discovery sessions directly inside the brand portal with integrated candidate evaluation scorecards.',
    },
    {
      step: '03',
      title: 'Franchisor Transfer Committee Signoff',
      desc: 'One-click executive voting and formal transfer approval memo issuance directly to buyer, seller, and legal counsel.',
    },
    {
      step: '04',
      title: 'Franchise Agreement & Lease Assignment',
      desc: 'Automated document distribution with DocuSign integration for new 10-year franchise agreements and commercial lease assumption riders.',
    },
    {
      step: '05',
      title: 'Mandatory Operator Training Tracking',
      desc: 'Track buyer progress through corporate operational academies, manager certifications, and POS system onboarding modules.',
    },
    {
      step: '06',
      title: 'Closing & Escrow Fee Disbursement',
      desc: 'Receive corporate transfer fees ($10,000 - $20,000) directly from escrow prior to final point-of-sale store license cutover.',
    },
  ];

  return (
    <div className="bg-folio-bone">
      {/* 1. Full-Viewport Clear Photo Hero */}
      <PageHeader
        fullHeight
        title="CORPORATE TRANSFER"
        highlightWord="MANAGEMENT"
        subtitle="Protect system-wide brand equity and eliminate dark store risk. Centralize candidate audits, transfer approvals, and fee collections in one automated portal."
        bgImageUrl="/assets/images/hero-franchisors-enterprise.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 sm:gap-4">
          <a
            href="#demo-form"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.1em] shadow-md transition-colors"
          >
            REQUEST CORPORATE DEMO
          </a>
          <a
            href="#workflow"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-folio-vault/80 hover:bg-folio-vault text-white border border-white/35 backdrop-blur-sm font-bold text-xs uppercase tracking-[0.1em] transition-colors"
          >
            VIEW TRANSFER PROTOCOL
          </a>
        </div>
      </PageHeader>

      {/* 2. Enterprise Governance Matrix */}
      <section
        id="brand-governance"
        className="scroll-mt-20 bg-folio-bone py-14 md:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 md:mb-10 pb-5 border-b border-folio-rule flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              WHY LEADING BRANDS PARTNER WITH{' '}
              <span className="text-folio-clearance">RESALEHUB</span>
            </h2>
            <p className="text-sm sm:text-base text-folio-inkSoft max-w-[54ch]">
              Franchise transfers are notoriously vulnerable to poor operator handoffs and unapproved sales. We bring order and strict compliance to the resale lifecycle.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="bg-atrium-card rounded-md border border-folio-rule shadow-sm grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-folio-rule overflow-hidden">
              <div className="p-6 sm:p-8 hover:bg-folio-bone transition-colors">
                <ShieldCheck className="w-5 h-5 text-folio-seal mb-4" />
                <h3 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight mb-2">
                  Zero Unqualified Operators
                </h3>
                <p className="text-sm text-folio-inkSoft leading-relaxed">
                  Every buyer must surpass your brand&apos;s specific liquidity, net worth, and criminal background standards before being presented for discovery interviews.
                </p>
              </div>

              <div className="p-6 sm:p-8 hover:bg-folio-bone transition-colors">
                <TrendingUp className="w-5 h-5 text-folio-clearance mb-4" />
                <h3 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight mb-2">
                  Royalty Continuity Preservation
                </h3>
                <p className="text-sm text-folio-inkSoft leading-relaxed">
                  Prevent revenue drops from tired or retiring franchisees. Transition underperforming stores to well-capitalized, growth-oriented multi-unit operators.
                </p>
              </div>

              <div className="p-6 sm:p-8 hover:bg-folio-bone transition-colors">
                <FileCheck className="w-5 h-5 text-folio-sapphire mb-4" />
                <h3 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight mb-2">
                  Remodel &amp; PIP Enforcement
                </h3>
                <p className="text-sm text-folio-inkSoft leading-relaxed">
                  Tie resale transfer approval to Property Improvement Plans (PIP) and mandatory equipment upgrades funded through buyer escrow deposits.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. 6-Stage Corporate Approval Pipeline (gap-px hairline matrix) */}
      <section
        id="workflow"
        className="scroll-mt-20 bg-folio-vault text-white py-14 md:py-20 border-y border-folio-goldBorder/35"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 md:mb-10 pb-5 border-b border-folio-vaultRule flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[-0.02em]">
              6-STAGE CORPORATE <span className="text-folio-goldInk">APPROVAL PIPELINE</span>
            </h2>
            <p className="text-sm sm:text-base text-folio-vaultMuted max-w-[52ch]">
              Maintain full audit trails for legal compliance and franchise disclosure alignment.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="bg-folio-vaultRule border border-folio-goldBorder/30 rounded-md grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden shadow-lg">
              {workflowStages.map((st) => (
                <div key={st.step} className="p-6 sm:p-7 bg-folio-vaultSurface hover:bg-[#162C5B] transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xl font-bold text-folio-goldInk tabular-nums">
                      Stage {st.step}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-white uppercase tracking-tight mb-2">
                    {st.title}
                  </h3>
                  <p className="text-sm text-folio-vaultMuted leading-relaxed">
                    {st.desc}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Demo Request Form */}
      <section
        id="demo-form"
        className="scroll-mt-20 py-14 md:py-20 bg-folio-bone"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="bg-atrium-card rounded-md p-6 sm:p-10 border border-folio-rule shadow-md">
            <div className="mb-8 pb-5 border-b border-folio-ruleMuted">
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-folio-ink uppercase tracking-[-0.02em]">
                REQUEST ENTERPRISE <span className="text-folio-clearance">PORTAL DEMO</span>
              </h2>
              <p className="text-sm text-folio-inkSoft mt-2">
                Discover how our team handles resales for 80+ national franchise brands.
              </p>
            </div>

            {demoSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-14 h-14 rounded-full bg-folio-clearanceSoft text-folio-clearance flex items-center justify-center mx-auto border border-folio-clearance/30">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-display font-extrabold text-xl text-folio-ink uppercase">
                  Demo Request Received
                </h3>
                <p className="text-sm text-folio-inkSoft max-w-md mx-auto">
                  Our Corporate Brand VP will contact you within 2 business hours to configure your staging portal and transfer fee schedules.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {submitError && (
                  <div className="p-3 rounded-sm bg-rose-50 border border-rose-300 text-rose-700 text-xs font-medium">
                    {submitError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="demo-name"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Your Name &amp; Title
                    </label>
                    <input
                      id="demo-name"
                      type="text"
                      required
                      placeholder="e.g. Sarah Jenkins (VP Franchise Development)"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="demo-email"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Corporate Email
                    </label>
                    <input
                      id="demo-email"
                      type="email"
                      required
                      placeholder="sarah@franchisebrand.com"
                      value={formData.corporateEmail}
                      onChange={(e) => setFormData({ ...formData, corporateEmail: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="demo-brand"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Franchise Brand Name
                    </label>
                    <input
                      id="demo-brand"
                      type="text"
                      required
                      placeholder="e.g. Jersey Subs, FitStudio, etc."
                      value={formData.franchiseBrand}
                      onChange={(e) => setFormData({ ...formData, franchiseBrand: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="demo-units"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      System Unit Count
                    </label>
                    <select
                      id="demo-units"
                      value={formData.unitCount}
                      onChange={(e) => setFormData({ ...formData, unitCount: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm font-medium text-folio-ink focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2 cursor-pointer"
                    >
                      <option value="25 - 50 Units">25 – 50 Operating Units</option>
                      <option value="50 - 200 Units">50 – 200 Operating Units</option>
                      <option value="200 - 500 Units">200 – 500 Operating Units</option>
                      <option value="500+ Units">500+ Units (Enterprise)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="demo-notes"
                    className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                  >
                    Specific Resale or Transfer Objectives
                  </label>
                  <textarea
                    id="demo-notes"
                    rows={3}
                    placeholder="Share details regarding your current resale pipeline or franchisee retirement programs..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] py-3.5 px-6 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>{submitting ? 'DISPATCHING REQUEST...' : 'SUBMIT DEMO REQUEST'}</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
