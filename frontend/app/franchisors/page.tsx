'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { trackGaEvent } from '@/lib/analytics';

const STAGES = [
  {
    num: '01',
    kicker: 'Scope and intake',
    title: 'Open the transfer with the right context',
    desc: 'Capture unit and ownership details, sale intent, territory considerations, and outstanding commitments. Keep the record private while the transfer team confirms scope and routing.',
  },
  {
    num: '02',
    kicker: 'Eligibility gates',
    title: 'Apply your liquidity, FICO, and net-worth floors',
    desc: 'Set brand-specific minimums for liquid capital, credit, and net worth. Screen against your requirements before advancing a prospect, with qualification status visible to authorized reviewers.',
  },
  {
    num: '03',
    kicker: 'Corporate diligence',
    title: 'Audit the buyer dossier before discovery day',
    desc: 'Review buyer credentials, financial evidence, ownership structure, and required acknowledgements in one organized file. Request missing items and document a clear go-forward decision before scheduling discovery.',
  },
  {
    num: '04',
    kicker: 'Discovery and decision',
    title: 'Move from qualified interest to an informed selection',
    desc: 'Coordinate discovery milestones and capture feedback, next steps, and approval status. Keep communications tied to the transfer so internal stakeholders can follow progress without losing context.',
  },
  {
    num: '05',
    kicker: 'FIP and transfer economics',
    title: 'Track remodel commitments and transfer fees',
    desc: 'Document required FIP work, completion expectations, transfer-fee obligations, and relevant approvals. Give the buyer, seller, and corporate team a shared view of what must be satisfied before closing.',
  },
  {
    num: '06',
    kicker: 'Closing and continuity',
    title: 'Activate the new operator without a dark-store gap',
    desc: 'Coordinate final conditions, training, and transfer milestones around an orderly handoff. Maintain visibility into unit status so royalty continuity and operating readiness stay central through close.',
  },
];

