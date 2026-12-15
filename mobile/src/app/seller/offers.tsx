import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { PlusCircle, Check, FileCheck } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, formatCurrency } from '@/lib/api';
import { Offer } from '@/types';
import { COLORS } from '@/theme/theme';
import { SitePage } from '@/components/SitePage';
import { WorkspaceHeaderMobile, WorkspaceAuthGuardMobile } from '@/components/WorkspaceHeaderMobile';
import { StatusPill, PillTone } from '@/components/StatusPill';

type OfferFilter = 'all' | 'pending' | 'accepted' | 'rejected';

export default function SellerOffersPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OfferFilter>('all');

  const fetchOffers = useCallback(async () => {
    if (!isAuthenticated || !user || !['seller', 'admin'].includes(user.role)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; offers: Offer[] }>('/offers/seller');
      setOffers(res.offers || []);
    } catch (err) {
      Alert.alert('Load Failed', err instanceof Error ? err.message : 'Unable to fetch offers.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!isLoading) fetchOffers();
  }, [isLoading, fetchOffers]);

  const handleStatusUpdate = async (id: string, status: 'accepted' | 'rejected') => {
    try {
      await apiFetch(`/offers/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOffers((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    } catch (err) {
      Alert.alert('Update Failed', err instanceof Error ? err.message : 'Could not update LOI.');
    }
  };

  const filteredOffers = useMemo(() => {
    if (filter === 'all') return offers;
    if (filter === 'pending') return offers.filter((o) => o.status !== 'accepted' && o.status !== 'rejected');
    return offers.filter((o) => o.status === filter);
  }, [offers, filter]);

  const pendingCount = offers.filter((o) => o.status !== 'accepted' && o.status !== 'rejected').length;
  const acceptedCount = offers.filter((o) => o.status === 'accepted').length;
  const topOffer = offers.length > 0 ? Math.max(...offers.map((o) => o.offerAmount || 0)) : 0;

  const toneForStatus = (status: Offer['status']): PillTone =>
    status === 'accepted' ? 'emerald' : status === 'rejected' ? 'danger' : 'seal';

  return (
    <SitePage onRefresh={fetchOffers} refreshing={loading}>
      <WorkspaceHeaderMobile
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          { label: 'Seller Console' },
        ]}
        title="Purchase Offers &"
        highlightWord="LOI Pipeline"
        subtitle="Evaluate submitted Letters of Intent, down payment structures, and buyer liquidity from NDA-cleared acquirers."
        tabs={[
          { label: 'Offers Pipeline', href: '/seller/offers', active: true, badge: offers.length },
          { label: 'Listing Studio', href: '/seller/create' },
          { label: 'Blind Resales', href: '/#listings-grid' },
        ]}
        actions={
          <TouchableOpacity
            onPress={() => router.push('/seller/create' as never)}
            style={styles.headerBtn}
          >
            <PlusCircle size={14} color="#FFFFFF" />
            <Text style={styles.headerBtnText}>CREATE BLIND LISTING</Text>
          </TouchableOpacity>
        }
      />

      <WorkspaceAuthGuardMobile
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['seller', 'admin']}
        loginRedirect="/seller/offers"
        portalName="Seller Offers & LOI Pipeline"
      >
        <View style={styles.bodyPad}>
          {/* 3-Metric Summary Bar */}
          <View style={styles.summaryBar}>
            <View style={styles.summaryCell}>
              <Text style={styles.summaryCap}>RECEIVED LOIS</Text>
              <Text style={styles.summaryVal}>{offers.length} Active</Text>
            </View>
            <View style={[styles.summaryCell, styles.summaryBorder]}>
              <Text style={styles.summaryCap}>PENDING SELLER DECISION</Text>
              <Text style={[styles.summaryVal, { color: COLORS.seal }]}>{pendingCount} Open</Text>
            </View>
            <View style={[styles.summaryCell, styles.summaryBorder]}>
              <Text style={styles.summaryCap}>HIGHEST SUBMITTED BID</Text>
              <Text style={[styles.summaryVal, { color: COLORS.emerald }]}>
                {topOffer > 0 ? formatCurrency(topOffer) : '—'}
              </Text>
            </View>
          </View>

          <View style={styles.filterRow}>
            {[
              { id: 'all', label: `All (${offers.length})` },
              { id: 'pending', label: `Pending (${pendingCount})` },
              { id: 'accepted', label: `Accepted (${acceptedCount})` },
              { id: 'rejected', label: 'Rejected' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.id}
                onPress={() => setFilter(opt.id as OfferFilter)}
                style={[styles.filterBtn, filter === opt.id && styles.filterBtnActive]}
              >
                <Text style={[styles.filterText, filter === opt.id && styles.filterTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={COLORS.emerald} />
            </View>
          ) : filteredOffers.length === 0 ? (
            <View style={styles.emptyCard}>
              <FileCheck size={32} color={COLORS.inkMuted} />
              <Text style={styles.emptyTitle}>No Purchase Offers Match Filter</Text>
            </View>
          ) : (
            filteredOffers.map((offer) => (
              <View key={offer._id} style={styles.offerCard}>
                <View style={styles.offerHeader}>
                  <StatusPill label={`LOI #${offer._id.slice(-6).toUpperCase()}`} tone="navy" />
                  <StatusPill label={offer.status.replace('_', ' ')} tone={toneForStatus(offer.status)} />
                </View>

                <Text style={styles.offerTitle}>{offer.listingTitle}</Text>
                <Text style={styles.buyerLine}>
                  Buyer: {offer.buyerName} {offer.company ? `(${offer.company})` : ''} • {offer.buyerEmail}
                </Text>

                <View style={styles.termsGrid}>
                  <View style={styles.termCell}>
                    <Text style={styles.termCap}>OFFER AMOUNT</Text>
                    <Text style={styles.termVal}>{formatCurrency(offer.offerAmount)}</Text>
                  </View>
                  <View style={styles.termCell}>
                    <Text style={styles.termCap}>CASH DOWN</Text>
                    <Text style={[styles.termVal, { color: COLORS.emerald }]}>
                      {formatCurrency(offer.cashDownPayment)}
                    </Text>
                  </View>
                  <View style={styles.termCell}>
                    <Text style={styles.termCap}>FINANCING</Text>
                    <Text style={styles.termSmall}>{offer.financingType}</Text>
                  </View>
                  <View style={styles.termCell}>
                    <Text style={styles.termCap}>CLOSE TARGET</Text>
                    <Text style={styles.termSmall}>{offer.closingTimelineDays} Days</Text>
                  </View>
                </View>

                {offer.notes ? <Text style={styles.notes}>{offer.notes}</Text> : null}

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    disabled={offer.status === 'rejected'}
                    onPress={() => handleStatusUpdate(offer._id, 'rejected')}
                    style={[styles.rejectBtn, offer.status === 'rejected' && { opacity: 0.45 }]}
                  >
                    <Text style={styles.rejectText}>REJECT OFFER</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    disabled={offer.status === 'accepted'}
                    onPress={() => handleStatusUpdate(offer._id, 'accepted')}
                    style={[styles.acceptBtn, offer.status === 'accepted' && { opacity: 0.45 }]}
                  >
                    <Check size={14} color="#FFFFFF" />
                    <Text style={styles.acceptText}>ACCEPT LOI</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </WorkspaceAuthGuardMobile>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  headerBtn: {
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerBtnText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
  bodyPad: { padding: 16, gap: 14 },
  summaryBar: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, overflow: 'hidden' },
  summaryCell: { padding: 14 },
  summaryBorder: { borderTopWidth: 1, borderTopColor: COLORS.rule },
  summaryCap: { fontSize: 10, fontWeight: '800', color: COLORS.inkMuted, letterSpacing: 0.6 },
  summaryVal: { fontSize: 20, fontWeight: '800', color: COLORS.ink, fontVariant: ['tabular-nums'], marginTop: 2 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  filterBtn: {
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    backgroundColor: COLORS.card,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  filterBtnActive: { backgroundColor: COLORS.vault, borderColor: COLORS.goldDim },
  filterText: { fontSize: 11, fontWeight: '800', color: COLORS.inkSoft, textTransform: 'uppercase' },
  filterTextActive: { color: COLORS.gold },
  centerBox: { paddingVertical: 40, alignItems: 'center' },
  emptyCard: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 24, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: COLORS.ink },
  offerCard: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 14, gap: 10 },
  offerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  offerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  buyerLine: { fontSize: 12, color: COLORS.inkSoft },
  termsGrid: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderTopColor: COLORS.ruleMuted, paddingTop: 10, gap: 10 },
  termCell: { width: '48%' },
  termCap: { fontSize: 9.5, fontWeight: '800', color: COLORS.inkMuted },
  termVal: { fontSize: 15, fontWeight: '800', color: COLORS.ink, fontVariant: ['tabular-nums'], marginTop: 2 },
  termSmall: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink, marginTop: 2 },
  notes: { fontSize: 12, color: COLORS.inkSoft, fontStyle: 'italic' },
  actionsRow: { flexDirection: 'row', gap: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.ruleMuted },
  rejectBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingVertical: 11,
    alignItems: 'center',
  },
  rejectText: { fontSize: 11.5, fontWeight: '800', color: COLORS.inkSoft },
  acceptBtn: {
    flex: 1,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  acceptText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
});
