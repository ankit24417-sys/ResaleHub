'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/common/PageHeader';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { RainbowButton } from '@/registry/magicui/rainbow-button';
import { AuroraText } from '@/registry/magicui/aurora-text';
import {
  Briefcase,
  CheckCircle2,
  DollarSign,
  Users,
  Handshake,
  Send,
  ArrowRight,
  ShieldCheck,
  Award,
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
    <div className="bg-slate-50">
      {/* 1. Hero Header */}
      <PageHeader
        fullHeight
        title="BROKER & CONSULTANT"
        highlightWord="PARTNERSHIPS"
        subtitle="Monetize your buyer and seller relationships. Join North America's premier franchise co-broker network with protected 50/50 commission splits and deal room infrastructure."
        bgImageUrl="/assets/images/hero-consultants-advisory.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 sm:gap-4">
          <RainbowButton asChild size="lg" className="w-full sm:w-auto">
            <a href="#register">
              REGISTER AS ADVISOR
            </a>
          </RainbowButton>
          <a
            href="#splits"
            className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-center rounded-full bg-white/95 hover:bg-emerald-50 text-[#081028] border border-blue-100/90 font-extrabold text-xs uppercase tracking-widest shadow-lg shadow-blue-950/25 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-200"
          >
            COMMISSION SPLIT SCHEDULE
          </a>
        </div>
      </PageHeader>

      {/* 2. Co-Brokerage Value Props */}
      <section
        id="coop-model"
        className="scroll-mt-20 py-8 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <ScrollReveal direction="up">
          <div className="text-center max-w-3xl mx-auto mb-6 md:mb-16">
            <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 uppercase tracking-tight">
              WHY M&amp;A BROKERS CO-BROKE WITH <AuroraText surface="light">RESALEHUB</AuroraText>
            </h2>
            <p className="mt-2 md:mt-3 text-xs sm:text-sm text-slate-600 font-medium">
              We supply the buyer flow, certified P&L packaging, and franchisor brand relationships so you close more deals with higher predictability.
            </p>
          </div>
        </ScrollReveal>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 no-scrollbar md:grid md:grid-cols-3 md:gap-6 lg:gap-8 md:mx-0 md:px-0 md:pb-0">
          <ScrollReveal delayMs={0} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
            <div className="h-full bg-white rounded-2xl p-5 md:p-6 lg:p-8 border border-slate-200 shadow-xl">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center mb-4 md:mb-6">
                <Handshake className="w-6 h-6" />
              </div>
              <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight mb-2">
                Guaranteed 50/50 Splits
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                When you bring a pre-qualified buyer to an active ResaleHub listing, or refer a franchise seller into our studio, your 50% commission is legally protected in escrow.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={90} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
            <div className="h-full bg-white rounded-2xl p-5 md:p-6 lg:p-8 border border-slate-200 shadow-xl">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center mb-4 md:mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight mb-2">
                Protected Buyer Non-Circumvent
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Register your prospective buyers with 12-month client exclusivity across all inventory in our network.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={180} className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none h-full">
            <div className="h-full bg-white rounded-2xl p-5 md:p-6 lg:p-8 border border-slate-200 shadow-xl">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center mb-4 md:mb-6">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight mb-2">
                Turnkey Virtual Data Rooms
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Stop chasing tax returns and lease amendments. Our analyst team creates institutional VDR dossiers ready for immediate SBA lender underwriting.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Commission Split Comparison Schedule */}
      <section id="splits" className="py-8 md:py-20 bg-white border-y border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="text-center mb-6 md:mb-12">
              <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 uppercase tracking-tight">
                COMMISSION SPLIT <AuroraText surface="light">STRUCTURE</AuroraText>
              </h2>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delayMs={80}>
            <div className="overflow-x-auto rounded-2xl shadow-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap">
                    <th className="py-3.5 px-4 sm:py-4 sm:px-6">Transaction Enterprise Value</th>
                    <th className="py-3.5 px-4 sm:py-4 sm:px-6">Total Success Fee</th>
                    <th className="py-3.5 px-4 sm:py-4 sm:px-6 text-emerald-400">Your Co-Op Commission (50%)</th>
                    <th className="py-3.5 px-4 sm:py-4 sm:px-6">Escrow Settlement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs text-slate-700 bg-white whitespace-nowrap">
                  <tr className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6 font-bold text-slate-900">$500,000 – $1,000,000</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6">10.0% ($50k – $100k)</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6 font-black text-emerald-600">$25,000 – $50,000</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6">Direct Wire at Closing</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6 font-bold text-slate-900">$1,000,000 – $2,500,000</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6">8.0% ($80k – $200k)</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6 font-black text-emerald-600">$40,000 – $100,000</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6">Direct Wire at Closing</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6 font-bold text-slate-900">$2,500,000+ (Multi-Unit)</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6">6.0% – 7.0%</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6 font-black text-emerald-600">$75,000 – $250,000+</td>
                    <td className="py-3.5 px-4 sm:py-4 sm:px-6">Direct Wire at Closing</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Advisor Registration Form */}
      <section id="register" className="py-8 md:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up">
          <div className="bg-white rounded-3xl p-5 sm:p-8 lg:p-12 border border-slate-200 shadow-2xl">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h3 className="font-black text-2xl sm:text-3xl text-slate-900 uppercase tracking-tight">
              JOIN AS CERTIFIED <AuroraText surface="light">ADVISOR</AuroraText>
            </h3>
            <p className="text-xs text-slate-600 mt-2 font-medium">
              Gain access to co-brokerage inventory and submit buyer registrations.
            </p>
          </div>

          {registered ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="font-black text-xl text-slate-900 uppercase">
                Advisor Application Approved
              </h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Welcome to the network! Check your email for your Co-Op Broker Agreement and immediate access to confidential off-market inventory.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                  {submitError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-600 mb-1">
                    Advisor Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Robert Vance, CBI"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-600 mb-1">
                    Brokerage Firm / Agency
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alliance Business Brokers"
                    value={formData.firm}
                    onChange={(e) => setFormData({ ...formData, firm: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-600 mb-1">
                    Business Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="robert@alliancebrokers.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-600 mb-1">
                    Direct Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 (555) 234-5678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-600 mb-1">
                    Years in M&A / Brokerage
                  </label>
                  <select
                    value={formData.experienceYears}
                    onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="1 - 3 Years">1 – 3 Years</option>
                    <option value="3 - 5 Years">3 – 5 Years</option>
                    <option value="5 - 10 Years">5 – 10 Years</option>
                    <option value="10+ Years">10+ Years (Senior)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-600 mb-1">
                    Primary Franchise Sector
                  </label>
                  <select
                    value={formData.specialty}
                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Food & QSR">Quick Service & Casual Dining</option>
                    <option value="Fitness & Wellness">Boutique Fitness & Personal Care</option>
                    <option value="Automotive">Automotive & Fleet Services</option>
                    <option value="Home Services">Commercial & Home Services</option>
                    <option value="Multi-Unit Portfolios">Large Multi-Unit Portfolios</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-xl bg-slate-950 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest transition-all duration-200 shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{submitting ? 'SUBMITTING APPLICATION...' : 'REGISTER AS ADVISOR PARTNER'}</span>
                <Send className="w-4 h-4 text-emerald-400" />
              </button>
            </form>
          )}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}

