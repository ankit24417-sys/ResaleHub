import React from 'react';
import Link from 'next/link';
import { Building2, Mail, MapPin, Phone, ShieldCheck, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact ResaleHub Advisory Desk | ResaleHub',
  description:
    'Connect with ResaleHub institutional franchise brokerage, corporate brand transfer teams, or advisor desk.',
};

export default function ContactPage() {
  return (
    <div className="bg-stone-50 text-slate-900 pb-20">
      <section className="relative overflow-hidden bg-slate-950 text-white py-20 lg:py-24">
        <img
          src="/assets/images/hero-boardroom-default.jpg"
          alt="ResaleHub institutional advisory offices"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="rh-hero-veil absolute inset-0" />

        <div className="relative mx-auto max-w-5xl px-5 sm:px-8 space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
            Institutional Desk
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold tracking-tight">
            Connect with <span className="text-amber-400">ResaleHub</span>
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
            Direct communication channels for confidential franchise buyers, exiting franchisees,
            corporate brand transfer departments, and co-brokerage M&amp;A advisors.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm space-y-3">
          <MapPin className="w-5 h-5 text-amber-600" />
          <h2 className="font-heading text-lg font-semibold">Headquarters</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            100 Wall Street, 20th Floor
            <br />
            New York, NY 10005
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm space-y-3">
          <Phone className="w-5 h-5 text-amber-600" />
          <h2 className="font-heading text-lg font-semibold">Advisory Phone</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Monday–Friday, 8:30 AM – 6:30 PM ET
          </p>
          <a
            href="tel:+18888407372"
            className="inline-block font-mono text-sm font-semibold text-slate-900 hover:text-amber-700"
          >
            +1 (888) 840-RESALE
          </a>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm space-y-3">
          <Mail className="w-5 h-5 text-amber-600" />
          <h2 className="font-heading text-lg font-semibold">Brokerage Desk Email</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            NDA compliance, verification, and deal support
          </p>
          <a
            href="mailto:advisor@resalehub.com"
            className="inline-block font-mono text-sm font-semibold text-slate-900 hover:text-amber-700"
          >
            advisor@resalehub.com
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-700">
              <Building2 className="w-4 h-4" />
              <span>Corporate Brand Teams</span>
            </div>
            <h2 className="font-heading text-xl font-semibold">Franchisor Transfer Onboarding</h2>
            <p className="text-sm text-slate-600">
              Standardize brand approvals, protect royalties, and review pre-vetted buyers through your corporate dashboard.
            </p>
          </div>
          <Link
            href="/franchisors"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-amber-700"
          >
            <span>Request Corporate Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-700">
              <ShieldCheck className="w-4 h-4" />
              <span>Certified Advisors</span>
            </div>
            <h2 className="font-heading text-xl font-semibold">M&amp;A Broker Co-Brokerage</h2>
            <p className="text-sm text-slate-600">
              Register as a co-broker advisor to place qualified multi-unit buyers and coordinate escrow closings.
            </p>
          </div>
          <Link
            href="/consultants"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-amber-700"
          >
            <span>Apply for Advisor Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
