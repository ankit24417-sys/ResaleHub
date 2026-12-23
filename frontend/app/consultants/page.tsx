'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Handshake,
  Send,
  ShieldCheck,
  Award,
  ArrowRight,
} from 'lucide-react';
import { trackGaEvent } from '@/lib/analytics';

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
      trackGaEvent('generate_lead', { lead_type: 'advisor_registration' });
    } catch (err: any) {
      setSubmitError(err.message || 'Unable to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-stone-50 text-slate-900">
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-14 lg:py-20">
        <img
          src="/assets/images/hero-consultants-advisory.jpg"
          alt="Senior M&A franchise consultants collaborating in executive boardroom"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="rh-hero-veil absolute inset-0" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                Co-Op Advisor Network
              </p>
              <h1 className="font-heading mt-7 text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight break-words">
                Broker &amp; consultant{' '}
                <span className="text-amber-400">partnerships</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-slate-300 leading-relaxed">
                Monetize your buyer and seller relationships. Join North America&apos;s premier franchise co-broker network with protected 50/50 commission splits and institutional VDR infrastructure.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row flex-wrap gap-3">
                <a
                  href="#register"
                  className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <span>Register as advisor</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
                <a
                  href="#splits"
                  className="rh-press inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/10 transition-colors"
                >
                  Commission split schedule
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-amber-300/30 bg-slate-900/75 p-7 sm:p-8 backdrop-blur-xl shadow-2xl">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                  Escrow Co-Op Terms
                </p>
                <p className="font-heading mt-2 text-2xl font-semibold text-white">
                  Built for advisor protection
                </p>
                <dl className="mt-6 grid grid-cols-1 divide-y divide-white/10">
                  <div className="flex items-center justify-between py-4">
                    <dt className="text-sm text-slate-300">Escrow split</dt>
                    <dd className="font-heading text-xl font-semibold text-amber-300">50 / 50</dd>
                  </div>
                  <div className="flex items-center justify-between py-4">
                    <dt className="text-sm text-slate-300">Buyer registration</dt>
                    <dd className="font-heading text-xl font-semibold text-white">12 months</dd>
                  </div>
                  <div className="flex items-center justify-between py-4">
                    <dt className="text-sm text-slate-300">Co-Op workspace</dt>
                    <dd className="font-mono text-xs uppercase tracking-wider text-emerald-300">
                      LIVE PORTAL
                    </dd>
                  </div>
                </dl>
                <Link
                  href="/consultant/dashboard"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
                >
                  <span>Open Advisor Co-Op Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Value Propositions */}
      <section id="coop-model" className="py-14 lg:py-20 bg-stone-50">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Co-Op Brokerage Model
              </p>
              <h2 className="font-heading rh-rise mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
                Why M&amp;A brokers co-broke with{' '}
                <span className="text-amber-600">ResaleHub</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-slate-600 leading-relaxed">
              We supply the buyer flow, certified P&amp;L packaging, and franchisor brand relationships so you close more deals with higher predictability.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                <Handshake className="w-5 h-5" />
              </span>
              <h3 className="font-heading text-xl font-semibold mt-5">
                Guaranteed 50/50 Splits
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                When you bring a pre-qualified buyer to an active ResaleHub listing, or refer a franchise seller into our studio, your 50% commission is legally protected in escrow.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h3 className="font-heading text-xl font-semibold mt-5">
                Protected Buyer Non-Circumvent
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Register your prospective buyers with 12-month client exclusivity across all inventory in our network.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                <Award className="w-5 h-5" />
              </span>
              <h3 className="font-heading text-xl font-semibold mt-5">
                Turnkey Virtual Data Rooms
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Stop chasing tax returns and lease amendments. Our analyst team creates institutional VDR dossiers ready for immediate SBA lender underwriting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Commission Split Table */}
      <section id="splits" className="py-14 lg:py-20 bg-white border-y border-slate-200">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
              Schedule
            </p>
            <h2 className="font-heading rh-rise mt-4 text-3xl sm:text-4xl font-semibold tracking-tight">
              Commission split <span className="text-amber-600">structure</span>
            </h2>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-stone-50 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse tabular-nums">
                <thead>
                  <tr className="bg-slate-950 text-white font-mono text-xs uppercase tracking-wider">
                    <th className="py-4 px-6">Transaction Enterprise Value</th>
                    <th className="py-4 px-6">Total Success Fee</th>
                    <th className="py-4 px-6 text-amber-300">Your Co-Op Split (50%)</th>
                    <th className="py-4 px-6">Escrow Settlement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  <tr className="bg-white">
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      $500,000 – $1,000,000
                    </td>
                    <td className="py-4 px-6">10.0% ($50k – $100k)</td>
                    <td className="py-4 px-6 font-semibold text-amber-700">$25,000 – $50,000</td>
                    <td className="py-4 px-6">Direct Wire at Closing</td>
                  </tr>
                  <tr className="bg-stone-50">
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      $1,000,000 – $2,500,000
                    </td>
                    <td className="py-4 px-6">8.0% ($80k – $200k)</td>
                    <td className="py-4 px-6 font-semibold text-amber-700">$40,000 – $100,000</td>
                    <td className="py-4 px-6">Direct Wire at Closing</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      $2,500,000+ (Multi-Unit)
                    </td>
                    <td className="py-4 px-6">6.0% – 7.0%</td>
                    <td className="py-4 px-6 font-semibold text-amber-700">$75,000 – $250,000+</td>
                    <td className="py-4 px-6">Direct Wire at Closing</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Advisor Registration */}
      <section id="register" className="py-14 lg:py-20 bg-stone-50">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
            <div className="mb-8 pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                  Partner Onboarding
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
                  Join as certified <span className="text-amber-600">advisor</span>
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  Gain access to co-brokerage inventory and submit buyer registrations.
                </p>
              </div>
              <Link
                href="/consultant/dashboard"
                className="rh-press inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:border-slate-900 transition-colors shrink-0"
              >
                <span>Open Advisor Co-Op Portal</span>
                <ArrowRight className="w-4 h-4 text-amber-600 shrink-0" />
              </Link>
            </div>

            {registered ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-slate-900">
                  Advisor Application Approved
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Welcome to the network! Check your email for your Co-Op Broker Agreement and immediate access to confidential off-market inventory.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {submitError && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    {submitError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
                    Advisor Full Name
                    <input
                      type="text"
                      required
                      placeholder="e.g. Robert Vance, CBI"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-amber-500"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
                    Brokerage Firm / Agency
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alliance Business Brokers"
                      value={formData.firm}
                      onChange={(e) => setFormData({ ...formData, firm: e.target.value })}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-amber-500"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
                    Business Email
                    <input
                      type="email"
                      required
                      suppressHydrationWarning
                      placeholder="robert@alliancebrokers.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-amber-500"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
                    Direct Phone Number
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 234-5678"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-amber-500"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
                    Years in M&amp;A / Brokerage
                    <select
                      value={formData.experienceYears}
                      onChange={(e) =>
                        setFormData({ ...formData, experienceYears: e.target.value })
                      }
                      className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <option value="1 - 3 Years">1 – 3 Years</option>
                      <option value="3 - 5 Years">3 – 5 Years</option>
                      <option value="5 - 10 Years">5 – 10 Years</option>
                      <option value="10+ Years">10+ Years (Senior)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
                    Primary Franchise Sector
                    <select
                      value={formData.specialty}
                      onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <option value="Food & QSR">Quick Service &amp; Casual Dining</option>
                      <option value="Fitness & Wellness">Boutique Fitness &amp; Personal Care</option>
                      <option value="Automotive">Automotive &amp; Fleet Services</option>
                      <option value="Home Services">Commercial &amp; Home Services</option>
                      <option value="Multi-Unit Portfolios">Large Multi-Unit Portfolios</option>
                    </select>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rh-press mt-2 w-full rounded-full bg-amber-500 py-3.5 px-6 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>
                    {submitting ? 'Submitting Application...' : 'Register as Advisor Partner'}
                  </span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
