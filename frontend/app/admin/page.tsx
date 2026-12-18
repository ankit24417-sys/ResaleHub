'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { WorkspaceAuthGuard } from '@/components/workspace/WorkspaceHeader';
import {
  ShieldCheck,
  RefreshCw,
  Search,
  Building2,
  CheckCircle2,
  FileSignature,
  Briefcase,
  Users,
  GitBranch,
  Trash2,
  ExternalLink,
  X,
  PlusCircle,
} from 'lucide-react';

interface AdminWinningOffer {
  _id: string;
  buyerName: string;
  buyerEmail: string;
  company?: string;
  offerAmount: number;
  financingType: string;
  status: string;
  createdAt: string;
}

interface AdminListingRecord {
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

interface AdminOfferRecord {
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

interface AdminNdaRecord {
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

interface AdminTransferRecord {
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

interface AdminUserRecord {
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

interface AdminInquiryRecord {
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

interface AdminKpis {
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

type AdminTab = 'listings' | 'offers' | 'ndas' | 'transfers' | 'users';
type ListingStatusFilter = 'all' | 'pending_review' | 'active' | 'under_contract' | 'sold';

const LISTING_STATUS_BADGE: Record<string, string> = {
  pending_review: 'bg-sky-50 text-sky-800 border-sky-200',
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  under_contract: 'bg-amber-50 text-amber-800 border-amber-300',
  sold: 'bg-slate-900 text-amber-300 border-slate-900',
};

const OFFER_STATUS_BADGE: Record<string, string> = {
  submitted: 'bg-sky-50 text-sky-800 border-sky-200',
  under_review: 'bg-amber-50 text-amber-800 border-amber-300',
  accepted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  countered: 'bg-violet-50 text-violet-800 border-violet-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

const formatCurrency = (val?: number | null) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);

const formatDate = (val?: string | null) => {
  if (!val) return '—';
  return new Date(val).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export default function AdminDashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [listings, setListings] = useState<AdminListingRecord[]>([]);
  const [offers, setOffers] = useState<AdminOfferRecord[]>([]);
  const [ndas, setNdas] = useState<AdminNdaRecord[]>([]);
  const [transfers, setTransfers] = useState<AdminTransferRecord[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('listings');
  const [listingStatusFilter, setListingStatusFilter] = useState<ListingStatusFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/admin/overview', {
        credentials: 'include',
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to load admin telemetry.');
      }

      setKpis(data.kpis);
      setListings(data.listings || []);
      setOffers(data.offers || []);
      setNdas(data.ndas || []);
      setTransfers(data.transfers || []);
      setUsers(data.users || []);
      setInquiries(data.inquiries || []);
    } catch (err: any) {
      setError(err.message || 'Unable to load admin workspace.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!isLoading) {
      loadOverview();
    }
  }, [isLoading, loadOverview]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4500);
  };

