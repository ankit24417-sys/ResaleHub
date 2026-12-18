'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { WorkspaceHeader, WorkspaceAuthGuard } from '@/components/workspace/WorkspaceHeader';
import {
  FileCheck,
  Check,
  PlusCircle,
  AlertCircle,
  X,
} from 'lucide-react';

interface OfferItem {
  _id: string;
  id?: string;
  buyerName: string;
  buyerEmail: string;
  company: string;
  listingTitle: string;
  offerAmount: number;
  cashDownPayment: number;
  financingType: string;
  closingTimelineDays: number;
  contingencies: string[];
  status: 'submitted' | 'under_review' | 'accepted' | 'countered' | 'rejected';
  notes: string;
  createdAt: string;
}

type OfferFilter = 'all' | 'pending' | 'accepted' | 'rejected';

export default function SellerOffersPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [filter, setFilter] = useState<OfferFilter>('all');

  useEffect(() => {
    const fetchOffers = async () => {
      if (!isAuthenticated || !user || !['seller', 'admin'].includes(user.role)) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('/api/offers/seller', {
          credentials: 'include',
          cache: 'no-store',
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'Failed to load offers from database.');
        }
        const data = await res.json();
        setOffers(Array.isArray(data.offers) ? data.offers : []);
      } catch (err: any) {
        setError(err.message || 'Failed to load offers.');
        setOffers([]);
      } finally {
        setLoading(false);
      }
    };

    if (!isLoading) {
      fetchOffers();
    }
  }, [isAuthenticated, user, isLoading]);

  const handleUpdateStatus = async (id: string, newStatus: 'accepted' | 'rejected') => {
    try {
      const res = await fetch(`/api/offers/${id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to update offer status.');
      }

      setOffers((prev) =>
        prev.map((o) =>
          o._id === id || o.id === id ? { ...o, status: newStatus } : o
        )
      );
      setNotification(`Offer status updated to ${newStatus.toUpperCase()}.`);
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      setNotification(err.message || 'Unable to update offer status.');
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const filteredOffers = useMemo(() => {
    if (filter === 'all') return offers;
    if (filter === 'pending') {
      return offers.filter((o) => o.status !== 'accepted' && o.status !== 'rejected');
    }
    return offers.filter((o) => o.status === filter);
  }, [offers, filter]);

  const pendingCount = offers.filter(
    (o) => o.status !== 'accepted' && o.status !== 'rejected'
  ).length;
  const acceptedCount = offers.filter((o) => o.status === 'accepted').length;
  const topOffer =
    offers.length > 0 ? Math.max(...offers.map((o) => o.offerAmount || 0)) : 0;

  return (
    <div className="min-h-screen bg-folio-bone">
      <WorkspaceHeader
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          { label: 'Seller Console' },
        ]}
        title="Purchase Offers &"
        highlightWord="LOI Pipeline"
        subtitle="Evaluate submitted Letters of Intent, down payment structures, and buyer liquidity from NDA-cleared acquirers."
        tabs={[
          {
            label: 'Offers Pipeline',
            href: '/seller/offers',
            active: true,
            badge: offers.length,
          },
          {
            label: 'Listing Studio',
            href: '/seller/create',
          },
          {
            label: 'Blind Resales',
            href: '/#listings-grid',
          },
        ]}
        actions={
          <Link
            href="/seller/create"
            className="min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Create Blind Listing</span>
          </Link>
        }
      />

      <WorkspaceAuthGuard
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['seller', 'admin']}
        loginRedirect="/seller/offers"
        portalName="Seller Offers & LOI Pipeline"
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

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          {/* 3-Column Summary Bar */}
          <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-folio-rule tabular-nums">
            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Received LOIs
              </span>
              <p className="font-display font-extrabold text-2xl text-folio-ink mt-1">
                {offers.length} Active
              </p>
            </div>
            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Pending Seller Decision
              </span>
              <p className="font-display font-extrabold text-2xl text-folio-seal mt-1">
                {pendingCount} Open
              </p>
            </div>
            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Highest Submitted Bid
              </span>
              <p className="font-display font-extrabold text-2xl text-folio-clearance mt-1">
                {topOffer > 0 ? formatCurrency(topOffer) : '—'}
              </p>
            </div>
          </div>

          {/* Filter & Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-folio-rule">
            <h2 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
              Incoming Letters of Intent
            </h2>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter offers by status">
              {[
                { id: 'all', label: `All (${offers.length})` },
                { id: 'pending', label: `Pending (${pendingCount})` },
                { id: 'accepted', label: `Accepted (${acceptedCount})` },
                { id: 'rejected', label: 'Rejected' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id as OfferFilter)}
                  className={`min-h-[34px] px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-colors ${
                    filter === opt.id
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
            <div className="bg-folio-sheet rounded-md p-10 text-center border border-folio-rule shadow-sm space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-folio-clearance border-t-transparent animate-spin mx-auto" />
              <p className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
                Loading Purchase Offers...
              </p>
            </div>
          ) : error ? (
            <div className="bg-folio-sheet rounded-md p-10 text-center border border-rose-300 shadow-sm space-y-2">
              <AlertCircle className="w-9 h-9 text-rose-600 mx-auto" />
              <h3 className="font-display font-bold text-base text-folio-ink uppercase">
                Unable to Load Offers
              </h3>
              <p className="text-xs text-folio-inkSoft max-w-md mx-auto">{error}</p>
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="bg-folio-sheet rounded-md p-10 sm:p-12 text-center border border-folio-rule shadow-sm space-y-3">
              <FileCheck className="w-10 h-10 text-folio-inkMuted mx-auto" />
              <h3 className="font-display font-bold text-base text-folio-ink uppercase">
                {offers.length === 0 ? 'No Purchase Offers Received Yet' : 'No Offers Match Filter'}
              </h3>
              <p className="text-sm text-folio-inkSoft max-w-md mx-auto">
                {offers.length === 0
                  ? 'Publish a confidential blind listing in the Seller Studio so NDA-cleared buyers can submit binding LOIs.'
                  : 'Select another status filter above to view all submitted offers.'}
              </p>
              {offers.length === 0 && (
                <div className="pt-2">
                  <Link
                    href="/seller/create"
                    className="inline-flex items-center justify-center min-h-[42px] px-5 py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
                  >
                    Open Seller Listing Studio
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div key={filter} className="space-y-5 panel-reveal">
              {filteredOffers.map((offer) => {
                const offerId = offer._id || offer.id || '';
                return (
                  <article
                    key={offerId}
                    className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm overflow-hidden"
                  >
                    {/* Top Row */}
                    <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-folio-rule">
                      <div className="min-w-0">
                        <span className="inline-block px-2 py-0.5 rounded-sm font-mono text-xs font-bold uppercase tracking-wider bg-folio-vault text-folio-goldInk border border-folio-goldBorder/35 tabular-nums">
                          LOI #{offerId.slice(-6).toUpperCase()}
                        </span>
                        <h3 className="font-display font-bold text-base sm:text-lg text-folio-ink uppercase tracking-tight mt-1.5">
                          {offer.listingTitle}
                        </h3>
                      </div>

                      <span
                        className={`self-start sm:self-auto px-2.5 py-1 rounded-sm text-xs font-bold uppercase tracking-wider border ${
                          offer.status === 'accepted'
                            ? 'bg-folio-clearanceSoft text-folio-clearance border-folio-clearance/30'
                            : offer.status === 'rejected'
                            ? 'bg-rose-50 text-rose-700 border-rose-300'
                            : 'bg-folio-sealSoft text-folio-seal border-folio-goldBorder/45'
                        }`}
                      >
                        Status: {offer.status.replace('_', ' ')}
                      </span>
                    </div>

                    {/* 4-Column Deal Terms Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-folio-rule border-b border-folio-rule tabular-nums">
                      <div className="p-4 sm:px-6 bg-folio-bone">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                          Offer Amount
                        </span>
                        <p className="font-display font-extrabold text-lg sm:text-xl text-folio-ink mt-0.5">
                          {formatCurrency(offer.offerAmount)}
                        </p>
                      </div>
                      <div className="p-4 sm:px-6 bg-folio-bone">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                          Cash Down
                        </span>
                        <p className="font-display font-extrabold text-lg sm:text-xl text-folio-clearance mt-0.5">
                          {formatCurrency(offer.cashDownPayment)}
                        </p>
                      </div>
                      <div className="p-4 sm:px-6 bg-folio-bone">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                          Financing
                        </span>
                        <p className="font-bold text-sm text-folio-ink mt-1">
                          {offer.financingType}
                        </p>
                      </div>
                      <div className="p-4 sm:px-6 bg-folio-bone">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                          Closing Target
                        </span>
                        <p className="font-bold text-sm text-folio-ink mt-1">
                          {offer.closingTimelineDays} Days
                        </p>
                      </div>
                    </div>

                    {/* Buyer Credentials & Notes Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-folio-rule border-b border-folio-rule text-xs">
                      <div className="p-4 sm:px-6">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                          Prospective Buyer
                        </span>
                        <p className="font-bold text-sm text-folio-ink mt-0.5">
                          {offer.buyerName} ({offer.company})
                        </p>
                        <p className="text-folio-inkSoft break-all mt-0.5">
                          {offer.buyerEmail}
                        </p>
                      </div>
                      <div className="p-4 sm:px-6">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                          Transition Terms &amp; Notes
                        </span>
                        <p className="text-sm text-folio-inkSoft mt-0.5">
                          {offer.notes || 'Standard franchisor transfer terms.'}
                        </p>
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-folio-sheet">
                      <span className="text-xs text-folio-inkMuted">
                        Contingencies: Franchisor Approval, Lease Assignment, CPA Audit
                      </span>

                      <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full sm:w-auto">
                        <button
                          type="button"
                          disabled={offer.status === 'rejected'}
                          onClick={() => handleUpdateStatus(offerId, 'rejected')}
                          className="flex-1 sm:flex-none min-h-[38px] px-4 py-2 rounded-sm border border-folio-rule bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 text-folio-inkSoft font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-45"
                        >
                          Reject Offer
                        </button>
                        <button
                          type="button"
                          disabled={offer.status === 'accepted'}
                          onClick={() => handleUpdateStatus(offerId, 'accepted')}
                          className="flex-1 sm:flex-none min-h-[38px] px-5 py-2 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-45 inline-flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>Accept LOI</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </WorkspaceAuthGuard>
    </div>
  );
}
