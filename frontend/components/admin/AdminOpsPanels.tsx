'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ExternalLink, ShieldCheck, Trash2 } from 'lucide-react';

export interface AdminWinningOffer {
  _id: string;
  buyerName: string;
  buyerEmail: string;
  company?: string;
  offerAmount: number;
  financingType: string;
  status: string;
  createdAt: string;
}

export interface AdminListingRecord {
  _id: string;
  publicTitle: string;
  brandName: string;
  exactAddress: string;
  city: string;
  category: string;
  region: string;
  state: string;
  status: 'pending_review' | 'active' | 'under_contract' | 'sold';
  askingPrice: number;
  cashFlow: number;
  grossRevenue: number;
  employeeCount: number;
  establishedYear?: number | null;
  seller?: { _id?: string; name?: string; email?: string; company?: string } | null;
  ndaCount: number;
  offerCount: number;
  winningOffer?: AdminWinningOffer | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOfferRecord {
  _id: string;
  listing: string;
  listingTitle: string;
  buyerName: string;
  buyerEmail: string;
  company?: string;
  offerAmount: number;
  cashDownPayment: number;
  financingType: string;
  closingTimelineDays: number;
  status: 'submitted' | 'under_review' | 'accepted' | 'countered' | 'rejected';
  createdAt: string;
}

export interface AdminNdaRecord {
  _id: string;
  buyerName: string;
  buyerEmail: string;
  company?: string;
  ipAddress?: string;
  signedAt: string;
  expiresAt?: string;
  termsVersion?: string;
  status: 'active' | 'revoked' | 'expired';
  listing?: {
    _id?: string;
    publicTitle?: string;
    state?: string;
    region?: string;
    privateData?: { brandName?: string };
  } | null;
}

export interface AdminTransferRecord {
  _id: string;
  candidateName: string;
  company: string;
  storeUnit: string;
  brand: string;
  region: string;
  liquidCapital: number;
  netWorth: number;
  creditScore: string;
  backgroundCheckStatus: string;
  stage: number;
  status: 'In Review' | 'Approved' | 'Action Needed';
  createdAt: string;
}

export interface AdminUserRecord {
  _id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller' | 'franchisor' | 'consultant' | 'admin';
  company?: string;
  phone?: string;
  netWorth?: number;
  liquidCapital?: number;
  isVerified: boolean;
  createdAt: string;
}

export interface AdminInquiryRecord {
  _id: string;
  type: 'franchisor_demo' | 'advisor_registration' | string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  category?: string;
  experienceYears?: string;
  message?: string;
  status: 'new' | 'in_review' | 'contacted';
  createdAt: string;
}

export interface AdminKpis {
  totalListings: number;
  activeCount: number;
  underContractCount: number;
  soldCount: number;
  totalInventoryVolume: number;
  soldVolume: number;
  underContractVolume: number;
  totalOffers: number;
  acceptedOffers: number;
  activeNdas: number;
  totalNdas: number;
  totalUsers: number;
  verifiedUsers: number;
  pendingTransfers: number;
  totalTransfers: number;
  openInquiries: number;
  totalInquiries: number;
}

export type ListingStatusFilter = 'all' | 'pending_review' | 'active' | 'under_contract' | 'sold';

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const LISTING_STATUS_LABEL: Record<AdminListingRecord['status'], string> = {
  pending_review: 'Pending Review',
  active: 'Active',
  under_contract: 'Under Contract',
  sold: 'Sold',
};

const LISTING_STATUS_BADGE: Record<string, string> = {
  pending_review: 'bg-sky-50 text-sky-800 border-sky-200',
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  under_contract: 'bg-amber-50 text-amber-800 border-amber-300',
  sold: 'bg-slate-900 text-amber-300 border-slate-900',
};

const LISTING_STATUS_BUTTONS: Array<{
  status: AdminListingRecord['status'];
  label: string;
}> = [
  { status: 'pending_review', label: 'Pending' },
  { status: 'active', label: 'Active' },
  { status: 'under_contract', label: 'Under Contract' },
  { status: 'sold', label: 'Sold' },
];

const OFFER_STATUS_LABEL: Record<string, string> = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  accepted: 'Accepted',
  countered: 'Countered',
  rejected: 'Rejected',
};

