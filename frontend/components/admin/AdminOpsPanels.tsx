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
  { status: 'pending_review', label: 'Pending Review' },
  { status: 'active', label: 'Mark Active' },
  { status: 'under_contract', label: 'Under Contract' },
  { status: 'sold', label: 'Mark Sold' },
];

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
      <div className="flex flex-wrap items-center gap-2">
        {filterChips.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onStatusFilterChange(f.id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
              statusFilter === f.id
                ? 'bg-amber-500 border-amber-500 text-slate-950'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {listings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No franchise units match the current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((item) => {
            const isBusy =
              busyKey === `listing-${item._id}` || busyKey === `delete-${item._id}`;
            return (
              <article
                key={item._id}
                className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${
                          LISTING_STATUS_BADGE[item.status] || LISTING_STATUS_BADGE.active
                        }`}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {item.brandName}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        #{item._id.slice(-4)} · {item.category}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-semibold text-slate-900">
                      {item.publicTitle}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {item.exactAddress ? `${item.exactAddress} · ` : ''}
                      {item.region}, {item.state} · Seller:{' '}
                      <strong className="text-slate-900">
                        {item.seller?.name || 'Platform Inventory'}
                      </strong>
                      {item.seller?.email ? ` (${item.seller.email})` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {LISTING_STATUS_BUTTONS.map(({ status: statusOpt, label }) => (
                      <button
                        key={statusOpt}
                        type="button"
                        disabled={isBusy || item.status === statusOpt}
                        onClick={() => onListingStatusChange(item._id, statusOpt)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          item.status === statusOpt
                            ? 'bg-slate-950 border-slate-950 text-amber-300 cursor-default'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-900'
                        } disabled:opacity-60`}
                      >
                        {label}
                      </button>
                    ))}
                    <Link
                      href={`/listings/${item._id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-amber-500 transition-colors"
                    >
                      <span>Deal Room</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                    {confirmDeleteId === item._id ? (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDeleteListing(item._id)}
                          className="text-xs font-bold text-rose-700 hover:text-rose-900"
                        >
                          Confirm Delete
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
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-2xl border border-slate-200 bg-stone-50 p-3.5 text-xs tabular-nums">
                  <div>
                    <p className="text-slate-500 uppercase font-mono text-[10px]">Asking Price</p>
                    <p className="font-heading font-semibold text-sm text-slate-900 mt-0.5">
                      {formatCurrency(item.askingPrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 uppercase font-mono text-[10px]">Cash Flow (SDE)</p>
                    <p className="font-heading font-semibold text-sm text-emerald-700 mt-0.5">
                      {formatCurrency(item.cashFlow)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 uppercase font-mono text-[10px]">Gross Revenue</p>
                    <p className="font-heading font-semibold text-sm text-slate-900 mt-0.5">
                      {formatCurrency(item.grossRevenue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 uppercase font-mono text-[10px]">Active NDAs</p>
                    <p className="font-heading font-semibold text-sm text-slate-900 mt-0.5">
                      {item.ndaCount} signed
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 uppercase font-mono text-[10px]">Purchase Offers</p>
                    <p className="font-heading font-semibold text-sm text-slate-900 mt-0.5">
                      {item.offerCount} LOIs
                    </p>
                  </div>
                </div>

                {item.winningOffer && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs tabular-nums">
                    <div>
                      <span className="font-mono uppercase tracking-wider font-bold text-emerald-800 mr-2">
                        {item.status === 'sold' ? 'Closed Buyer:' : 'Selected LOI:'}
                      </span>
                      <strong className="text-slate-900">{item.winningOffer.buyerName}</strong>{' '}
                      <span className="text-slate-600">({item.winningOffer.buyerEmail})</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 font-semibold text-emerald-900">
                      <span>{formatCurrency(item.winningOffer.offerAmount)}</span>
                      <span className="font-normal text-slate-600">
                        {item.winningOffer.financingType}
                      </span>
                      <span>{formatDate(item.winningOffer.createdAt)}</span>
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
      className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider">
              <th className="py-3.5 px-5">Franchise Listing</th>
              <th className="py-3.5 px-5">Buyer</th>
              <th className="py-3.5 px-5">Offer / Cash Down</th>
              <th className="py-3.5 px-5">Financing</th>
              <th className="py-3.5 px-5">Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {offers.map((off) => (
              <tr key={off._id} className="hover:bg-stone-50">
                <td className="py-4 px-5">
                  <Link
                    href={`/listings/${off.listing}`}
                    className="font-semibold text-slate-900 hover:text-amber-700"
                  >
                    {off.listingTitle}
                  </Link>
                  <p className="text-slate-500 mt-0.5">{formatDate(off.createdAt)}</p>
                </td>
                <td className="py-4 px-5">
                  <p className="font-semibold text-slate-900">{off.buyerName}</p>
                  <p className="text-slate-500">{off.buyerEmail}</p>
                </td>
                <td className="py-4 px-5">
                  <p className="font-semibold text-slate-900">{formatCurrency(off.offerAmount)}</p>
                  <p className="text-slate-500">Down: {formatCurrency(off.cashDownPayment)}</p>
                </td>
                <td className="py-4 px-5 text-slate-700">
                  {off.financingType} · {off.closingTimelineDays}d
                </td>
                <td className="py-4 px-5">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      OFFER_STATUS_BADGE[off.status] || OFFER_STATUS_BADGE.submitted
                    }`}
                  >
                    {off.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="py-4 px-5 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    type="button"
                    disabled={busyKey === `offer-${off._id}` || off.status === 'accepted'}
                    onClick={() => onOfferStatusChange(off._id, 'accepted')}
                    className="rounded-full bg-emerald-700 px-3 py-1 text-white font-semibold hover:bg-emerald-800 disabled:opacity-40"
                  >
                    Accept LOI
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `offer-${off._id}` || off.status === 'under_review'}
                    onClick={() => onOfferStatusChange(off._id, 'under_review')}
                    className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-700 hover:border-slate-900 disabled:opacity-40"
                  >
                    Review
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `offer-${off._id}` || off.status === 'rejected'}
                    onClick={() => onOfferStatusChange(off._id, 'rejected')}
                    className="rounded-full border border-rose-200 px-2.5 py-1 text-rose-700 hover:bg-rose-50 disabled:opacity-40"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
            {offers.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No purchase offers found.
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
      className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider">
              <th className="py-3.5 px-5">Buyer Signatory</th>
              <th className="py-3.5 px-5">Franchise / Listing</th>
              <th className="py-3.5 px-5">Executed</th>
              <th className="py-3.5 px-5">IP Address</th>
              <th className="py-3.5 px-5">Status</th>
              <th className="py-3.5 px-5 text-right">Access Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {ndas.map((nda) => (
              <tr key={nda._id} className="hover:bg-stone-50">
                <td className="py-4 px-5">
                  <p className="font-semibold text-slate-900">{nda.buyerName}</p>
                  <p className="text-slate-500">{nda.buyerEmail}</p>
                </td>
                <td className="py-4 px-5">
                  <p className="font-semibold text-slate-900">
                    {nda.listing?.privateData?.brandName ||
                      nda.listing?.publicTitle ||
                      'Listing'}
                  </p>
                  <p className="text-slate-500">{nda.listing?.publicTitle || ''}</p>
                </td>
                <td className="py-4 px-5 text-slate-700">
                  {formatDate(nda.signedAt)}
                  <p className="text-slate-400">{nda.termsVersion || 'v2.4'}</p>
                </td>
                <td className="py-4 px-5 font-mono text-slate-600">
                  {nda.ipAddress || '127.0.0.1'}
                </td>
                <td className="py-4 px-5">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      nda.status === 'active'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {nda.status}
                  </span>
                </td>
                <td className="py-4 px-5 text-right">
                  <button
                    type="button"
                    disabled={busyKey === `nda-${nda._id}`}
                    onClick={() =>
                      onNdaStatusChange(
                        nda._id,
                        nda.status === 'active' ? 'revoked' : 'active'
                      )
                    }
                    className={`rounded-full border px-3 py-1 font-semibold transition-colors ${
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
                  No executed NDA records found.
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
      className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider">
              <th className="py-3.5 px-5">Candidate</th>
              <th className="py-3.5 px-5">Brand &amp; Unit</th>
              <th className="py-3.5 px-5">Liquidity / Net Worth</th>
              <th className="py-3.5 px-5">Stage</th>
              <th className="py-3.5 px-5">Status</th>
              <th className="py-3.5 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {transfers.map((tr) => (
              <tr key={tr._id} className="hover:bg-stone-50">
                <td className="py-4 px-5">
                  <p className="font-semibold text-slate-900">{tr.candidateName}</p>
                  <p className="text-slate-500">{tr.company}</p>
                </td>
                <td className="py-4 px-5">
                  <p className="font-semibold text-slate-900">{tr.brand}</p>
                  <p className="text-slate-500">
                    {tr.storeUnit} · {tr.region}
                  </p>
                </td>
                <td className="py-4 px-5">
                  <p className="font-semibold text-slate-900">
                    Liq: {formatCurrency(tr.liquidCapital)}
                  </p>
                  <p className="text-slate-500">
                    NW: {formatCurrency(tr.netWorth)} · FICO {tr.creditScore}
                  </p>
                </td>
                <td className="py-4 px-5 font-mono font-semibold text-amber-700">
                  Stage {tr.stage} / 4
                </td>
                <td className="py-4 px-5">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      tr.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-300'
                    }`}
                  >
                    {tr.status}
                  </span>
                </td>
                <td className="py-4 px-5 text-right">
                  <button
                    type="button"
                    disabled={busyKey === `transfer-${tr._id}` || tr.stage >= 4}
                    onClick={() => onAdvanceTransfer(tr._id)}
                    className="rounded-full bg-slate-950 px-3.5 py-1.5 text-white font-semibold hover:bg-slate-800 disabled:opacity-40"
                  >
                    {tr.stage >= 4 ? 'Approved' : 'Advance Stage'}
                  </button>
                </td>
              </tr>
            ))}
            {transfers.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No corporate transfer applications found.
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
    <section aria-label="Registered Users and Leads" className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-heading text-base font-semibold text-slate-900">
            Registered Platform Accounts ({users.length})
          </h3>
          <span className="font-mono text-xs text-slate-500">Admin signup blocked publicly</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead>
              <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider">
                <th className="py-3.5 px-5">User</th>
                <th className="py-3.5 px-5">Role</th>
                <th className="py-3.5 px-5">Financial Profile</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-stone-50">
                  <td className="py-4 px-5">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="text-slate-500">
                      {u.email} {u.company ? `· ${u.company}` : ''}
                    </p>
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        u.role === 'admin'
                          ? 'bg-slate-950 text-amber-300 border-slate-950'
                          : 'bg-stone-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {u.role === 'admin' && <ShieldCheck className="w-3 h-3" />}
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-slate-700">
                    Liq: {formatCurrency(u.liquidCapital)} · NW: {formatCurrency(u.netWorth)}
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        u.isVerified
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right">
                    <button
                      type="button"
                      disabled={busyKey === `user-${u._id}`}
                      onClick={() => onUserVerificationToggle(u)}
                      className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-slate-700 hover:border-slate-900 disabled:opacity-50"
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

      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-heading text-base font-semibold text-slate-900">
            Franchisor Demos &amp; Advisor Leads ({inquiries.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider">
                <th className="py-3.5 px-5">Lead</th>
                <th className="py-3.5 px-5">Type &amp; Organization</th>
                <th className="py-3.5 px-5">Notes</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {inquiries.map((inq) => (
                <tr key={inq._id} className="hover:bg-stone-50">
                  <td className="py-4 px-5">
                    <p className="font-semibold text-slate-900">{inq.name}</p>
                    <p className="text-slate-500">
                      {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                    </p>
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-semibold text-slate-900">{inq.organization || '—'}</p>
                    <p className="text-slate-500">
                      {inq.type === 'franchisor_demo' ? 'Franchisor Demo' : 'Advisor Application'}
                      {inq.category ? ` · ${inq.category}` : ''}
                    </p>
                  </td>
                  <td className="py-4 px-5 text-slate-600 max-w-xs truncate">
                    {inq.message || inq.experienceYears || '—'}
                  </td>
                  <td className="py-4 px-5">
                    <span className="inline-flex rounded-full border border-slate-200 bg-stone-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-700">
                      {inq.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={busyKey === `inq-${inq._id}` || inq.status === 'in_review'}
                      onClick={() => onInquiryStatus(inq._id, 'in_review')}
                      className="rounded-full border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:border-slate-900 disabled:opacity-40"
                    >
                      In Review
                    </button>
                    <button
                      type="button"
                      disabled={busyKey === `inq-${inq._id}` || inq.status === 'contacted'}
                      onClick={() => onInquiryStatus(inq._id, 'contacted')}
                      className="rounded-full bg-slate-950 px-3 py-1 font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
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
