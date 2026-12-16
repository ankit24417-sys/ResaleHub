'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { PageHeader } from '@/components/common/PageHeader';
import { PageQuickNav } from '@/components/common/PageQuickNav';
import {
  CheckCircle2,
  Handshake,
  Send,
  ShieldCheck,
  Award,
  ArrowRight,
} from 'lucide-react';

export default function ConsultantsPage() {
  const [registered, setRegistered] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    firm: '',
    email: '',
    phone: '',
    experienceYears: '5 - 10 Years',
    specialty: 'Food & QSR',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/inquiries/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to register advisor application.');
      }
      setRegistered(true);
    } catch (err: any) {
      setSubmitError(err.message || 'Unable to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-folio-bone">
      {/* 1. Full-Viewport Clear Photo Hero */}
      <PageHeader
        fullHeight
        title="BROKER & CONSULTANT"
        highlightWord="PARTNERSHIPS"
        subtitle="Monetize your buyer and seller relationships. Join North America's premier franchise co-broker network with protected 50/50 commission splits and deal room infrastructure."
        bgImageUrl="/assets/images/hero-consultants-advisory.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 sm:gap-4">
          <a
            href="#register"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.1em] shadow-md transition-colors"
          >
            REGISTER AS ADVISOR
          </a>
          <a
            href="#splits"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-folio-vault/80 hover:bg-folio-vault text-white border border-white/35 backdrop-blur-sm font-bold text-xs uppercase tracking-[0.1em] transition-colors"
          >
            COMMISSION SPLIT SCHEDULE
          </a>
        </div>
      </PageHeader>

      <PageQuickNav
        ariaLabel="Consultant sections and portal"
        items={[
          { label: 'M&A Broker Co-Op Network', href: '#coop-model' },
          { label: 'Commission Split Structure', href: '#splits' },
          { label: 'Register as Advisor', href: '#register' },
          { label: 'Advisor Co-Op Portal', href: '/consultant/dashboard', accent: true },
        ]}
      />

      {/* 2. Co-Brokerage Value Props */}
      <section
        id="coop-model"
        className="scroll-mt-20 py-14 md:py-20 bg-folio-bone"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 md:mb-10 pb-5 border-b border-folio-rule flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              WHY M&amp;A BROKERS CO-BROKE WITH{' '}
              <span className="text-folio-clearance">RESALEHUB</span>
            </h2>
            <p className="text-sm sm:text-base text-folio-inkSoft max-w-[54ch]">
              We supply the buyer flow, certified P&amp;L packaging, and franchisor brand relationships so you close more deals with higher predictability.
            </p>
          </div>

          <ScrollReveal direction="up">
            <div className="bg-atrium-card rounded-md border border-folio-rule shadow-sm grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-folio-rule overflow-hidden">
              <div className="p-6 sm:p-8 hover:bg-folio-bone transition-colors">
                <Handshake className="w-5 h-5 text-folio-seal mb-4" />
                <h3 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight mb-2">
                  Guaranteed 50/50 Splits
                </h3>
                <p className="text-sm text-folio-inkSoft leading-relaxed">
                  When you bring a pre-qualified buyer to an active ResaleHub listing, or refer a franchise seller into our studio, your 50% commission is legally protected in escrow.
                </p>
              </div>

              <div className="p-6 sm:p-8 hover:bg-folio-bone transition-colors">
                <ShieldCheck className="w-5 h-5 text-folio-clearance mb-4" />
                <h3 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight mb-2">
                  Protected Buyer Non-Circumvent
                </h3>
                <p className="text-sm text-folio-inkSoft leading-relaxed">
                  Register your prospective buyers with 12-month client exclusivity across all inventory in our network.
                </p>
              </div>

              <div className="p-6 sm:p-8 hover:bg-folio-bone transition-colors">
                <Award className="w-5 h-5 text-folio-sapphire mb-4" />
                <h3 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight mb-2">
                  Turnkey Virtual Data Rooms
                </h3>
                <p className="text-sm text-folio-inkSoft leading-relaxed">
                  Stop chasing tax returns and lease amendments. Our analyst team creates institutional VDR dossiers ready for immediate SBA lender underwriting.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Commission Split Comparison Schedule */}
      <section
        id="splits"
        className="scroll-mt-20 py-14 md:py-20 bg-folio-sheet border-y border-folio-rule"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 pb-4 border-b border-folio-rule">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-folio-ink uppercase tracking-[-0.02em]">
              COMMISSION SPLIT <span className="text-folio-clearance">STRUCTURE</span>
            </h2>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-4">
            {[
              {
                val: '$500,000 – $1,000,000',
                fee: '10.0% ($50k – $100k)',
                coop: '$25,000 – $50,000',
                escrow: 'Direct Wire at Closing',
              },
              {
                val: '$1,000,000 – $2,500,000',
                fee: '8.0% ($80k – $200k)',
                coop: '$40,000 – $100,000',
                escrow: 'Direct Wire at Closing',
              },
              {
                val: '$2,500,000+ (Multi-Unit)',
                fee: '6.0% – 7.0%',
                coop: '$75,000 – $250,000+',
                escrow: 'Direct Wire at Closing',
              },
            ].map((row) => (
              <div
                key={row.val}
                className="bg-atrium-card rounded-md border border-folio-rule p-5 space-y-3 tabular-nums shadow-sm"
              >
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                    Transaction Enterprise Value
                  </span>
                  <p className="font-display font-bold text-base text-folio-ink mt-0.5">{row.val}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-folio-ruleMuted text-xs">
                  <div>
                    <span className="text-folio-inkMuted font-bold uppercase block">Total Success Fee</span>
                    <span className="font-semibold text-folio-ink mt-0.5 block">{row.fee}</span>
                  </div>
                  <div>
                    <span className="text-folio-inkMuted font-bold uppercase block">Your Co-Op (50%)</span>
                    <span className="font-bold text-folio-clearance mt-0.5 block">{row.coop}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-folio-ruleMuted flex justify-between text-xs">
                  <span className="text-folio-inkMuted uppercase font-bold">Escrow Settlement</span>
                  <span className="font-semibold text-folio-ink">{row.escrow}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Hairline Table */}
          <ScrollReveal direction="up">
            <div className="hidden md:block bg-atrium-card rounded-md border border-folio-rule overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse tabular-nums">
                <thead>
                  <tr className="bg-folio-vault text-white text-xs font-bold uppercase tracking-wider border-b border-folio-goldBorder/40">
                    <th className="py-4 px-6">Transaction Enterprise Value</th>
                    <th className="py-4 px-6">Total Success Fee</th>
                    <th className="py-4 px-6 text-folio-goldInk">Your Co-Op Commission (50%)</th>
                    <th className="py-4 px-6">Escrow Settlement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-folio-rule text-sm text-folio-inkSoft">
                  <tr className="hover:bg-folio-stone/70 transition-colors">
                    <td className="py-4 px-6 font-bold text-folio-ink">$500,000 – $1,000,000</td>
                    <td className="py-4 px-6">10.0% ($50k – $100k)</td>
                    <td className="py-4 px-6 font-bold text-folio-clearance">$25,000 – $50,000</td>
                    <td className="py-4 px-6">Direct Wire at Closing</td>
                  </tr>
                  <tr className="hover:bg-folio-stone/70 transition-colors">
                    <td className="py-4 px-6 font-bold text-folio-ink">$1,000,000 – $2,500,000</td>
                    <td className="py-4 px-6">8.0% ($80k – $200k)</td>
                    <td className="py-4 px-6 font-bold text-folio-clearance">$40,000 – $100,000</td>
                    <td className="py-4 px-6">Direct Wire at Closing</td>
                  </tr>
                  <tr className="hover:bg-folio-stone/70 transition-colors">
                    <td className="py-4 px-6 font-bold text-folio-ink">$2,500,000+ (Multi-Unit)</td>
                    <td className="py-4 px-6">6.0% – 7.0%</td>
                    <td className="py-4 px-6 font-bold text-folio-clearance">$75,000 – $250,000+</td>
                    <td className="py-4 px-6">Direct Wire at Closing</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Advisor Registration Form */}
      <section
        id="register"
        className="scroll-mt-20 py-14 md:py-20 bg-folio-bone"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="bg-atrium-card rounded-md p-6 sm:p-10 border border-folio-rule shadow-md">
            <div className="mb-8 pb-5 border-b border-folio-ruleMuted flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-folio-ink uppercase tracking-[-0.02em]">
                  JOIN AS CERTIFIED <span className="text-folio-clearance">ADVISOR</span>
                </h2>
                <p className="text-sm text-folio-inkSoft mt-2">
                  Gain access to co-brokerage inventory and submit buyer registrations.
                </p>
              </div>
              <Link
                href="/consultant/dashboard"
                className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-sm border border-folio-rule bg-folio-bone hover:border-folio-clearance text-folio-ink font-bold text-xs uppercase tracking-wider transition-colors shrink-0"
              >
                <span>Open Advisor Co-Op Portal</span>
                <ArrowRight className="w-3.5 h-3.5 text-folio-clearance shrink-0" />
              </Link>
            </div>

            {registered ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-14 h-14 rounded-full bg-folio-clearanceSoft text-folio-clearance flex items-center justify-center mx-auto border border-folio-clearance/30">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-display font-extrabold text-xl text-folio-ink uppercase">
                  Advisor Application Approved
                </h3>
                <p className="text-sm text-folio-inkSoft max-w-md mx-auto">
                  Welcome to the network! Check your email for your Co-Op Broker Agreement and immediate access to confidential off-market inventory.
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
                      htmlFor="advisor-name"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Advisor Full Name
                    </label>
                    <input
                      id="advisor-name"
                      type="text"
                      required
                      placeholder="e.g. Robert Vance, CBI"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="advisor-firm"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Brokerage Firm / Agency
                    </label>
                    <input
                      id="advisor-firm"
                      type="text"
                      required
                      placeholder="e.g. Alliance Business Brokers"
                      value={formData.firm}
                      onChange={(e) => setFormData({ ...formData, firm: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="advisor-email"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Business Email
                    </label>
                    <input
                      id="advisor-email"
                      type="email"
                      required
                      placeholder="robert@alliancebrokers.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="advisor-phone"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Direct Phone Number
                    </label>
                    <input
                      id="advisor-phone"
                      type="tel"
                      required
                      placeholder="+1 (555) 234-5678"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="advisor-years"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Years in M&amp;A / Brokerage
                    </label>
                    <select
                      id="advisor-years"
                      value={formData.experienceYears}
                      onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm font-medium text-folio-ink focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2 cursor-pointer"
                    >
                      <option value="1 - 3 Years">1 – 3 Years</option>
                      <option value="3 - 5 Years">3 – 5 Years</option>
                      <option value="5 - 10 Years">5 – 10 Years</option>
                      <option value="10+ Years">10+ Years (Senior)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="advisor-specialty"
                      className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                    >
                      Primary Franchise Sector
                    </label>
                    <select
                      id="advisor-specialty"
                      value={formData.specialty}
                      onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm font-medium text-folio-ink focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2 cursor-pointer"
                    >
                      <option value="Food & QSR">Quick Service &amp; Casual Dining</option>
                      <option value="Fitness & Wellness">Boutique Fitness &amp; Personal Care</option>
                      <option value="Automotive">Automotive &amp; Fleet Services</option>
                      <option value="Home Services">Commercial &amp; Home Services</option>
                      <option value="Multi-Unit Portfolios">Large Multi-Unit Portfolios</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] py-3.5 px-6 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>{submitting ? 'SUBMITTING APPLICATION...' : 'REGISTER AS ADVISOR PARTNER'}</span>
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
