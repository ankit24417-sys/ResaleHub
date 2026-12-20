import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import {
  RefreshCw,
  Search,
  Building2,
  CheckCircle2,
  Trash2,
  ExternalLink,
  PlusCircle,
  X,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, formatCurrency } from '@/lib/api';
import { COLORS, RADII } from '@/theme/theme';
import { SitePage } from '@/components/SitePage';
import { WorkspaceHeaderMobile, WorkspaceAuthGuardMobile } from '@/components/WorkspaceHeaderMobile';
import { StatusPill, PillTone } from '@/components/StatusPill';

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
  status: 'active' | 'under_contract' | 'sold';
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
  type: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  category?: string;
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

interface OverviewPayload {
  success: boolean;
  kpis: AdminKpis;
  listings: AdminListingRecord[];
  offers: AdminOfferRecord[];
  ndas: AdminNdaRecord[];
  transfers: AdminTransferRecord[];
  users: AdminUserRecord[];
  inquiries: AdminInquiryRecord[];
}

type AdminTab = 'listings' | 'offers' | 'ndas' | 'transfers' | 'users' | 'reports';
type ListingStatusFilter = 'all' | 'active' | 'under_contract' | 'sold';

interface MobileAdminReport {
  funnel: {
    totalUsers: number;
    buyersCount: number;
    sellersCount: number;
    totalNdaCount: number;
    totalOffersCount: number;
    conversionRates: {
      emailVerificationPct: number;
      adminApprovalPct: number;
      buyerToNdaPct: number;
      ndaToOfferPct: number;
    };
  };
  traffic: { periodPageViews: number; totalPageViews: number };
  systemHealth: { dbConnected: boolean; unresolvedErrorsCount: number; errors24hCount: number };
  feedbackSummary: { totalCount: number; newCount: number; avgRating: number };
}

