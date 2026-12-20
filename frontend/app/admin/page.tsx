'use client';

import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { WorkspaceAuthGuard } from '@/components/workspace/WorkspaceHeader';
import {
  AdminReportsPanel,
  type AdminAnalyticsReport,
  type ReportsSummaryBadges,
} from '@/components/admin/AdminReportsPanel';
import {
  ADMIN_SIDEBAR_ITEMS,
  AdminSidebar,
  type AdminGrowthSection,
  type AdminSectionId,
} from '@/components/admin/AdminSidebar';
import {
  AdminListingsPanel,
  AdminNdasPanel,
  AdminOffersPanel,
  AdminTransfersPanel,
  AdminUsersLeadsPanel,
  formatCurrency,
  type AdminInquiryRecord,
  type AdminKpis,
  type AdminListingRecord,
  type AdminNdaRecord,
  type AdminOfferRecord,
  type AdminTransferRecord,
  type AdminUserRecord,
  type ListingStatusFilter,
} from '@/components/admin/AdminOpsPanels';
import { CheckCircle2, PlusCircle, RefreshCw, Search, ShieldCheck, X } from 'lucide-react';

const GROWTH_SECTION_IDS = new Set<AdminGrowthSection>([
  'ga4',
  'gsc',
  'traffic',
  'registrations',
  'conversions',
  'monitoring',
  'daily_reports',
  'feedback',
]);

function isGrowthSection(tab: AdminSectionId): tab is AdminGrowthSection {
  return GROWTH_SECTION_IDS.has(tab as AdminGrowthSection);
}

/**
 * ResaleHub Admin Console with collapsible multi-tool sidebar, deferred client search,
 * modular brokerage operation views, and cached growth/SEO/monitoring telemetry.
 */