  const handleListingStatusChange = async (
    listingId: string,
    nextStatus: 'pending_review' | 'active' | 'under_contract' | 'sold'
  ) => {
    try {
      setBusyKey(`listing-${listingId}`);
      const res = await fetch(`/api/admin/listings/${listingId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Status update failed.');
      showToast(data.message || `Listing updated to ${nextStatus}.`);
      await loadOverview();
    } catch (err: any) {
      setError(err.message || 'Failed to update listing status.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    try {
      setBusyKey(`delete-${listingId}`);
      const res = await fetch(`/api/admin/listings/${listingId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Delete failed.');
      setConfirmDeleteId(null);
      showToast(data.message || 'Listing removed.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message || 'Failed to delete listing.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleOfferStatusChange = async (
    offerId: string,
    status: 'under_review' | 'accepted' | 'countered' | 'rejected'
  ) => {
    try {
      setBusyKey(`offer-${offerId}`);
      const res = await fetch(`/api/offers/${offerId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Offer update failed.');
      showToast(data.message || `Offer marked as ${status}.`);
      await loadOverview();
    } catch (err: any) {
      setError(err.message || 'Failed to update offer.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleNdaStatusChange = async (
    ndaId: string,
    status: 'active' | 'revoked'
  ) => {
    try {
      setBusyKey(`nda-${ndaId}`);
      const res = await fetch(`/api/admin/ndas/${ndaId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'NDA update failed.');
      showToast(data.message || `NDA ${status}.`);
      await loadOverview();
    } catch (err: any) {
      setError(err.message || 'Failed to update NDA.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleAdvanceTransfer = async (transferId: string) => {
    try {
      setBusyKey(`transfer-${transferId}`);
      const res = await fetch(`/api/transfers/${transferId}/advance`, {
        method: 'PATCH',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Transfer advance failed.');
      showToast(data.message || 'Transfer stage advanced.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message || 'Failed to advance transfer.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleUserVerificationToggle = async (targetUser: AdminUserRecord) => {
    try {
      setBusyKey(`user-${targetUser._id}`);
      const res = await fetch(`/api/admin/users/${targetUser._id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isVerified: !targetUser.isVerified }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'User update failed.');
      showToast(
        `${targetUser.email} marked as ${!targetUser.isVerified ? 'verified' : 'unverified'}.`
      );
      await loadOverview();
    } catch (err: any) {
      setError(err.message || 'Failed to update user.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleInquiryStatus = async (inquiryId: string, status: 'in_review' | 'contacted') => {
    try {
      setBusyKey(`inq-${inquiryId}`);
      const res = await fetch(`/api/inquiries/${inquiryId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Inquiry update failed.');
      showToast(data.message || 'Inquiry updated.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message || 'Failed to update inquiry.');
    } finally {
      setBusyKey(null);
    }
  };

  const q = searchTerm.trim().toLowerCase();

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (listingStatusFilter !== 'all' && item.status !== listingStatusFilter) return false;
      if (!q) return true;
      return `${item.publicTitle} ${item.brandName} ${item.category} ${item.region} ${item.state} ${item.seller?.name || ''} ${item.seller?.email || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [listings, listingStatusFilter, q]);

  const filteredOffers = useMemo(() => {
    if (!q) return offers;
    return offers.filter((o) =>
      `${o.listingTitle} ${o.buyerName} ${o.buyerEmail} ${o.company || ''} ${o.status}`
        .toLowerCase()
        .includes(q)
    );
  }, [offers, q]);

  const filteredNdas = useMemo(() => {
    if (!q) return ndas;
    return ndas.filter((n) =>
      `${n.buyerName} ${n.buyerEmail} ${n.company || ''} ${n.listing?.publicTitle || ''} ${n.listing?.privateData?.brandName || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [ndas, q]);

  const filteredTransfers = useMemo(() => {
    if (!q) return transfers;
    return transfers.filter((t) =>
      `${t.candidateName} ${t.company} ${t.brand} ${t.storeUnit} ${t.region}`
        .toLowerCase()
        .includes(q)
    );
  }, [transfers, q]);

  const filteredUsers = useMemo(() => {
    if (!q) return users;
    return users.filter((u) =>
      `${u.name} ${u.email} ${u.role} ${u.company || ''}`.toLowerCase().includes(q)
    );
  }, [users, q]);

  return (
    <WorkspaceAuthGuard
      isLoading={isLoading}
      isAuthenticated={isAuthenticated}
      user={user}
      allowedRoles={['admin']}
      loginRedirect="/admin"
      portalName="Platform Admin Panel"
    >
      <div className="bg-stone-50 text-slate-900 pb-20">
        {/* Matching Shuffle Dark Photographic Header + 4-Col Integrated KPI Strip */}
        <section className="relative overflow-hidden bg-slate-950 text-white">
          <img
            src="/assets/images/hero-boardroom-default.jpg"
            alt="ResaleHub platform operations and transaction oversight"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="rh-hero-veil absolute inset-0" />

          <div className="relative mx-auto max-w-7xl px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-14">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div>
                <p className="inline-flex items-center gap-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                  <span>Admin Panel</span>
                  <span className="text-white">Full Platform Oversight</span>
                </p>

                <h1 className="font-heading mt-6 text-4xl sm:text-5xl font-semibold leading-[1.05] tracking-tight break-words">
                  <span>Platform </span>
                  <span className="text-amber-400">operations</span>
                </h1>

                <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
                  Monitor every active, under-contract, and sold franchise listing alongside purchase LOIs, executed digital NDAs, franchisor transfers, user accounts, and advisor leads.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/seller/create"
                  className="rh-press inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Publish Franchise</span>
                </Link>
                <button
                  type="button"
                  onClick={loadOverview}
                  disabled={loading}
                  className="rh-press inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/10 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 text-amber-300 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh Telemetry</span>
                </button>
              </div>
            </div>

            {/* Integrated 4-Column KPI Strip matching Homepage */}
            {kpis && (
              <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-3xl border border-white/15 bg-white/15 tabular-nums">
                <div className="bg-slate-950/85 backdrop-blur p-6 sm:p-7">
                  <p className="font-heading text-2xl sm:text-3xl font-semibold">
                    {kpis.activeCount} / {kpis.totalListings}
                  </p>
                  <p className="mt-2 font-mono text-xs uppercase tracking-widest text-amber-300">
                    Active franchises
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {formatCurrency(kpis.totalInventoryVolume)} asking volume
                  </p>
                </div>

                <div className="bg-slate-950/85 backdrop-blur p-6 sm:p-7">
                  <p className="font-heading text-2xl sm:text-3xl font-semibold text-emerald-300">
                    {kpis.soldCount} Sold
                  </p>
                  <p className="mt-2 font-mono text-xs uppercase tracking-widest text-amber-300">
                    {kpis.underContractCount} Under contract
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {formatCurrency(kpis.soldVolume)} closed · {formatCurrency(kpis.underContractVolume)} escrow
                  </p>
                </div>

                <div className="bg-slate-950/85 backdrop-blur p-6 sm:p-7">
                  <p className="font-heading text-2xl sm:text-3xl font-semibold">
                    {kpis.totalOffers} / {kpis.activeNdas}
                  </p>
                  <p className="mt-2 font-mono text-xs uppercase tracking-widest text-amber-300">
                    LOIs &amp; Active NDAs
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {kpis.acceptedOffers} accepted LOIs executed
                  </p>
                </div>

                <div className="bg-slate-950/85 backdrop-blur p-6 sm:p-7">
                  <p className="font-heading text-2xl sm:text-3xl font-semibold">
                    {kpis.totalUsers} Users
                  </p>
                  <p className="mt-2 font-mono text-xs uppercase tracking-widest text-amber-300">
                    Accounts &amp; queues
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {kpis.pendingTransfers} transfers · {kpis.openInquiries} leads
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {toast && (
          <div className="sticky top-20 z-40 max-w-xl mx-4 sm:mx-auto mt-4 p-3.5 rounded-2xl bg-slate-950 text-white border border-amber-400/40 text-xs font-medium shadow-xl flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{toast}</span>
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss message"
              className="text-slate-400 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700">
                Live Ledger
              </p>
              <h2 className="font-heading mt-3 text-2xl sm:text-3xl font-semibold tracking-tight">
                <span>Franchises, deals, and </span>
                <span className="text-amber-600">user records</span>
              </h2>
            </div>
            <p className="text-sm text-slate-600">
              Filter by inventory status, update closed deals, or inspect audit logs below.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-rose-500 hover:text-rose-800"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Navigation Tabs & Search matching Homepage Filter Bar */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Admin sections">
              {[
                { id: 'listings', label: 'Franchises & Sold', count: listings.length, icon: Building2 },
                { id: 'offers', label: 'LOIs & Offers', count: offers.length, icon: Briefcase },
                { id: 'ndas', label: 'NDA Audit', count: ndas.length, icon: FileSignature },
                { id: 'transfers', label: 'Transfers', count: transfers.length, icon: GitBranch },
                { id: 'users', label: 'Users & Leads', count: users.length + inquiries.length, icon: Users },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id as AdminTab)}
                    className={`rh-press inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-stone-50 text-slate-700 hover:bg-stone-100'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-slate-950' : 'text-amber-700'}`} />
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-mono ${
                        active ? 'bg-slate-950/15 text-slate-950' : 'bg-white text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <label
              htmlFor="admin-search"
              className="flex items-center gap-2.5 rounded-2xl bg-stone-50 px-3.5 py-2.5 xl:w-64 shrink-0"
            >
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="admin-search"
                name="adminSearch"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search brand, buyer, email..."
                aria-label="Filter admin records"
                className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 outline-none"
              />
            </label>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-3xl border border-slate-200 bg-white animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {/* TAB 1: FRANCHISES & SOLD TRACKER */}
              {activeTab === 'listings' && (
                <section aria-label="Franchise Inventory and Sold Tracker" className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'all', label: `All (${listings.length})` },
                        {
                          id: 'pending_review',
                          label: `Pending Review (${listings.filter((l) => l.status === 'pending_review').length})`,
                        },
                        { id: 'active', label: `Active (${kpis?.activeCount ?? 0})` },
                        { id: 'under_contract', label: `Under Contract (${kpis?.underContractCount ?? 0})` },
                        { id: 'sold', label: `Sold (${kpis?.soldCount ?? 0})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setListingStatusFilter(f.id)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                          listingStatusFilter === f.id
                            ? 'bg-amber-500 border-amber-500 text-slate-950'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {filteredListings.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                      No franchise units match the current filter.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredListings.map((item) => {
                        const isBusy = busyKey === `listing-${item._id}` || busyKey === `delete-${item._id}`;
                        return (
                          <article
                            key={item._id}
                            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
                          >
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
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
                                <h2 className="font-heading text-xl font-semibold text-slate-900">
                                  {item.publicTitle}
                                </h2>
                                <p className="text-xs text-slate-600">
                                  {item.exactAddress ? `${item.exactAddress} · ` : ''}
                                  {item.region}, {item.state} · Seller:{' '}
                                  <strong className="text-slate-900">{item.seller?.name || 'Platform Inventory'}</strong>
                                  {item.seller?.email ? ` (${item.seller.email})` : ''}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                {(['pending_review', 'active', 'under_contract', 'sold'] as const).map((statusOpt) => (
                                  <button
                                    key={statusOpt}
                                    type="button"
                                    disabled={isBusy || item.status === statusOpt}
                                    onClick={() => handleListingStatusChange(item._id, statusOpt)}
                                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                      item.status === statusOpt
                                        ? 'bg-slate-950 border-slate-950 text-amber-300 cursor-default'
                                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-900'
                                    } disabled:opacity-60`}
                                  >
                                    {statusOpt === 'pending_review'
                                      ? 'Pending Review'
                                      : statusOpt === 'active'
                                      ? 'Mark Active'
                                      : statusOpt === 'under_contract'
                                      ? 'Under Contract'
                                      : 'Mark Sold'}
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
                                      onClick={() => handleDeleteListing(item._id)}
                                      className="text-xs font-bold text-rose-700 hover:text-rose-900"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="text-xs font-medium text-slate-600 hover:text-slate-900"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(item._id)}
                                    aria-label={`Delete ${item.publicTitle}`}
                                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Delete</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-2xl border border-slate-200 bg-stone-50 p-4 text-xs tabular-nums">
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
              )}

              {/* TAB 2: OFFERS & LOIs */}
              {activeTab === 'offers' && (
                <section aria-label="Purchase Offers Ledger" className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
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
                        {filteredOffers.map((off) => (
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
                                onClick={() => handleOfferStatusChange(off._id, 'accepted')}
                                className="rounded-full bg-emerald-700 px-3 py-1 text-white font-semibold hover:bg-emerald-800 disabled:opacity-40"
                              >
                                Accept LOI
                              </button>
                              <button
                                type="button"
                                disabled={busyKey === `offer-${off._id}` || off.status === 'under_review'}
                                onClick={() => handleOfferStatusChange(off._id, 'under_review')}
                                className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-700 hover:border-slate-900 disabled:opacity-40"
                              >
                                Review
                              </button>
                              <button
                                type="button"
                                disabled={busyKey === `offer-${off._id}` || off.status === 'rejected'}
                                onClick={() => handleOfferStatusChange(off._id, 'rejected')}
                                className="rounded-full border border-rose-200 px-2.5 py-1 text-rose-700 hover:bg-rose-50 disabled:opacity-40"
                              >
                                Reject
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredOffers.length === 0 && (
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
              )}

              {/* TAB 3: NDA AUDIT LOG */}
              {activeTab === 'ndas' && (
                <section aria-label="NDA Audit Log" className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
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
                        {filteredNdas.map((nda) => (
                          <tr key={nda._id} className="hover:bg-stone-50">
                            <td className="py-4 px-5">
                              <p className="font-semibold text-slate-900">{nda.buyerName}</p>
                              <p className="text-slate-500">{nda.buyerEmail}</p>
                            </td>
                            <td className="py-4 px-5">
                              <p className="font-semibold text-slate-900">
                                {nda.listing?.privateData?.brandName || nda.listing?.publicTitle || 'Listing'}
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
                                  handleNdaStatusChange(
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
                        {filteredNdas.length === 0 && (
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
              )}

              {/* TAB 4: TRANSFER PIPELINE */}
              {activeTab === 'transfers' && (
                <section aria-label="Franchisor Transfer Pipeline" className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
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
                        {filteredTransfers.map((tr) => (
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
                                onClick={() => handleAdvanceTransfer(tr._id)}
                                className="rounded-full bg-slate-950 px-3.5 py-1.5 text-white font-semibold hover:bg-slate-800 disabled:opacity-40"
                              >
                                {tr.stage >= 4 ? 'Approved' : 'Advance Stage'}
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredTransfers.length === 0 && (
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
              )}

              {/* TAB 5: USERS & INQUIRIES */}
              {activeTab === 'users' && (
                <section aria-label="Registered Users and Leads" className="space-y-8">
                  <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                      <h2 className="font-heading text-lg font-semibold text-slate-900">
                        Registered Platform Accounts ({filteredUsers.length})
                      </h2>
                      <span className="font-mono text-xs text-slate-500">
                        Admin signup blocked publicly
                      </span>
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
                          {filteredUsers.map((u) => (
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
                                  onClick={() => handleUserVerificationToggle(u)}
                                  className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-slate-700 hover:border-slate-900 disabled:opacity-50"
                                >
                                  {u.isVerified ? 'Revoke Verify' : 'Mark Verified'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-slate-200">
                      <h2 className="font-heading text-lg font-semibold text-slate-900">
                        Franchisor Demos &amp; Advisor Leads ({inquiries.length})
                      </h2>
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
                                  onClick={() => handleInquiryStatus(inq._id, 'in_review')}
                                  className="rounded-full border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:border-slate-900 disabled:opacity-40"
                                >
                                  In Review
                                </button>
                                <button
                                  type="button"
                                  disabled={busyKey === `inq-${inq._id}` || inq.status === 'contacted'}
                                  onClick={() => handleInquiryStatus(inq._id, 'contacted')}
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
                                No inbound franchisor or advisor leads yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </WorkspaceAuthGuard>
  );
}
