'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { WorkspaceHeader, WorkspaceAuthGuard } from '@/components/workspace/WorkspaceHeader';
import {
  Clock,
  ArrowRight,
  Check,
  FileText,
  AlertCircle,
  FileCheck,
  Circle,
  X,
} from 'lucide-react';

interface TransferCandidate {
  _id: string;
  id?: string;
  candidateName: string;
  company: string;
  storeUnit: string;
  brand: string;
  region: string;
  liquidCapital: number;
  netWorth: number;
  creditScore: string;
  backgroundCheckStatus: 'Clear' | 'In Review' | 'Flagged';
  fddAcknowledgedDate: string;
  stage: number;
  status: 'In Review' | 'Approved' | 'Action Needed';
  listing?: {
    grossRevenue?: number;
    privateData?: {
      franchisorApprovalDetails?: {
        transferFee?: number;
      };
    };
  };
}

const STAGES = [
  '1. Initial Screening',
  '2. FDD Acknowledgement',
  '3. Corporate Interview',
  '4. Final Sign-Off',
];

type StageFilter = 'all' | 'In Review' | 'Approved';

export default function FranchisorDashboardPage() {
  const { user, token, isAuthenticated, isLoading } = useAuth();
  const [candidates, setCandidates] = useState<TransferCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StageFilter>('all');

  useEffect(() => {
    const fetchTransfers = async () => {
      if (!token || !user || !['franchisor', 'admin'].includes(user.role)) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('/api/transfers', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'Failed to load transfer pipeline from database.');
        }
        const data = await res.json();
        setCandidates(Array.isArray(data.transfers) ? data.transfers : []);
      } catch (err: any) {
        setError(err.message || 'Unable to fetch franchisor transfer records.');
        setCandidates([]);
      } finally {
        setLoading(false);
      }
    };

    if (!isLoading) {
      fetchTransfers();
    }
  }, [token, user, isLoading]);

  const handleAdvanceStage = async (id: string) => {
    try {
      const res = await fetch(`/api/transfers/${id}/advance`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to advance candidate stage.');
      }

      const data = await res.json();
      const updated = data.transfer;

      setCandidates((prev) =>
        prev.map((c) => ((c._id || c.id) === id ? updated : c))
      );
      setNotification(
        `${updated.candidateName} advanced to ${STAGES[updated.stage - 1] || `Stage ${updated.stage}`}.`
      );
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      setNotification(err.message || 'Error updating candidate stage.');
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const filteredCandidates = useMemo(() => {
    if (statusFilter === 'all') return candidates;
    return candidates.filter((c) => c.status === statusFilter);
  }, [candidates, statusFilter]);

  const inReviewCount = candidates.filter((c) => c.status !== 'Approved').length;
  const approvedCount = candidates.filter((c) => c.status === 'Approved').length;

  const avgLiquidity =
    candidates.length > 0
      ? Math.round(
          candidates.reduce((sum, c) => sum + (c.liquidCapital || 0), 0) /
            candidates.length
        )
      : 0;

  const annualRoyaltyProtected = candidates.reduce(
    (sum, c) => sum + Math.round((c.listing?.grossRevenue || 0) * 0.06),
    0
  );

  const escrowTransferFees = candidates.reduce(
    (sum, c) =>
      sum + (c.listing?.privateData?.franchisorApprovalDetails?.transferFee || 0),
    0
  );

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <div className="min-h-screen bg-folio-bone">
      <WorkspaceHeader
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          { label: 'Franchisor Portal' },
        ]}
        title="Corporate Transfer"
        highlightWord="Pipeline"
        subtitle="Audit incoming franchisee liquidity, enforce brand standards, and execute sequential 4-stage transfer sign-offs."
        tabs={[
          {
            label: 'Approval Queue',
            href: '/franchisor/dashboard',
            active: true,
            badge: candidates.length,
          },
          {
            label: 'Active Blind Resales',
            href: '/#listings-grid',
          },
        ]}
        actions={
          <Link
            href="/franchisors"
            className="min-h-[40px] inline-flex items-center justify-center px-4 py-2 rounded-sm border border-folio-vaultRule bg-folio-vaultSurface hover:border-folio-goldInk text-white font-bold text-xs uppercase tracking-wider transition-colors"
          >
            Transfer Protocol Overview
          </Link>
        }
      />

      <WorkspaceAuthGuard
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['franchisor', 'admin']}
        loginRedirect="/franchisor/dashboard"
        portalName="Franchisor Corporate Transfer Pipeline"
      >
        {notification && (
          <div className="sticky top-20 z-40 max-w-xl mx-4 sm:mx-auto mt-4 p-3.5 rounded-sm bg-folio-vault text-white border border-folio-clearanceInk text-xs font-bold shadow-lg flex items-center justify-between gap-3">
            <span>{notification}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setNotification(null)}
              className="text-folio-clearanceInk hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          {/* Unified 4-Column Hairline Metrics Strip */}
          <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-folio-rule tabular-nums">
            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Active Store Transfers
              </span>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-folio-ink mt-1">
                {candidates.length} Candidates
              </p>
              <p className="text-xs font-semibold text-folio-clearance mt-1">
                Brand transfer queue
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Annual Royalty Protected
              </span>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-folio-clearance mt-1">
                {formatCurrency(annualRoyaltyProtected)}
              </p>
              <p className="text-xs text-folio-inkSoft mt-1">
                Recurring system revenues
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Average Buyer Liquidity
              </span>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-folio-ink mt-1">
                {formatCurrency(avgLiquidity)}
              </p>
              <p className="text-xs font-semibold text-folio-clearance mt-1">
                Exceeds 30% equity floor
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Escrow Transfer Fees
              </span>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-folio-seal mt-1">
                {formatCurrency(escrowTransferFees)}
              </p>
              <p className="text-xs text-folio-inkSoft mt-1">
                Closing fee allocation
              </p>
            </div>
          </div>

          {/* Flat Single-Level Approval Queue */}
          <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm overflow-hidden">
            <div className="p-5 sm:px-6 border-b border-folio-rule flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-folio-ink uppercase tracking-tight">
                  Transfer Milestone Approval Queue
                </h2>
                <p className="text-xs text-folio-inkMuted mt-0.5 tabular-nums">
                  {filteredCandidates.length} candidate{filteredCandidates.length === 1 ? '' : 's'} shown
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter transfer candidates">
                {[
                  { id: 'all', label: `All (${candidates.length})` },
                  { id: 'In Review', label: `In Review (${inReviewCount})` },
                  { id: 'Approved', label: `Approved (${approvedCount})` },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id as StageFilter)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-colors ${
                      statusFilter === opt.id
                        ? 'bg-folio-vault text-folio-goldInk border-folio-goldBorder/45'
                        : 'bg-white text-folio-inkSoft border-folio-rule hover:bg-folio-stone'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-8 h-8 rounded-full border-2 border-folio-clearance border-t-transparent animate-spin mx-auto" />
                <p className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
                  Loading Franchisor Pipeline...
                </p>
              </div>
            ) : error ? (
              <div className="p-8 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
                <p className="font-bold text-sm text-folio-ink uppercase">Unable to Load Pipeline</p>
                <p className="text-xs text-folio-inkSoft max-w-md mx-auto">{error}</p>
              </div>
            ) : filteredCandidates.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <FileText className="w-9 h-9 text-folio-inkMuted mx-auto" />
                <p className="font-bold text-sm text-folio-ink uppercase">
                  No Transfer Applications in View
                </p>
                <p className="text-xs text-folio-inkSoft">
                  Candidate transfer dossiers appear here once an LOI enters corporate brand review.
                </p>
              </div>
            ) : (
              <div key={statusFilter} className="divide-y divide-folio-rule panel-reveal">
                {filteredCandidates.map((c) => {
                  const candidateId = c._id || c.id || '';
                  const isFullyApproved = c.stage >= 4 && c.status === 'Approved';

                  return (
                    <div key={candidateId} className="p-5 sm:p-6 space-y-4">
                      {/* Header Row */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className="px-2 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider bg-folio-vault text-folio-goldInk border border-folio-vaultRule">
                              {c.brand}
                            </span>
                            <span className="text-xs font-semibold text-folio-inkMuted tabular-nums">
                              Unit {c.storeUnit} · {c.region}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-base sm:text-lg text-folio-ink uppercase tracking-tight">
                            {c.candidateName}{' '}
                            <span className="text-folio-inkMuted font-semibold">
                              — {c.company}
                            </span>
                          </h3>
                        </div>

                        <span
                          className={`self-start sm:self-auto px-2.5 py-1 rounded-sm text-xs font-bold uppercase tracking-wider border ${
                            isFullyApproved
                              ? 'bg-folio-clearanceSoft text-folio-clearance border-folio-clearance/30'
                              : 'bg-folio-sealSoft text-folio-seal border-folio-goldBorder/45'
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>

                      {/* Hairline Qualification Row */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-folio-rule border border-folio-rule rounded-sm overflow-hidden tabular-nums">
                        <div className="px-4 py-3 bg-folio-bone">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                            Credit Score
                          </span>
                          <span className="font-mono font-bold text-sm text-folio-ink mt-0.5 block">
                            {c.creditScore}
                          </span>
                        </div>
                        <div className="px-4 py-3 bg-folio-bone">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                            Background Check
                          </span>
                          <span className="font-bold text-sm text-folio-clearance mt-0.5 inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>{c.backgroundCheckStatus}</span>
                          </span>
                        </div>
                        <div className="px-4 py-3 bg-folio-bone">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                            Liquid Capital
                          </span>
                          <span className="font-mono font-bold text-sm text-folio-clearance mt-0.5 block">
                            {formatCurrency(c.liquidCapital)}
                          </span>
                        </div>
                        <div className="px-4 py-3 bg-folio-bone">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                            Audited Net Worth
                          </span>
                          <span className="font-mono font-bold text-sm text-folio-ink mt-0.5 block">
                            {formatCurrency(c.netWorth)}
                          </span>
                        </div>
                      </div>

                      {/* 4-Stage Sequential Gate Stepper */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                        {STAGES.map((st, idx) => {
                          const isComplete = c.stage > idx + 1 || isFullyApproved;
                          const isCurrent = !isComplete && c.stage === idx + 1;
                          return (
                            <div
                              key={idx}
                              className={`px-3 py-2.5 rounded-sm border flex items-center justify-between gap-2 transition-colors ${
                                isComplete
                                  ? 'bg-folio-clearanceSoft text-folio-clearance border-folio-clearance/35 font-bold'
                                  : isCurrent
                                  ? 'bg-folio-vault text-folio-goldInk border-folio-goldBorder/50 font-bold'
                                  : 'bg-white text-folio-inkMuted border-folio-rule font-medium'
                              }`}
                            >
                              <span className="truncate">{st}</span>
                              {isComplete ? (
                                <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
                              ) : isCurrent ? (
                                <Clock className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Circle className="w-3 h-3 shrink-0 opacity-50" />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer Action Bar */}
                      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-folio-inkSoft">
                          <Clock className="w-4 h-4 text-folio-seal shrink-0" />
                          <span>
                            Current Gate: {STAGES[c.stage - 1] || `Stage ${c.stage}`}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdvanceStage(candidateId)}
                          disabled={isFullyApproved}
                          className={`w-full sm:w-auto min-h-[40px] justify-center px-4 py-2 rounded-sm font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 ${
                            isFullyApproved
                              ? 'bg-folio-stone text-folio-inkMuted border border-folio-rule cursor-default'
                              : 'bg-atrium-cta text-white shadow-sm'
                          }`}
                        >
                          {c.stage === 3 ? (
                            <>
                              <FileCheck className="w-3.5 h-3.5" />
                              <span>Issue Final Brand Sign-Off</span>
                            </>
                          ) : isFullyApproved ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span>Transfer Approved</span>
                            </>
                          ) : (
                            <>
                              <span>Advance to Stage {c.stage + 1}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </WorkspaceAuthGuard>
    </div>
  );
}