export default function AdminDashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [listings, setListings] = useState<AdminListingRecord[]>([]);
  const [offers, setOffers] = useState<AdminOfferRecord[]>([]);
  const [ndas, setNdas] = useState<AdminNdaRecord[]>([]);
  const [transfers, setTransfers] = useState<AdminTransferRecord[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);

  const [cachedReport, setCachedReport] = useState<AdminAnalyticsReport | null>(null);
  const [reportBadges, setReportBadges] = useState<Partial<ReportsSummaryBadges>>({});
  const [refreshVersion, setRefreshVersion] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminSectionId>('listings');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [listingStatusFilter, setListingStatusFilter] = useState<ListingStatusFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);

  const handleReportError = useCallback((msg: string) => setError(msg), []);
  const handleSummaryLoaded = useCallback((summary: ReportsSummaryBadges) => {
    setReportBadges(summary);
  }, []);

  const loadOverview = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const [overviewRes, reportsRes] = await Promise.all([
        fetch('/api/admin/overview', {
          credentials: 'include',
          cache: 'no-store',
        }),
        fetch('/api/admin/reports?days=30', {
          credentials: 'include',
          cache: 'no-store',
        }).catch(() => null),
      ]);
      const data = await overviewRes.json();
      if (!overviewRes.ok || !data.success) {
        throw new Error(data.message || 'Failed to load admin telemetry.');
      }

      setKpis(data.kpis);
      setListings(data.listings || []);
      setOffers(data.offers || []);
      setNdas(data.ndas || []);
      setTransfers(data.transfers || []);
      setUsers(data.users || []);
      setInquiries(data.inquiries || []);

      if (reportsRes && reportsRes.ok) {
        const repJson = await reportsRes.json().catch(() => null);
        if (repJson?.success && repJson.report) {
          const rep: AdminAnalyticsReport = repJson.report;
          setCachedReport(rep);
          setReportBadges({
            unresolvedErrors: rep.systemHealth?.unresolvedErrorsCount ?? 0,
            newFeedback: rep.feedbackSummary?.newCount ?? 0,
            dailyReports: rep.dailyReports?.length ?? 0,
          });
        }
      }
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

  const handleManualRefresh = useCallback(async () => {
    await loadOverview();
    setRefreshVersion((prev) => prev + 1);
  }, [loadOverview]);

  const handleListingStatusChange = useCallback(
    async (listingId: string, nextStatus: AdminListingRecord['status']) => {
      try {
        setBusyKey(`listing-${listingId}`);
        const res = await fetch(`/api/admin/listings/${listingId}/status`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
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
    },
    [loadOverview, showToast]
  );

  const handleDeleteListing = useCallback(
    async (listingId: string) => {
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
    },
    [loadOverview, showToast]
  );

  const handleOfferStatusChange = useCallback(
    async (
      offerId: string,
      status: 'under_review' | 'accepted' | 'countered' | 'rejected'
    ) => {
      try {
        setBusyKey(`offer-${offerId}`);
        const res = await fetch(`/api/offers/${offerId}/status`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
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
    },
    [loadOverview, showToast]
  );

  const handleNdaStatusChange = useCallback(
    async (ndaId: string, status: 'active' | 'revoked') => {
      try {
        setBusyKey(`nda-${ndaId}`);
        const res = await fetch(`/api/admin/ndas/${ndaId}/status`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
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
    },
    [loadOverview, showToast]
  );

  const handleAdvanceTransfer = useCallback(
    async (transferId: string) => {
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
    },
    [loadOverview, showToast]
  );

  const handleUserVerificationToggle = useCallback(
    async (targetUser: AdminUserRecord) => {
      try {
        setBusyKey(`user-${targetUser._id}`);
        const res = await fetch(`/api/admin/users/${targetUser._id}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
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
    },
    [loadOverview, showToast]
  );

  const handleInquiryStatus = useCallback(
    async (inquiryId: string, status: 'in_review' | 'contacted') => {
      try {
        setBusyKey(`inq-${inquiryId}`);
        const res = await fetch(`/api/inquiries/${inquiryId}/status`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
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
    },
    [loadOverview, showToast]
  );

  const q = deferredSearch.trim().toLowerCase();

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

  const filteredInquiries = useMemo(() => {
    if (!q) return inquiries;
    return inquiries.filter((inq) =>
      `${inq.name} ${inq.email} ${inq.organization || ''} ${inq.category || ''} ${inq.status}`
        .toLowerCase()
        .includes(q)
    );
  }, [inquiries, q]);

  const sidebarCounts = useMemo(
    () => ({
      listings: listings.length,
      offers: offers.length,
      ndas: ndas.length,
      transfers: transfers.length,
      users: users.length + inquiries.length,
      unresolvedErrors: reportBadges.unresolvedErrors,
      newFeedback: reportBadges.newFeedback,
      dailyReports: reportBadges.dailyReports,
    }),
    [
      listings.length,
      offers.length,
      ndas.length,
      transfers.length,
      users.length,
      inquiries.length,
      reportBadges,
    ]
  );

  const activeSectionMeta = useMemo(
    () => ADMIN_SIDEBAR_ITEMS.find((item) => item.id === activeTab) || ADMIN_SIDEBAR_ITEMS[0],
    [activeTab]
  );

  const handleToggleCollapse = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const activeGrowthSection = isGrowthSection(activeTab) ? activeTab : null;

  return (
    <WorkspaceAuthGuard
      isLoading={isLoading}
      isAuthenticated={isAuthenticated}
      user={user}
      allowedRoles={['admin']}
      loginRedirect="/admin"
      portalName="Platform Admin Panel"
    >
      <div className="min-h-screen bg-stone-50 text-slate-900 pb-16">
        {toast && (
          <div className="sticky top-20 z-40 max-w-xl mx-4 sm:mx-auto pt-3">
            <div className="p-3.5 rounded-2xl bg-slate-950 text-white border border-amber-400/40 text-xs font-medium shadow-xl flex items-center justify-between gap-3">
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
          </div>
        )}

        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 space-y-5">
          {/* Compact Top Command Bar & Live Telemetry Strip */}
          <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Oversight</span>
                </span>
                <h1 className="font-heading text-lg font-bold tracking-tight text-slate-950">
                  Platform Operations
                </h1>
              </div>

              {kpis && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium text-slate-700">
                    <strong className="text-slate-950">
                      {kpis.activeCount}/{kpis.totalListings}
                    </strong>{' '}
                    Active · {formatCurrency(kpis.totalInventoryVolume)}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                    <strong>{kpis.soldCount}</strong> Sold · {kpis.underContractCount} Escrow
                  </span>
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium text-slate-700">
                    <strong className="text-slate-950">{kpis.totalOffers}</strong> LOIs ·{' '}
                    <strong className="text-slate-950">{kpis.activeNdas}</strong> NDAs
                  </span>
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium text-slate-700">
                    <strong className="text-slate-950">{kpis.totalUsers}</strong> Users ·{' '}
                    {kpis.pendingTransfers} Transfers
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/seller/create"
                className="rh-press inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Publish Franchise</span>
              </Link>
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={loading}
                className="rh-press inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-slate-900 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </header>

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="font-semibold underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Two-Column Collapsible Sidebar + Active Module */}
          <div className="flex flex-col lg:flex-row items-start gap-6">
            <AdminSidebar
              activeSection={activeTab}
              onSelect={setActiveTab}
              collapsed={sidebarCollapsed}
              onToggleCollapse={handleToggleCollapse}
              counts={sidebarCounts}
            />

            <div className="flex-1 min-w-0 w-full space-y-5">
              {/* Active Section Header & Filter Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700">
                    <activeSectionMeta.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-heading text-base font-bold text-slate-950 truncate">
                      {activeSectionMeta.label}
                    </h2>
                    <p className="text-xs text-slate-500 truncate">
                      {activeSectionMeta.description}
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="admin-search"
                  className="flex items-center gap-2 rounded-2xl bg-stone-50 px-3.5 py-2 sm:w-72 shrink-0 border border-slate-200/70 focus-within:border-amber-500 transition-colors"
                >
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    id="admin-search"
                    name="adminSearch"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter brand, buyer, error..."
                    aria-label="Filter admin records"
                    className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 outline-none"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      aria-label="Clear filter"
                      className="text-slate-400 hover:text-slate-700 shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </label>
              </div>

              {loading && listings.length === 0 ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-28 rounded-3xl border border-slate-200 bg-white animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <>
                  {activeTab === 'listings' && (
                    <AdminListingsPanel
                      listings={filteredListings}
                      allListingsCount={listings.length}
                      kpis={kpis}
                      statusFilter={listingStatusFilter}
                      onStatusFilterChange={setListingStatusFilter}
                      busyKey={busyKey}
                      confirmDeleteId={confirmDeleteId}
                      onConfirmDeleteChange={setConfirmDeleteId}
                      onListingStatusChange={handleListingStatusChange}
                      onDeleteListing={handleDeleteListing}
                    />
                  )}

                  {activeTab === 'offers' && (
                    <AdminOffersPanel
                      offers={filteredOffers}
                      busyKey={busyKey}
                      onOfferStatusChange={handleOfferStatusChange}
                    />
                  )}

                  {activeTab === 'ndas' && (
                    <AdminNdasPanel
                      ndas={filteredNdas}
                      busyKey={busyKey}
                      onNdaStatusChange={handleNdaStatusChange}
                    />
                  )}

                  {activeTab === 'transfers' && (
                    <AdminTransfersPanel
                      transfers={filteredTransfers}
                      busyKey={busyKey}
                      onAdvanceTransfer={handleAdvanceTransfer}
                    />
                  )}

                  {activeTab === 'users' && (
                    <AdminUsersLeadsPanel
                      users={filteredUsers}
                      inquiries={filteredInquiries}
                      busyKey={busyKey}
                      onUserVerificationToggle={handleUserVerificationToggle}
                      onInquiryStatus={handleInquiryStatus}
                    />
                  )}

                  <AdminReportsPanel
                    activeSection={activeGrowthSection}
                    searchTerm={deferredSearch}
                    initialReport={cachedReport}
                    refreshVersion={refreshVersion}
                    onToast={showToast}
                    onError={handleReportError}
                    onSummaryLoaded={handleSummaryLoaded}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </WorkspaceAuthGuard>
  );
}