function formatShortDate(val?: string | null): string {
  if (!val) return '—';
  return new Date(val).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function AdminDashboardScreen() {
  const { user, token, isAuthenticated, isLoading } = useAuth();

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
  const [reportSummary, setReportSummary] = useState<MobileAdminReport | null>(null);
  const [listingStatusFilter, setListingStatusFilter] = useState<ListingStatusFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const loadOverview = useCallback(async () => {
    if (!token || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const [data, repData] = await Promise.all([
        apiFetch<OverviewPayload>('/admin/overview'),
        apiFetch<{ success: boolean; report: MobileAdminReport }>('/admin/reports?days=30').catch(
          () => null
        ),
      ]);
      setKpis(data.kpis);
      setListings(data.listings || []);
      setOffers(data.offers || []);
      setNdas(data.ndas || []);
      setTransfers(data.transfers || []);
      setUsers(data.users || []);
      setInquiries(data.inquiries || []);
      if (repData?.success) {
        setReportSummary(repData.report);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin telemetry.');
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    if (!isLoading) {
      loadOverview();
    }
  }, [isLoading, loadOverview]);

  const handleListingStatusChange = async (
    listingId: string,
    nextStatus: 'active' | 'under_contract' | 'sold'
  ) => {
    try {
      setBusyKey(`listing-${listingId}`);
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/admin/listings/${listingId}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      showToast(res.message || `Listing updated to ${nextStatus}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update listing status.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    try {
      setBusyKey(`delete-${listingId}`);
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/admin/listings/${listingId}`,
        { method: 'DELETE' }
      );
      setConfirmDeleteId(null);
      showToast(res.message || 'Listing removed.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete listing.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleOfferStatusChange = async (
    offerId: string,
    status: 'under_review' | 'accepted' | 'rejected'
  ) => {
    try {
      setBusyKey(`offer-${offerId}`);
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/offers/${offerId}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }
      );
      showToast(res.message || `Offer marked as ${status}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update offer.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleNdaStatusChange = async (ndaId: string, status: 'active' | 'revoked') => {
    try {
      setBusyKey(`nda-${ndaId}`);
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/admin/ndas/${ndaId}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }
      );
      showToast(res.message || `NDA ${status}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update NDA.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleAdvanceTransfer = async (transferId: string) => {
    try {
      setBusyKey(`transfer-${transferId}`);
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/transfers/${transferId}/advance`,
        { method: 'PATCH' }
      );
      showToast(res.message || 'Transfer stage advanced.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to advance transfer.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleUserVerificationToggle = async (targetUser: AdminUserRecord) => {
    try {
      setBusyKey(`user-${targetUser._id}`);
      await apiFetch(`/admin/users/${targetUser._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isVerified: !targetUser.isVerified }),
      });
      showToast(
        `${targetUser.email} marked as ${!targetUser.isVerified ? 'verified' : 'unverified'}.`
      );
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleInquiryStatus = async (inquiryId: string, status: 'in_review' | 'contacted') => {
    try {
      setBusyKey(`inq-${inquiryId}`);
      await apiFetch(`/inquiries/${inquiryId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Inquiry updated to ${status.replace('_', ' ')}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update inquiry.');
    } finally {
      setBusyKey(null);
    }
  };

  const filteredListings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return listings.filter((item) => {
      if (listingStatusFilter !== 'all' && item.status !== listingStatusFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${item.publicTitle} ${item.brandName} ${item.category} ${item.region} ${item.city} ${item.state} ${item._id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, listingStatusFilter, searchTerm]);

  const toneForListing = (s: AdminListingRecord['status']): PillTone =>
    s === 'active' ? 'emerald' : s === 'sold' ? 'navy' : 'seal';

  const toneForOffer = (s: AdminOfferRecord['status']): PillTone =>
    s === 'accepted'
      ? 'emerald'
      : s === 'rejected'
      ? 'danger'
      : s === 'submitted'
      ? 'sapphire'
      : 'seal';

  return (
    <SitePage onRefresh={loadOverview} refreshing={loading}>
      <WorkspaceHeaderMobile
        breadcrumbs={[
          { label: 'Platform', href: '/' },
          { label: 'Admin Control Center' },
        ]}
        title="Platform Admin"
        highlightWord="Control Center"
        subtitle="Audit every listed franchise, monitor active vs under-contract vs sold volume, verify buyers, and track transfers platform-wide."
        actions={
          <>
            <TouchableOpacity onPress={loadOverview} style={styles.refreshBtn}>
              <RefreshCw size={14} color="#FFFFFF" />
              <Text style={styles.refreshBtnText}>Refresh</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/seller/create' as never)}
              style={styles.addBtn}
            >
              <PlusCircle size={14} color={COLORS.vault} />
              <Text style={styles.addBtnText}>Add Listing</Text>
            </TouchableOpacity>
          </>
        }
      />

      <WorkspaceAuthGuardMobile
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['admin']}
        loginRedirect="/admin"
        portalName="Platform Admin Control Center"
      >
        <View style={styles.bodyPad}>
          {toast ? (
            <View style={styles.toastBar}>
              <CheckCircle2 size={16} color={COLORS.emeraldBright} />
              <Text style={styles.toastText}>{toast}</Text>
              <TouchableOpacity onPress={() => setToast(null)}>
                <X size={15} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          ) : null}

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={() => setError(null)}>
                <X size={15} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          ) : null}

          {/* 4-Card Admin KPI Telemetry Grid */}
          {kpis ? (
            <View style={styles.kpiGrid}>
              <View style={[styles.kpiCell, styles.kpiBorderRight, styles.kpiBorderBottom]}>
                <Text style={styles.kpiCap}>Franchise Listings</Text>
                <Text style={styles.kpiVal}>{kpis.totalListings}</Text>
                <Text style={styles.kpiSub}>
                  {kpis.activeCount} active · {kpis.underContractCount} pending · {kpis.soldCount} sold
                </Text>
              </View>
              <View style={[styles.kpiCell, styles.kpiBorderBottom]}>
                <Text style={styles.kpiCap}>Sold Volume</Text>
                <Text style={[styles.kpiVal, { color: COLORS.goldInk }]}>
                  {formatCurrency(kpis.soldVolume)}
                </Text>
                <Text style={styles.kpiSub}>
                  {kpis.soldCount} sold · {kpis.underContractCount} in contract
                </Text>
              </View>
              <View style={[styles.kpiCell, styles.kpiBorderRight]}>
                <Text style={styles.kpiCap}>Active Inventory</Text>
                <Text style={styles.kpiVal}>{formatCurrency(kpis.totalInventoryVolume)}</Text>
                <Text style={styles.kpiSub}>Active &amp; pending resale EV</Text>
              </View>
              <View style={styles.kpiCell}>
                <Text style={styles.kpiCap}>NDAs &amp; LOIs</Text>
                <Text style={[styles.kpiVal, { color: '#6EE7B7' }]}>{kpis.activeNdas}</Text>
                <Text style={styles.kpiSub}>
                  {kpis.totalOffers} LOIs · {kpis.totalUsers} users · {kpis.openInquiries} leads
                </Text>
              </View>
            </View>
          ) : null}

          {/* Admin Module Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabScroll}
          >
            {[
              { id: 'listings' as const, label: `Franchises & Sold (${listings.length})` },
              { id: 'offers' as const, label: `LOIs & Offers (${offers.length})` },
              { id: 'ndas' as const, label: `NDA Audit (${ndas.length})` },
              { id: 'transfers' as const, label: `Transfers (${transfers.length})` },
              { id: 'users' as const, label: `Users & Leads (${users.length + inquiries.length})` },
              { id: 'reports' as const, label: 'Reports & Feedback' },
            ].map((t) => {
              const active = activeTab === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => setActiveTab(t.id)}
                  style={[styles.tabPill, active && styles.tabPillActive]}
                >
                  <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={COLORS.gold} />
            </View>
          ) : null}

          {/* TAB 1: FRANCHISES & SOLD */}
          {!loading && activeTab === 'listings' ? (
            <View style={styles.stack12}>
              <View style={styles.searchCard}>
                <View style={styles.searchWrap}>
                  <Search size={15} color={COLORS.inkMuted} />
                  <TextInput
                    value={searchTerm}
                    onChangeText={setSearchTerm}
                    placeholder="Search brand, city, state, title, or ID..."
                    placeholderTextColor={COLORS.inkMuted}
                    style={styles.searchInput}
                  />
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterChipsRow}
                >
                  {[
                    { id: 'all' as const, label: `All (${listings.length})` },
                    { id: 'active' as const, label: `Active (${kpis?.activeCount || 0})` },
                    {
                      id: 'under_contract' as const,
                      label: `Under Contract (${kpis?.underContractCount || 0})`,
                    },
                    { id: 'sold' as const, label: `Sold (${kpis?.soldCount || 0})` },
                  ].map((f) => {
                    const active = listingStatusFilter === f.id;
                    return (
                      <TouchableOpacity
                        key={f.id}
                        onPress={() => setListingStatusFilter(f.id)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>
                          {f.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {filteredListings.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Building2 size={24} color={COLORS.inkMuted} />
                  <Text style={styles.emptyText}>No franchises match current filters.</Text>
                </View>
              ) : (
                filteredListings.map((item) => (
                  <View key={item._id} style={styles.card}>
                    <View style={styles.cardTopMeta}>
                      <View style={styles.badgePair}>
                        <Text style={styles.idTag}>#{item._id.slice(-4).toUpperCase()}</Text>
                        <StatusPill label={item.category} tone="seal" />
                      </View>
                      <StatusPill
                        label={item.status.replace('_', ' ')}
                        tone={toneForListing(item.status)}
                      />
                    </View>

                    <Text style={styles.cardTitle}>{item.publicTitle}</Text>
                    <Text style={styles.brandSub}>
                      {item.brandName} · {item.city ? `${item.city}, ` : ''}
                      {item.state} ({item.region})
                    </Text>
                    {item.exactAddress ? (
                      <Text style={styles.addrText}>Address: {item.exactAddress}</Text>
                    ) : null}

                    <View style={styles.metricsRow}>
                      <View style={styles.metricCell}>
                        <Text style={styles.metricCap}>Asking Price</Text>
                        <Text style={styles.metricVal}>{formatCurrency(item.askingPrice)}</Text>
                      </View>
                      <View style={styles.metricCell}>
                        <Text style={styles.metricCap}>Cash Flow</Text>
                        <Text style={[styles.metricVal, { color: COLORS.emerald }]}>
                          {formatCurrency(item.cashFlow)}
                        </Text>
                      </View>
                      <View style={styles.metricCell}>
                        <Text style={styles.metricCap}>NDAs / LOIs</Text>
                        <Text style={styles.metricVal}>
                          {item.ndaCount} / {item.offerCount}
                        </Text>
                      </View>
                    </View>

                    {item.seller ? (
                      <Text style={styles.metaFoot}>
                        Seller: {item.seller.name} ({item.seller.email})
                      </Text>
                    ) : null}

                    {item.winningOffer ? (
                      <View style={styles.winningBox}>
                        <Text style={styles.winningCap}>Winning Buyer / Closed Offer</Text>
                        <Text style={styles.winningBuyer}>
                          {item.winningOffer.buyerName} · {formatCurrency(item.winningOffer.offerAmount)}
                        </Text>
                        <Text style={styles.winningMeta}>
                          {item.winningOffer.buyerEmail} · {item.winningOffer.financingType}
                        </Text>
                      </View>
                    ) : null}

                    <Text style={styles.actionGroupLabel}>Change Listing Status</Text>
                    <View style={styles.statusBtnRow}>
                      {(['active', 'under_contract', 'sold'] as const).map((st) => {
                        const isCurr = item.status === st;
                        const label =
                          st === 'active' ? 'Active' : st === 'under_contract' ? 'Contract' : 'Sold';
                        return (
                          <TouchableOpacity
                            key={st}
                            disabled={isCurr || busyKey === `listing-${item._id}`}
                            onPress={() => handleListingStatusChange(item._id, st)}
                            style={[styles.statusActionBtn, isCurr && styles.statusActionBtnCurr]}
                          >
                            <Text
                              style={[
                                styles.statusActionText,
                                isCurr && styles.statusActionTextCurr,
                              ]}
                            >
                              {label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <View style={styles.cardBottomRow}>
                      <TouchableOpacity
                        onPress={() => router.push(`/listings/${item._id}` as never)}
                        style={styles.dealRoomBtn}
                      >
                        <ExternalLink size={14} color={COLORS.ink} />
                        <Text style={styles.dealRoomText}>Deal Room</Text>
                      </TouchableOpacity>

                      {confirmDeleteId === item._id ? (
                        <View style={styles.confirmDelRow}>
                          <TouchableOpacity
                            disabled={busyKey === `delete-${item._id}`}
                            onPress={() => handleDeleteListing(item._id)}
                            style={styles.confirmDelBtn}
                          >
                            <Text style={styles.confirmDelText}>Confirm Delete</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => setConfirmDeleteId(null)}
                            style={styles.cancelDelBtn}
                          >
                            <Text style={styles.cancelDelText}>Cancel</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <TouchableOpacity
                          onPress={() => setConfirmDeleteId(item._id)}
                          style={styles.delIconBtn}
                        >
                          <Trash2 size={14} color={COLORS.danger} />
                          <Text style={styles.delText}>Delete</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {/* TAB 2: LOIS & OFFERS */}
          {!loading && activeTab === 'offers' ? (
            <View style={styles.stack12}>
              {offers.map((off) => (
                <View key={off._id} style={styles.card}>
                  <View style={styles.cardTopMeta}>
                    <StatusPill label={off.status.replace('_', ' ')} tone={toneForOffer(off.status)} />
                    <Text style={styles.dateMeta}>{formatShortDate(off.createdAt)}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{off.listingTitle}</Text>
                  <Text style={styles.brandSub}>
                    Buyer: {off.buyerName} ({off.buyerEmail})
                  </Text>
                  <View style={styles.metricsRow}>
                    <View style={styles.metricCell}>
                      <Text style={styles.metricCap}>Offer Amount</Text>
                      <Text style={[styles.metricVal, { color: COLORS.emerald }]}>
                        {formatCurrency(off.offerAmount)}
                      </Text>
                    </View>
                    <View style={styles.metricCell}>
                      <Text style={styles.metricCap}>Cash Down</Text>
                      <Text style={styles.metricVal}>{formatCurrency(off.cashDownPayment)}</Text>
                    </View>
                    <View style={styles.metricCell}>
                      <Text style={styles.metricCap}>Close</Text>
                      <Text style={styles.metricVal}>{off.closingTimelineDays}d</Text>
                    </View>
                  </View>
                  <Text style={styles.metaFoot}>Financing: {off.financingType}</Text>

                  <View style={styles.statusBtnRow}>
                    <TouchableOpacity
                      disabled={busyKey === `offer-${off._id}`}
                      onPress={() => handleOfferStatusChange(off._id, 'under_review')}
                      style={styles.statusActionBtn}
                    >
                      <Text style={styles.statusActionText}>Review</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={busyKey === `offer-${off._id}`}
                      onPress={() => handleOfferStatusChange(off._id, 'accepted')}
                      style={[styles.statusActionBtn, { backgroundColor: COLORS.emeraldSoft, borderColor: '#6EE7B7' }]}
                    >
                      <Text style={[styles.statusActionText, { color: COLORS.emeraldDark }]}>Accept</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={busyKey === `offer-${off._id}`}
                      onPress={() => handleOfferStatusChange(off._id, 'rejected')}
                      style={[styles.statusActionBtn, { backgroundColor: COLORS.dangerSoft, borderColor: '#FCA5A5' }]}
                    >
                      <Text style={[styles.statusActionText, { color: COLORS.danger }]}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {/* TAB 3: NDA AUDIT */}
          {!loading && activeTab === 'ndas' ? (
            <View style={styles.stack12}>
              {ndas.map((nda) => (
                <View key={nda._id} style={styles.card}>
                  <View style={styles.cardTopMeta}>
                    <StatusPill
                      label={nda.status}
                      tone={nda.status === 'active' ? 'emerald' : 'danger'}
                    />
                    <Text style={styles.dateMeta}>{formatShortDate(nda.signedAt)}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{nda.buyerName}</Text>
                  <Text style={styles.brandSub}>
                    {nda.buyerEmail} {nda.company ? `· ${nda.company}` : ''}
                  </Text>
                  <Text style={styles.metaFoot}>
                    Listing: {nda.listing?.privateData?.brandName || nda.listing?.publicTitle || '—'}
                  </Text>
                  {nda.ipAddress ? (
                    <Text style={styles.metaFoot}>
                      Signed IP: {nda.ipAddress} · Spec {nda.termsVersion || 'v2.4'}
                    </Text>
                  ) : null}

                  <TouchableOpacity
                    disabled={busyKey === `nda-${nda._id}`}
                    onPress={() =>
                      handleNdaStatusChange(nda._id, nda.status === 'active' ? 'revoked' : 'active')
                    }
                    style={[styles.dealRoomBtn, { marginTop: 4 }]}
                  >
                    <Text style={styles.dealRoomText}>
                      {nda.status === 'active' ? 'Revoke NDA Access' : 'Restore Active NDA'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : null}

          {/* TAB 4: TRANSFERS */}
          {!loading && activeTab === 'transfers' ? (
            <View style={styles.stack12}>
              {transfers.map((tr) => {
                const fullyApproved = tr.stage >= 4 && tr.status === 'Approved';
                return (
                  <View key={tr._id} style={styles.card}>
                    <View style={styles.cardTopMeta}>
                      <StatusPill
                        label={tr.status}
                        tone={tr.status === 'Approved' ? 'emerald' : 'seal'}
                      />
                      <Text style={styles.dateMeta}>Stage {tr.stage} / 4</Text>
                    </View>
                    <Text style={styles.cardTitle}>
                      {tr.brand} · {tr.storeUnit}
                    </Text>
                    <Text style={styles.brandSub}>
                      {tr.candidateName} ({tr.company}) · {tr.region}
                    </Text>
                    <Text style={styles.metaFoot}>
                      Liquid: {formatCurrency(tr.liquidCapital)} · Net Worth:{' '}
                      {formatCurrency(tr.netWorth)} · FICO {tr.creditScore}
                    </Text>

                    <TouchableOpacity
                      disabled={fullyApproved || busyKey === `transfer-${tr._id}`}
                      onPress={() => handleAdvanceTransfer(tr._id)}
                      style={[
                        styles.amberFullBtn,
                        fullyApproved && { backgroundColor: COLORS.stone },
                      ]}
                    >
                      <Text
                        style={[
                          styles.amberFullBtnText,
                          fullyApproved && { color: COLORS.inkMuted },
                        ]}
                      >
                        {fullyApproved
                          ? 'Transfer Fully Approved'
                          : `Advance to Stage ${tr.stage + 1}`}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* TAB 5: USERS & LEADS */}
          {!loading && activeTab === 'users' ? (
            <View style={styles.stack12}>
              <Text style={styles.sectionSubheading}>
                Platform Accounts ({users.length})
              </Text>
              {users.map((u) => (
                <View key={u._id} style={styles.card}>
                  <View style={styles.cardTopMeta}>
                    <StatusPill label={u.role} tone={u.role === 'admin' ? 'navy' : 'neutral'} />
                    <StatusPill
                      label={u.isVerified ? 'Verified' : 'Pending'}
                      tone={u.isVerified ? 'emerald' : 'seal'}
                    />
                  </View>
                  <Text style={styles.cardTitle}>{u.name}</Text>
                  <Text style={styles.brandSub}>
                    {u.email} {u.company ? `· ${u.company}` : ''}
                  </Text>
                  <Text style={styles.metaFoot}>
                    Liquid: {formatCurrency(u.liquidCapital)} · Net Worth:{' '}
                    {formatCurrency(u.netWorth)}
                  </Text>
                  <TouchableOpacity
                    disabled={busyKey === `user-${u._id}`}
                    onPress={() => handleUserVerificationToggle(u)}
                    style={styles.dealRoomBtn}
                  >
                    <Text style={styles.dealRoomText}>
                      {u.isVerified ? 'Mark Unverified' : 'Verify Account'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}

              <Text style={[styles.sectionSubheading, { marginTop: 10 }]}>
                Inbound Inquiries &amp; Leads ({inquiries.length})
              </Text>
              {inquiries.map((inq) => (
                <View key={inq._id} style={styles.card}>
                  <View style={styles.cardTopMeta}>
                    <StatusPill label={inq.type.replace('_', ' ')} tone="navy" />
                    <StatusPill
                      label={inq.status.replace('_', ' ')}
                      tone={inq.status === 'contacted' ? 'emerald' : 'seal'}
                    />
                  </View>
                  <Text style={styles.cardTitle}>
                    {inq.name} {inq.organization ? `· ${inq.organization}` : ''}
                  </Text>
                  <Text style={styles.brandSub}>
                    {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                  </Text>
                  {inq.message ? <Text style={styles.metaFoot}>{inq.message}</Text> : null}

                  <View style={styles.statusBtnRow}>
                    <TouchableOpacity
                      disabled={inq.status === 'in_review' || busyKey === `inq-${inq._id}`}
                      onPress={() => handleInquiryStatus(inq._id, 'in_review')}
                      style={styles.statusActionBtn}
                    >
                      <Text style={styles.statusActionText}>In Review</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={inq.status === 'contacted' || busyKey === `inq-${inq._id}`}
                      onPress={() => handleInquiryStatus(inq._id, 'contacted')}
                      style={[styles.statusActionBtn, { backgroundColor: COLORS.emeraldSoft, borderColor: '#6EE7B7' }]}
                    >
                      <Text style={[styles.statusActionText, { color: COLORS.emeraldDark }]}>
                        Mark Contacted
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {!loading && activeTab === 'reports' ? (
            <View style={styles.stack12}>
              {reportSummary ? (
                <>
                  <View style={styles.card}>
                    <View style={styles.cardTopMeta}>
                      <StatusPill label="30-DAY FUNNEL & TRAFFIC" tone="navy" />
                      <StatusPill
                        label={
                          reportSummary.systemHealth.unresolvedErrorsCount === 0
                            ? 'SYSTEM HEALTHY'
                            : `${reportSummary.systemHealth.unresolvedErrorsCount} ERRORS`
                        }
                        tone={reportSummary.systemHealth.unresolvedErrorsCount === 0 ? 'emerald' : 'seal'}
                      />
                    </View>
                    <Text style={styles.cardTitle}>
                      {reportSummary.traffic.periodPageViews} Views · {reportSummary.funnel.totalUsers} Users
                    </Text>
                    <Text style={styles.brandSub}>
                      Verified: {reportSummary.funnel.conversionRates.emailVerificationPct}% email ·{' '}
                      {reportSummary.funnel.conversionRates.adminApprovalPct}% admin
                    </Text>
                    <Text style={styles.metaFoot}>
                      Conversions: {reportSummary.funnel.conversionRates.buyerToNdaPct}% Buyer-to-NDA ·{' '}
                      {reportSummary.funnel.conversionRates.ndaToOfferPct}% NDA-to-LOI
                    </Text>
                  </View>

                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>
                      Customer Feedback: {reportSummary.feedbackSummary.avgRating || '—'} / 5.0 ★
                    </Text>
                    <Text style={styles.brandSub}>
                      {reportSummary.feedbackSummary.totalCount} total submissions ·{' '}
                      {reportSummary.feedbackSummary.newCount} awaiting triage
                    </Text>
                  </View>
                </>
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.brandSub}>Reports data unavailable right now.</Text>
                </View>
              )}
            </View>
          ) : null}
        </View>
      </WorkspaceAuthGuardMobile>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  refreshBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.gold,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  addBtnText: { color: COLORS.vault, fontSize: 12.5, fontWeight: '700' },
  bodyPad: { padding: 18, gap: 14 },
  toastBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 16,
    backgroundColor: COLORS.vault,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
  },
  toastText: { flex: 1, color: '#FFFFFF', fontSize: 12.5, fontWeight: '600' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
  },
  errorText: { flex: 1, color: COLORS.danger, fontSize: 12.5, fontWeight: '600' },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.vault,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  kpiCell: { width: '50%', padding: 16 },
  kpiBorderRight: { borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.1)' },
  kpiBorderBottom: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  kpiCap: { fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7, color: '#94A3B8' },
  kpiVal: { marginTop: 4, fontSize: 21, fontWeight: '700', color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  kpiSub: { marginTop: 3, fontSize: 11, color: '#CBD5E1', lineHeight: 15 },
  tabScroll: { gap: 8, paddingVertical: 2 },
  tabPill: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  tabPillActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  tabPillText: { fontSize: 12, fontWeight: '700', color: COLORS.inkSoft },
  tabPillTextActive: { color: COLORS.goldInk },
  centerBox: { paddingVertical: 48, alignItems: 'center' },
  stack12: { gap: 12 },
  searchCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 14,
    gap: 10,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.mist,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13.5, color: COLORS.ink },
  filterChipsRow: { gap: 7 },
  chip: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipActive: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  chipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
  chipTextActive: { color: COLORS.vault },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 13.5, color: COLORS.inkMuted },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 16,
    gap: 8,
  },
  cardTopMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  badgePair: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  idTag: {
    borderRadius: RADII.pill,
    backgroundColor: COLORS.vault,
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  dateMeta: { fontSize: 11.5, color: COLORS.inkMuted, fontWeight: '600' },
  cardTitle: { fontSize: 16.5, fontWeight: '700', color: COLORS.ink },
  brandSub: { fontSize: 13, fontWeight: '600', color: COLORS.inkSoft },
  addrText: { fontSize: 12, color: COLORS.inkMuted },
  metricsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.ruleMuted,
    paddingVertical: 10,
    marginVertical: 2,
  },
  metricCell: { flex: 1 },
  metricCap: { fontSize: 10, fontWeight: '700', color: COLORS.inkMuted, textTransform: 'uppercase' },
  metricVal: { marginTop: 2, fontSize: 13.5, fontWeight: '700', color: COLORS.ink, fontVariant: ['tabular-nums'] },
  metaFoot: { fontSize: 12, color: COLORS.inkSoft },
  winningBox: {
    borderRadius: 14,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: 11,
  },
  winningCap: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', color: COLORS.emeraldDark },
  winningBuyer: { marginTop: 2, fontSize: 13.5, fontWeight: '700', color: COLORS.ink },
  winningMeta: { marginTop: 2, fontSize: 11.5, color: COLORS.inkSoft },
  actionGroupLabel: { fontSize: 10.5, fontWeight: '700', color: COLORS.inkMuted, textTransform: 'uppercase', marginTop: 2 },
  statusBtnRow: { flexDirection: 'row', gap: 7 },
  statusActionBtn: {
    flex: 1,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    paddingVertical: 9,
    alignItems: 'center',
  },
  statusActionBtnCurr: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  statusActionText: { fontSize: 11.5, fontWeight: '700', color: COLORS.ink },
  statusActionTextCurr: { color: COLORS.goldInk },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 6,
  },
  dealRoomBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.rule,
    paddingVertical: 10,
  },
  dealRoomText: { fontSize: 12, fontWeight: '700', color: COLORS.ink },
  delIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: COLORS.dangerSoft,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  delText: { fontSize: 12, fontWeight: '700', color: COLORS.danger },
  confirmDelRow: { flexDirection: 'row', gap: 6 },
  confirmDelBtn: {
    borderRadius: RADII.pill,
    backgroundColor: COLORS.danger,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  confirmDelText: { fontSize: 11.5, fontWeight: '700', color: '#FFFFFF' },
  cancelDelBtn: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.rule,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  cancelDelText: { fontSize: 11.5, fontWeight: '600', color: COLORS.inkSoft },
  amberFullBtn: {
    borderRadius: RADII.pill,
    backgroundColor: COLORS.gold,
    paddingVertical: 12,
    alignItems: 'center',
  },
  amberFullBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.vault },
  sectionSubheading: { fontSize: 12.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, color: COLORS.seal },
});