const OFFER_STATUS_BADGE: Record<string, string> = {
  submitted: 'bg-sky-50 text-sky-800 border-sky-200',
  under_review: 'bg-amber-50 text-amber-800 border-amber-300',
  accepted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  countered: 'bg-violet-50 text-violet-800 border-violet-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function formatCurrency(val?: number | null): string {
  return CURRENCY_FORMATTER.format(Number(val) || 0);
}

export function formatDate(val?: string | null): string {
  if (!val) return '—';
  return new Date(val).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface AdminListingsPanelProps {
  listings: AdminListingRecord[];
  allListingsCount: number;
  kpis: AdminKpis | null;
  statusFilter: ListingStatusFilter;
  onStatusFilterChange: (next: ListingStatusFilter) => void;
  busyKey: string | null;
  confirmDeleteId: string | null;
  onConfirmDeleteChange: (id: string | null) => void;
  onListingStatusChange: (
    listingId: string,
    nextStatus: AdminListingRecord['status']
  ) => void;
  onDeleteListing: (listingId: string) => void;
}

/**
 * Memoized admin listings & sold tracker tab panel.
 */
export const AdminListingsPanel = React.memo(function AdminListingsPanel({
  listings,
  allListingsCount,
  kpis,
  statusFilter,
  onStatusFilterChange,
  busyKey,
  confirmDeleteId,
  onConfirmDeleteChange,
  onListingStatusChange,
  onDeleteListing,
}: AdminListingsPanelProps) {
  const pendingReviewCount = useMemo(
    () =>
      kpis
        ? Math.max(
            0,
            kpis.totalListings - (kpis.activeCount + kpis.underContractCount + kpis.soldCount)
          )
        : 0,
    [kpis]
  );

  const filterChips = useMemo(
    () =>
      [
        { id: 'all', label: `All (${allListingsCount})` },
        { id: 'pending_review', label: `Pending Review (${pendingReviewCount})` },
        { id: 'active', label: `Active (${kpis?.activeCount ?? 0})` },
        { id: 'under_contract', label: `Under Contract (${kpis?.underContractCount ?? 0})` },
        { id: 'sold', label: `Sold (${kpis?.soldCount ?? 0})` },
      ] as const,
    [allListingsCount, pendingReviewCount, kpis]
  );

  return (
    <section aria-label="Franchise Inventory and Sold Tracker" className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {filterChips.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onStatusFilterChange(f.id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors tabular-nums ${
              statusFilter === f.id
                ? 'bg-amber-500 border-amber-500 text-slate-950 font-semibold'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:text-slate-950'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {listings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-1.5">
          <p className="text-sm font-medium text-slate-900">No franchise listings match this view</p>
          <p className="text-xs text-slate-500">
            Adjust the status filter above or clear the search query to see all inventory.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((item) => {
            const isBusy =
              busyKey === `listing-${item._id}` || busyKey === `delete-${item._id}`;
            return (
              <article
                key={item._id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                          LISTING_STATUS_BADGE[item.status] || LISTING_STATUS_BADGE.active
                        }`}
                      >
                        {LISTING_STATUS_LABEL[item.status] || item.status}
                      </span>
                      <span className="rounded-md bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-xs font-medium text-amber-900">
                        {item.brandName}
                      </span>
                      <span className="text-xs text-slate-500">
                        <span className="font-mono">#{item._id.slice(-4)}</span> · {item.category}
                      </span>
                    </div>
                    <h3 className="font-heading text-base font-semibold text-slate-950">
                      {item.publicTitle}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {item.exactAddress ? `${item.exactAddress} · ` : ''}
                      {item.region}, {item.state} · Seller:{' '}
                      <strong className="font-medium text-slate-900">
                        {item.seller?.name || 'Platform Inventory'}
                      </strong>
                      {item.seller?.email ? ` (${item.seller.email})` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div
                      role="group"
                      aria-label={`Change status for ${item.publicTitle}`}
                      className="inline-flex flex-wrap items-center rounded-lg border border-slate-200 bg-stone-50 p-0.5"
                    >
                      {LISTING_STATUS_BUTTONS.map(({ status: statusOpt, label }) => (
                        <button
                          key={statusOpt}
                          type="button"
                          disabled={isBusy || item.status === statusOpt}
                          onClick={() => onListingStatusChange(item._id, statusOpt)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                            item.status === statusOpt
                              ? 'bg-slate-950 text-amber-300'
                              : 'text-slate-600 hover:text-slate-950 hover:bg-white'
                          } disabled:cursor-default`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <Link
                      href={`/listings/${item._id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950 transition-colors"
                    >
                      <span>Deal Room</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>

                    {confirmDeleteId === item._id ? (
                      <div className="inline-flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDeleteListing(item._id)}
                          className="text-xs font-semibold text-rose-700 hover:text-rose-900"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => onConfirmDeleteChange(null)}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onConfirmDeleteChange(item._id)}
                        aria-label={`Delete ${item.publicTitle}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 text-xs tabular-nums">
                  <div className="bg-stone-50/70 px-3.5 py-2.5">
                    <p className="text-slate-500 font-medium">Asking Price</p>
                    <p className="font-semibold text-sm text-slate-950 mt-0.5">
                      {formatCurrency(item.askingPrice)}
                    </p>
                  </div>
                  <div className="bg-stone-50/70 px-3.5 py-2.5">
                    <p className="text-slate-500 font-medium">Cash Flow (SDE)</p>
                    <p className="font-semibold text-sm text-emerald-700 mt-0.5">
                      {formatCurrency(item.cashFlow)}
                    </p>
                  </div>
                  <div className="bg-stone-50/70 px-3.5 py-2.5">
                    <p className="text-slate-500 font-medium">Gross Revenue</p>
                    <p className="font-semibold text-sm text-slate-950 mt-0.5">
                      {formatCurrency(item.grossRevenue)}
                    </p>
                  </div>
                  <div className="bg-stone-50/70 px-3.5 py-2.5">
                    <p className="text-slate-500 font-medium">Signed NDAs</p>
                    <p className="font-semibold text-sm text-slate-950 mt-0.5">
                      {item.ndaCount}
                    </p>
                  </div>
                  <div className="bg-stone-50/70 px-3.5 py-2.5">
                    <p className="text-slate-500 font-medium">Purchase LOIs</p>
                    <p className="font-semibold text-sm text-slate-950 mt-0.5">
                      {item.offerCount}
                    </p>
                  </div>
                </div>

                {item.winningOffer && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs tabular-nums">
                    <div>
                      <span className="font-semibold text-emerald-900 mr-2">
                        {item.status === 'sold' ? 'Closed Buyer:' : 'Selected LOI:'}
                      </span>
                      <span className="font-medium text-slate-900">
                        {item.winningOffer.buyerName}
                      </span>{' '}
                      <span className="text-slate-600">({item.winningOffer.buyerEmail})</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 font-medium text-emerald-900">
                      <span>{formatCurrency(item.winningOffer.offerAmount)}</span>
                      <span className="text-slate-600">{item.winningOffer.financingType}</span>
                      <span className="text-slate-600">{formatDate(item.winningOffer.createdAt)}</span>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
});

/**
 * Memoized admin purchase offers & LOIs table panel.
 */
export const AdminOffersPanel = React.memo(function AdminOffersPanel({
  offers,
  busyKey,
  onOfferStatusChange,
}: {
  offers: AdminOfferRecord[];
  busyKey: string | null;
  onOfferStatusChange: (
    offerId: string,
    status: 'under_review' | 'accepted' | 'countered' | 'rejected'
  ) => void;
}) {
  return (
    <section
      aria-label="Purchase Offers Ledger"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-3 px-4">Franchise Listing</th>
              <th className="py-3 px-4">Buyer</th>
              <th className="py-3 px-4">Offer / Cash Down</th>
              <th className="py-3 px-4">Financing</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {offers.map((off) => (
              <tr key={off._id} className="hover:bg-stone-50/70">
                <td className="py-3.5 px-4">
                  <Link
                    href={`/listings/${off.listing}`}
                    className="font-semibold text-slate-900 hover:text-amber-700"
                  >
                    {off.listingTitle}
                  </Link>
                  <p className="text-slate-500 mt-0.5">{formatDate(off.createdAt)}</p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-medium text-slate-900">{off.buyerName}</p>
                  <p className="text-slate-500">{off.buyerEmail}</p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-slate-900">{formatCurrency(off.offerAmount)}</p>
                  <p className="text-slate-500">Down: {formatCurrency(off.cashDownPayment)}</p>
                </td>
                <td className="py-3.5 px-4 text-slate-700">
                  {off.financingType} · {off.closingTimelineDays}d
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                      OFFER_STATUS_BADGE[off.status] || OFFER_STATUS_BADGE.submitted
                    }`}
                  >
                    {OFFER_STATUS_LABEL[off.status] || off.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    type="button"
                    disabled={busyKey === `offer-${off._id}` || off.status === 'accepted'}
                    onClick={() => onOfferStatusChange(off._id, 'accepted')}
                    className="rounded-lg bg-emerald-700 px-2.5 py-1 text-white font-medium hover:bg-emerald-800 disabled:opacity-40"
                  >
                    Accept LOI
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `offer-${off._id}` || off.status === 'under_review'}
                    onClick={() => onOfferStatusChange(off._id, 'under_review')}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:border-slate-400 disabled:opacity-40"
                  >
                    Review
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `offer-${off._id}` || off.status === 'rejected'}
                    onClick={() => onOfferStatusChange(off._id, 'rejected')}
                    className="rounded-lg border border-rose-200 px-2.5 py-1 font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-40"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
            {offers.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No purchase offers match this filter. Buyer LOIs submitted in a listing deal room appear here for triage.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
});

/**
 * Memoized admin executed NDA audit log table.
 */
export const AdminNdasPanel = React.memo(function AdminNdasPanel({
  ndas,
  busyKey,
  onNdaStatusChange,
}: {
  ndas: AdminNdaRecord[];
  busyKey: string | null;
  onNdaStatusChange: (ndaId: string, status: 'active' | 'revoked') => void;
}) {
  return (
    <section
      aria-label="NDA Audit Log"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-3 px-4">Buyer Signatory</th>
              <th className="py-3 px-4">Franchise / Listing</th>
              <th className="py-3 px-4">Executed</th>
              <th className="py-3 px-4">IP Address</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Access Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {ndas.map((nda) => (
              <tr key={nda._id} className="hover:bg-stone-50/70">
                <td className="py-3.5 px-4">
                  <p className="font-medium text-slate-900">{nda.buyerName}</p>
                  <p className="text-slate-500">{nda.buyerEmail}</p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-medium text-slate-900">
                    {nda.listing?.privateData?.brandName ||
                      nda.listing?.publicTitle ||
                      'Listing'}
                  </p>
                  <p className="text-slate-500">{nda.listing?.publicTitle || ''}</p>
                </td>
                <td className="py-3.5 px-4 text-slate-700">
                  {formatDate(nda.signedAt)}
                  <p className="text-slate-500">{nda.termsVersion || 'v2.4'}</p>
                </td>
                <td className="py-3.5 px-4 font-mono text-slate-600">
                  {nda.ipAddress || '127.0.0.1'}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${
                      nda.status === 'active'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {nda.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    disabled={busyKey === `nda-${nda._id}`}
                    onClick={() =>
                      onNdaStatusChange(
                        nda._id,
                        nda.status === 'active' ? 'revoked' : 'active'
                      )
                    }
                    className={`rounded-lg border px-2.5 py-1 font-medium transition-colors ${
                      nda.status === 'active'
                        ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                        : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {nda.status === 'active' ? 'Revoke Access' : 'Restore Active'}
                  </button>
                </td>
              </tr>
            ))}
            {ndas.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No executed NDAs match this filter. Signed confidentiality agreements appear here with signatory timestamps.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
});

/**
 * Memoized franchisor corporate approval transfer pipeline table.
 */
export const AdminTransfersPanel = React.memo(function AdminTransfersPanel({
  transfers,
  busyKey,
  onAdvanceTransfer,
}: {
  transfers: AdminTransferRecord[];
  busyKey: string | null;
  onAdvanceTransfer: (transferId: string) => void;
}) {
  return (
    <section
      aria-label="Franchisor Transfer Pipeline"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-3 px-4">Candidate</th>
              <th className="py-3 px-4">Brand &amp; Unit</th>
              <th className="py-3 px-4">Liquidity / Net Worth</th>
              <th className="py-3 px-4">Stage</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {transfers.map((tr) => (
              <tr key={tr._id} className="hover:bg-stone-50/70">
                <td className="py-3.5 px-4">
                  <p className="font-medium text-slate-900">{tr.candidateName}</p>
                  <p className="text-slate-500">{tr.company}</p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-medium text-slate-900">{tr.brand}</p>
                  <p className="text-slate-500">
                    {tr.storeUnit} · {tr.region}
                  </p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-medium text-slate-900">
                    Liq: {formatCurrency(tr.liquidCapital)}
                  </p>
                  <p className="text-slate-500">
                    NW: {formatCurrency(tr.netWorth)} · FICO {tr.creditScore}
                  </p>
                </td>
                <td className="py-3.5 px-4 font-semibold text-amber-800">Stage {tr.stage} / 4</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                      tr.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-300'
                    }`}
                  >
                    {tr.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    disabled={busyKey === `transfer-${tr._id}` || tr.stage >= 4}
                    onClick={() => onAdvanceTransfer(tr._id)}
                    className="rounded-lg bg-slate-950 px-3 py-1 text-white font-medium hover:bg-slate-800 disabled:opacity-40"
                  >
                    {tr.stage >= 4 ? 'Approved' : 'Advance Stage'}
                  </button>
                </td>
              </tr>
            ))}
            {transfers.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No corporate transfer applications match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
});

/**
 * Memoized registered accounts and inbound franchisor/advisor leads panel.
 */
export const AdminUsersLeadsPanel = React.memo(function AdminUsersLeadsPanel({
  users,
  inquiries,
  busyKey,
  onUserVerificationToggle,
  onInquiryStatus,
}: {
  users: AdminUserRecord[];
  inquiries: AdminInquiryRecord[];
  busyKey: string | null;
  onUserVerificationToggle: (targetUser: AdminUserRecord) => void;
  onInquiryStatus: (inquiryId: string, status: 'in_review' | 'contacted') => void;
}) {
  return (
    <section aria-label="Registered Users and Leads" className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
          <h3 className="font-heading text-sm font-semibold text-slate-950">
            Registered Platform Accounts ({users.length})
          </h3>
          <span className="text-xs text-slate-500">Role-gated accreditation</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead>
              <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Financial Profile</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-stone-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-900">{u.name}</p>
                    <p className="text-slate-500">
                      {u.email} {u.company ? `· ${u.company}` : ''}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${
                        u.role === 'admin'
                          ? 'bg-slate-950 text-amber-300 border-slate-950'
                          : 'bg-stone-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {u.role === 'admin' && <ShieldCheck className="w-3.5 h-3.5" />}
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">
                    Liq: {formatCurrency(u.liquidCapital)} · NW: {formatCurrency(u.netWorth)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                        u.isVerified
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      disabled={busyKey === `user-${u._id}`}
                      onClick={() => onUserVerificationToggle(u)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:border-slate-400 disabled:opacity-50"
                    >
                      {u.isVerified ? 'Revoke Verify' : 'Mark Verified'}
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No registered accounts match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200">
          <h3 className="font-heading text-sm font-semibold text-slate-950">
            Franchisor Demos &amp; Advisor Leads ({inquiries.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-3 px-4">Lead</th>
                <th className="py-3 px-4">Type &amp; Organization</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {inquiries.map((inq) => (
                <tr key={inq._id} className="hover:bg-stone-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-900">{inq.name}</p>
                    <p className="text-slate-500">
                      {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-900">{inq.organization || '—'}</p>
                    <p className="text-slate-500">
                      {inq.type === 'franchisor_demo' ? 'Franchisor Demo' : 'Advisor Application'}
                      {inq.category ? ` · ${inq.category}` : ''}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                    {inq.message || inq.experienceYears || '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex rounded-md border border-slate-200 bg-stone-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
                      {inq.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={busyKey === `inq-${inq._id}` || inq.status === 'in_review'}
                      onClick={() => onInquiryStatus(inq._id, 'in_review')}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:border-slate-400 disabled:opacity-40"
                    >
                      In Review
                    </button>
                    <button
                      type="button"
                      disabled={busyKey === `inq-${inq._id}` || inq.status === 'contacted'}
                      onClick={() => onInquiryStatus(inq._id, 'contacted')}
                      className="rounded-lg bg-slate-950 px-2.5 py-1 font-medium text-white hover:bg-slate-800 disabled:opacity-40"
                    >
                      Contacted
                    </button>
                  </td>
                </tr>
              ))}
              {inquiries.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No inbound franchisor or advisor leads match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
});