export default function FranchisorsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [program, setProgram] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/inquiries/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          corporateEmail: email,
          franchiseBrand: organization,
          unitCount: program || 'Transfer Desk',
          notes: message,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit demo request.');
      }
      setSubmitted(true);
      trackGaEvent('generate_lead', { lead_type: 'franchisor_demo' });
    } catch (err: any) {
      setError(err.message || 'Unable to submit demo request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-stone-50 text-slate-900">
      {/* 1. Ambient Dark Hero + Transfer Workspace Card */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950/40" />
        <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                Corporate transfer program
              </p>

              <h1 className="font-heading mt-7 text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight break-words">
                Control every transfer. Protect every royalty.
              </h1>

              <p className="mt-6 max-w-2xl text-lg text-slate-300 leading-relaxed">
                Give your team one confidential, auditable path from seller notice to new-owner activation. ResaleHub brings buyer qualification, corporate review, remodel obligations, and transfer economics into a structured six-stage portal.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row flex-wrap gap-3">
                <a
                  href="#demo"
                  className="rh-press inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <span>Request a portal demo</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
                <a
                  href="#transfer-stages"
                  className="rh-press inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/10 transition-colors"
                >
                  Explore the six stages
                </a>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-sm text-slate-400">
                <p>
                  <span className="font-heading text-xl font-semibold text-white">One</span>
                  <br />
                  brand-controlled workflow
                </p>
                <p>
                  <span className="font-heading text-xl font-semibold text-white">Six</span>
                  <br />
                  reviewable transfer stages
                </p>
                <p>
                  <span className="font-heading text-xl font-semibold text-white">Zero</span>
                  <br />
                  dark-store handoffs by design
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 sm:p-8 shadow-2xl shadow-amber-950/30 backdrop-blur-xl">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                      Transfer workspace
                    </p>
                    <h2 className="font-heading mt-2 text-xl font-semibold">
                      Unit transfer overview
                    </h2>
                  </div>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-300">
                    CONFIDENTIAL
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-400">Current review</p>
                    <p className="font-heading mt-1 font-semibold">Buyer dossier audit</p>
                  </div>
                  <p className="font-mono text-sm text-amber-300">03 / 06</p>
                </div>

                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-1/2 rounded-full bg-amber-400" />
                </div>

                <ol className="mt-6 flex flex-col divide-y divide-white/10">
                  <li className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span className="flex items-center gap-3 text-slate-300">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15 text-xs text-emerald-300">
                        01
                      </span>
                      Transfer intake
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                      Complete
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span className="flex items-center gap-3 text-slate-300">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15 text-xs text-emerald-300">
                        02
                      </span>
                      Buyer qualification
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                      Complete
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span className="flex items-center gap-3 text-white">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-xs text-amber-300">
                        03
                      </span>
                      Dossier review
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                      In review
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-4 py-3 text-sm text-slate-500">
                    <span className="flex items-center gap-3">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/10 text-xs">
                        04
                      </span>
                      Discovery day
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider">Next</span>
                  </li>
                </ol>

                <div className="mt-5 rounded-2xl border border-amber-400/15 bg-amber-400/5 px-4 py-3 text-xs leading-relaxed text-slate-300 flex flex-col gap-2">
                  <p>
                    Brand rules, reviewer notes, and outstanding requirements stay attached to the transfer record.
                  </p>
                  <Link
                    href="/franchisor/dashboard"
                    className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200"
                  >
                    <span>Open Franchisor Transfer Portal</span>
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M5 12h14m-6-6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Six Stages */}
      <section id="transfer-stages" className="bg-stone-50 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                A governed path to ownership
              </p>
              <h2 className="font-heading mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
                Six stages. Clear accountability.
              </h2>
              <p className="mt-6 text-slate-600 leading-relaxed">
                Replace scattered email approvals with a consistent sequence that keeps corporate, seller, and buyer aligned without exposing sensitive unit details too soon.
              </p>
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
                <p className="font-mono text-xs uppercase tracking-widest text-amber-700">
                  Built for the handoff
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Each stage records the decision, the owner, and the next required action, creating a reviewable transfer history for your team.
                </p>
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col divide-y divide-slate-200 border-y border-slate-200">
              {STAGES.map((st) => (
                <article key={st.num} className="py-6 sm:py-7">
                  <div className="flex items-start gap-5">
                    <span className="font-mono text-sm text-amber-600">{st.num}</span>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                        {st.kicker}
                      </p>
                      <h3 className="font-heading mt-2 text-xl font-semibold">{st.title}</h3>
                      <p className="mt-3 max-w-2xl text-slate-600 leading-relaxed">{st.desc}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Brand Rules */}
      <section className="bg-white py-14 lg:py-20 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Brand rules, built into the process
              </p>
              <h2 className="font-heading mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
                Protect the system while the unit changes hands.
              </h2>
            </div>
            <p className="lg:col-span-5 text-slate-600 leading-relaxed">
              Set a consistent standard for who can acquire, what corporate must verify, and what must be complete before a transfer is considered ready.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
            <article className="lg:col-span-5 rounded-3xl bg-slate-950 p-8 sm:p-10 text-white shadow-xl shadow-slate-900/15 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
                  01 / Operator standards
                </p>
                <h3 className="font-heading mt-5 text-2xl font-semibold">
                  Qualify to your brand&apos;s floor
                </h3>
                <p className="mt-4 text-slate-300 leading-relaxed">
                  Configure minimum liquidity, FICO, and net-worth thresholds around your transfer policy. Make the gate visible before discovery, not after your team has invested time in a buyer who cannot qualify.
                </p>
                <div className="mt-7 flex flex-wrap gap-2 text-xs text-slate-200">
                  <span className="rounded-full border border-white/15 px-3 py-1.5">Liquidity</span>
                  <span className="rounded-full border border-white/15 px-3 py-1.5">FICO</span>
                  <span className="rounded-full border border-white/15 px-3 py-1.5">Net worth</span>
                </div>
              </div>

              <div className="mt-8 border-t border-white/10 pt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Pre-Discovery Gate
                </span>
                <a
                  href="#transfer-stages"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
                >
                  <span>See all six review stages</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </article>

            <article className="lg:col-span-7 rounded-3xl border border-slate-200 bg-stone-50 p-8 sm:p-10">
              <p className="font-mono text-xs uppercase tracking-widest text-amber-700">
                02 / Unit readiness
              </p>
              <h3 className="font-heading mt-5 text-2xl font-semibold">
                Keep the obligations visible through closing
              </h3>
              <div className="mt-7 flex flex-col divide-y divide-slate-200 border-y border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 py-4">
                  <p className="font-semibold text-slate-900">Buyer dossier</p>
                  <p className="max-w-md text-sm leading-relaxed text-slate-600">
                    Review evidence, flag gaps, and record the decision before the discovery milestone.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 py-4">
                  <p className="font-semibold text-slate-900">FIP requirements</p>
                  <p className="max-w-md text-sm leading-relaxed text-slate-600">
                    Track remodel scope and completion expectations as transfer conditions, not loose follow-up.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 py-4">
                  <p className="font-semibold text-slate-900">Transfer fees</p>
                  <p className="max-w-md text-sm leading-relaxed text-slate-600">
                    Keep fee obligations and approvals in view alongside the closing sequence.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 py-4">
                  <p className="font-semibold text-slate-900">Royalty continuity</p>
                  <p className="max-w-md text-sm leading-relaxed text-slate-600">
                    Coordinate the handoff around operating readiness to reduce interruption and dark-store exposure.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Corporate Transfer Programs */}
      <section id="programs" className="bg-stone-50 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Corporate transfer programs
              </p>
              <h2 className="font-heading mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
                Choose the oversight your system needs.
              </h2>
            </div>
            <p className="lg:col-span-5 text-slate-600 leading-relaxed">
              Start with consistent transfer administration, then add the depth of review and portfolio visibility that fits your brand&apos;s footprint.
            </p>
          </div>

          <div className="mt-12 flex flex-col gap-4">
            <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="lg:col-span-3">
                <p className="font-mono text-xs uppercase tracking-widest text-amber-700">
                  Program 01
                </p>
                <h3 className="font-heading mt-3 text-2xl font-semibold">Transfer Desk</h3>
                <p className="mt-2 text-sm text-slate-500">
                  For brands establishing a consistent process
                </p>
              </div>
              <div className="lg:col-span-6">
                <p className="text-slate-600 leading-relaxed">
                  A clear operating framework for confidential intake, core buyer qualification, stage tracking, and transfer coordination.
                </p>
                <ul className="mt-4 flex flex-col gap-2 text-sm text-slate-700">
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>Six-stage transfer workspace</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>Brand-set financial eligibility floors</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>Shared milestone and status visibility</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-3 flex flex-col justify-between gap-5 border-t border-slate-100 pt-5 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
                <p className="font-mono text-sm text-slate-500">Pricing by program scope</p>
                <a
                  href="#demo"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-900"
                >
                  <span>Discuss this program</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </article>

            <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-3xl border border-amber-300 bg-amber-50/70 p-6 sm:p-8 shadow-sm shadow-amber-900/5">
              <div className="lg:col-span-3">
                <p className="font-mono text-xs uppercase tracking-widest text-amber-800">
                  Program 02 / Most requested
                </p>
                <h3 className="font-heading mt-3 text-2xl font-semibold">Corporate Review</h3>
                <p className="mt-2 text-sm text-slate-600">
                  For teams managing active transfer volume
                </p>
              </div>
              <div className="lg:col-span-6">
                <p className="text-slate-700 leading-relaxed">
                  Add an orderly corporate checkpoint before discovery day, plus a clearer line of sight into diligence, remodel commitments, and fee status.
                </p>
                <ul className="mt-4 flex flex-col gap-2 text-sm text-slate-700">
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                    <span>Buyer dossier audit and review trail</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                    <span>Discovery-readiness decision tracking</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                    <span>FIP and transfer-fee milestone tracking</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-3 flex flex-col justify-between gap-5 border-t border-amber-200 pt-5 lg:border-t-0 lg:border-l lg:border-amber-200 lg:pl-6 lg:pt-0">
                <p className="font-mono text-sm text-slate-600">Configured to your review needs</p>
                <a
                  href="#demo"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800 hover:text-amber-950"
                >
                  <span>Discuss this program</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </article>

            <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-3xl bg-slate-950 p-6 sm:p-8 text-white">
              <div className="lg:col-span-3">
                <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
                  Program 03
                </p>
                <h3 className="font-heading mt-3 text-2xl font-semibold">Enterprise Network</h3>
                <p className="mt-2 text-sm text-slate-400">
                  For multi-brand or multi-region systems
                </p>
              </div>
              <div className="lg:col-span-6">
                <p className="text-slate-300 leading-relaxed">
                  Coordinate portfolio-level visibility across transfer teams while shaping the workflow to your internal policies and escalation paths.
                </p>
                <ul className="mt-4 flex flex-col gap-2 text-sm text-slate-200">
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>Multi-brand or regional transfer oversight</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>Portfolio visibility into approvals and readiness</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>Program configuration aligned to corporate teams</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-3 flex flex-col justify-between gap-5 border-t border-white/10 pt-5 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
                <p className="font-mono text-sm text-slate-400">Scoped with your team</p>
                <a
                  href="#demo"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200"
                >
                  <span>Plan an enterprise review</span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </article>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            Program scope and pricing are confirmed with each brand based on transfer volume, review requirements, and participating teams.
          </p>
        </div>
      </section>

      {/* 5. Portal Demo Form */}
      <section id="demo" className="bg-white py-14 lg:py-20 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                See the transfer portal
              </p>
              <h2 className="font-heading mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
                Put your transfer standards into practice.
              </h2>
              <p className="mt-6 text-slate-600 leading-relaxed">
                Tell us how your brand handles buyer qualification and unit transfers. Our team will walk through the six-stage workflow and discuss a program fit for your corporate process.
              </p>
              <div className="mt-8 border-l-2 border-amber-400 pl-5">
                <p className="font-heading text-lg font-semibold">A useful first conversation</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Bring your current eligibility requirements, review steps, and FIP or fee checkpoints. We can map them to the portal together.
                </p>
              </div>
              <a
                href="mailto:advisor@resalehub.com"
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-900"
              >
                <span>advisor@resalehub.com</span>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </a>
            </div>

            {submitted ? (
              <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-stone-50 p-8 sm:p-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-2xl font-semibold text-slate-900">
                  Corporate Demo Scheduled
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you, {name}. Our Franchisor Solutions Team has logged your request for{' '}
                  <strong className="text-slate-900">{organization}</strong> and will reach out to{' '}
                  <strong className="text-slate-900">{email}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setOrganization('');
                    setProgram('');
                    setMessage('');
                  }}
                  className="rh-press inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:border-slate-900 transition-colors"
                >
                  Submit another inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="lg:col-span-7 rounded-3xl border border-slate-200 bg-stone-50 p-6 sm:p-9 shadow-sm"
              >
                {error && (
                  <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                    Full name
                    <input
                      required
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-amber-500"
                      placeholder="Your name"
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                    Work email
                    <input
                      required
                      name="email"
                      type="email"
                      autoComplete="email"
                      suppressHydrationWarning
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-amber-500"
                      placeholder="name@company.com"
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                    Brand or organization
                    <input
                      required
                      name="organization"
                      type="text"
                      autoComplete="organization"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-amber-500"
                      placeholder="Company name"
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                    Transfer program
                    <select
                      required
                      name="program"
                      value={program}
                      onChange={(e) => setProgram(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-amber-500"
                    >
                      <option value="" disabled>
                        Select a program
                      </option>
                      <option value="Transfer Desk">Transfer Desk</option>
                      <option value="Corporate Review">Corporate Review</option>
                      <option value="Enterprise Network">Enterprise Network</option>
                      <option value="Not sure yet">Not sure yet</option>
                    </select>
                  </label>
                  <label className="sm:col-span-2 flex flex-col gap-2 text-sm font-medium text-slate-700">
                    What would you like to review?
                    <textarea
                      name="message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-amber-500"
                      placeholder="Share your transfer volume, qualification standards, or current approval workflow."
                    />
                  </label>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="max-w-sm text-xs leading-relaxed text-slate-500">
                    Submissions are logged directly with the ResaleHub corporate transfer team.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rh-press inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Request a demo'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
