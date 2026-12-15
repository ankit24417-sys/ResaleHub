import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { PlusCircle, Mail, Phone, Check, Clock } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { Inquiry } from '@/types';
import { COLORS } from '@/theme/theme';
import { SitePage } from '@/components/SitePage';
import { WorkspaceHeaderMobile, WorkspaceAuthGuardMobile } from '@/components/WorkspaceHeaderMobile';
import { StatusPill } from '@/components/StatusPill';

type LeadFilter = 'all' | 'new' | 'in_review' | 'contacted';

export default function ConsultantDashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [listingCount, setListingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<LeadFilter>('all');

  const loadData = useCallback(async () => {
    if (!isAuthenticated || !user || !['consultant', 'admin'].includes(user.role)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [inqRes, listRes] = await Promise.all([
        apiFetch<{ success: boolean; inquiries: Inquiry[] }>('/inquiries'),
        apiFetch<{ success: boolean; count?: number; listings?: unknown[] }>('/listings'),
      ]);
      setInquiries(inqRes.inquiries || []);
      setListingCount(Number(listRes.count || listRes.listings?.length || 0));
    } catch (err) {
      Alert.alert('Load Failed', err instanceof Error ? err.message : 'Unable to load advisor portal.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!isLoading) loadData();
  }, [isLoading, loadData]);

  const handleStatusUpdate = async (id: string, status: 'in_review' | 'contacted') => {
    try {
      await apiFetch(`/inquiries/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setInquiries((prev) => prev.map((i) => (i._id === id ? { ...i, status } : i)));
    } catch (err) {
      Alert.alert('Update Failed', err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return inquiries;
    return inquiries.filter((i) => i.status === statusFilter);
  }, [inquiries, statusFilter]);

  const newCount = inquiries.filter((i) => i.status === 'new').length;
  const inReviewCount = inquiries.filter((i) => i.status === 'in_review').length;

  return (
    <SitePage onRefresh={loadData} refreshing={loading}>
      <WorkspaceHeaderMobile
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          { label: 'Advisor Portal' },
        ]}
        title="Advisor Co-Op"
        highlightWord="Portal"
        subtitle="Manage inbound franchisor & advisor leads, co-broker active franchise resales, and coordinate 50/50 escrow commission splits."
        tabs={[
          { label: 'Advisory Queue', href: '/consultant/dashboard', active: true, badge: inquiries.length },
          { label: 'Listing Studio', href: '/seller/create' },
          { label: 'Blind Resales', href: '/#listings-grid', badge: listingCount },
        ]}
        actions={
          <TouchableOpacity
            onPress={() => router.push('/seller/create' as never)}
            style={styles.headerBtn}
          >
            <PlusCircle size={14} color="#FFFFFF" />
            <Text style={styles.headerBtnText}>REFER BLIND LISTING</Text>
          </TouchableOpacity>
        }
      />

      <WorkspaceAuthGuardMobile
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['consultant', 'admin']}
        loginRedirect="/consultant/dashboard"
        portalName="Advisor Co-Op Portal"
      >
        <View style={styles.bodyPad}>
          <View style={styles.summaryBar}>
            <View style={styles.summaryCell}>
              <Text style={styles.summaryCap}>ACTIVE ADVISORY LEADS</Text>
              <Text style={styles.summaryVal}>{inquiries.length}</Text>
            </View>
            <View style={[styles.summaryCell, styles.summaryBorder]}>
              <Text style={styles.summaryCap}>CO-OP RESALES ACTIVE</Text>
              <Text style={[styles.summaryVal, { color: COLORS.emerald }]}>{listingCount} Units</Text>
            </View>
            <View style={[styles.summaryCell, styles.summaryBorder]}>
              <Text style={styles.summaryCap}>BROKER COMMISSION SPLIT</Text>
              <Text style={[styles.summaryVal, { color: COLORS.seal }]}>50 / 50</Text>
            </View>
          </View>

          <View style={styles.filterRow}>
            {[
              { id: 'all', label: `All (${inquiries.length})` },
              { id: 'new', label: `New (${newCount})` },
              { id: 'in_review', label: `In Review (${inReviewCount})` },
              { id: 'contacted', label: 'Contacted' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.id}
                onPress={() => setStatusFilter(opt.id as LeadFilter)}
                style={[styles.filterBtn, statusFilter === opt.id && styles.filterBtnActive]}
              >
                <Text style={[styles.filterText, statusFilter === opt.id && styles.filterTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={COLORS.emerald} />
          ) : filtered.length === 0 ? (
            <View style={styles.emptyCard}>
              <Clock size={28} color={COLORS.inkMuted} />
              <Text style={styles.emptyTitle}>No Leads in Selected View</Text>
            </View>
          ) : (
            filtered.map((inq) => (
              <View key={inq._id} style={styles.card}>
                <View style={styles.tagRow}>
                  <StatusPill
                    label={inq.type === 'franchisor_demo' ? 'Franchisor Demo' : 'Advisor Partner'}
                    tone="navy"
                  />
                  {inq.category ? <StatusPill label={inq.category} tone="neutral" /> : null}
                  <StatusPill
                    label={inq.status.replace('_', ' ')}
                    tone={inq.status === 'contacted' ? 'emerald' : inq.status === 'in_review' ? 'seal' : 'neutral'}
                  />
                </View>

                <Text style={styles.cardTitle}>
                  {inq.name}
                  {inq.organization ? ` — ${inq.organization}` : ''}
                </Text>

                <TouchableOpacity onPress={() => Linking.openURL(`mailto:${inq.email}`)} style={styles.contactRow}>
                  <Mail size={14} color={COLORS.emerald} />
                  <Text style={styles.contactText}>{inq.email}</Text>
                </TouchableOpacity>

                {inq.phone ? (
                  <View style={styles.contactRow}>
                    <Phone size={14} color={COLORS.emerald} />
                    <Text style={styles.contactText}>{inq.phone}</Text>
                  </View>
                ) : null}

                {inq.message ? <Text style={styles.notes}>{inq.message}</Text> : null}

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    disabled={inq.status === 'in_review'}
                    onPress={() => handleStatusUpdate(inq._id, 'in_review')}
                    style={[styles.reviewBtn, inq.status === 'in_review' && { opacity: 0.45 }]}
                  >
                    <Text style={styles.reviewText}>IN REVIEW</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    disabled={inq.status === 'contacted'}
                    onPress={() => handleStatusUpdate(inq._id, 'contacted')}
                    style={[styles.contactedBtn, inq.status === 'contacted' && { opacity: 0.45 }]}
                  >
                    <Check size={14} color="#FFFFFF" />
                    <Text style={styles.contactedText}>MARK CONTACTED</Text>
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
  summaryCap: { fontSize: 10, fontWeight: '800', color: COLORS.inkMuted },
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
  emptyCard: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 24, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: COLORS.ink },
  card: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 14, gap: 8 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cardTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.ink },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contactText: { fontSize: 12.5, color: COLORS.inkSoft },
  notes: { fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 18 },
  actionsRow: { flexDirection: 'row', gap: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.ruleMuted },
  reviewBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingVertical: 11,
    alignItems: 'center',
  },
  reviewText: { fontSize: 11.5, fontWeight: '800', color: COLORS.ink },
  contactedBtn: {
    flex: 1,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  contactedText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
});
