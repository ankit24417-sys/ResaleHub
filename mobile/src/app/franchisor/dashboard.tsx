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
import { Check, Clock, Circle, ArrowRight, FileCheck } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, formatCurrency } from '@/lib/api';
import { TransferApplication } from '@/types';
import { COLORS } from '@/theme/theme';
import { SitePage } from '@/components/SitePage';
import { WorkspaceHeaderMobile, WorkspaceAuthGuardMobile } from '@/components/WorkspaceHeaderMobile';
import { StatusPill } from '@/components/StatusPill';

const STAGES = [
  '1. Initial Screening',
  '2. FDD Acknowledgement',
  '3. Corporate Interview',
  '4. Final Sign-Off',
];

type StageFilter = 'all' | 'In Review' | 'Approved';

export default function FranchisorDashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [candidates, setCandidates] = useState<TransferApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StageFilter>('all');

  const fetchTransfers = useCallback(async () => {
    if (!isAuthenticated || !user || !['franchisor', 'admin'].includes(user.role)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; transfers: TransferApplication[] }>('/transfers');
      setCandidates(res.transfers || []);
    } catch (err) {
      Alert.alert('Pipeline Error', err instanceof Error ? err.message : 'Unable to fetch transfers.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!isLoading) fetchTransfers();
  }, [isLoading, fetchTransfers]);

  const handleAdvanceStage = async (id: string) => {
    try {
      const res = await apiFetch<{ success: boolean; transfer: TransferApplication }>(
        `/transfers/${id}/advance`,
        { method: 'PATCH' }
      );
      setCandidates((prev) => prev.map((c) => (c._id === id ? res.transfer : c)));
    } catch (err) {
      Alert.alert('Update Failed', err instanceof Error ? err.message : 'Unable to advance stage.');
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
      ? Math.round(candidates.reduce((s, c) => s + (c.liquidCapital || 0), 0) / candidates.length)
      : 0;
  const annualRoyaltyProtected = candidates.reduce(
    (s, c) => s + Math.round((c.listing?.grossRevenue || 0) * 0.06),
    0
  );
  const escrowTransferFees = candidates.reduce(
    (s, c) => s + (c.listing?.privateData?.franchisorApprovalDetails?.transferFee || 0),
    0
  );

  return (
    <SitePage onRefresh={fetchTransfers} refreshing={loading}>
      <WorkspaceHeaderMobile
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          { label: 'Franchisor Portal' },
        ]}
        title="Corporate Transfer"
        highlightWord="Pipeline"
        subtitle="Audit incoming franchisee liquidity, enforce brand standards, and execute sequential 4-stage transfer sign-offs."
        tabs={[
          { label: 'Approval Queue', href: '/franchisor/dashboard', active: true, badge: candidates.length },
          { label: 'Active Blind Resales', href: '/#listings-grid' },
        ]}
        actions={
          <TouchableOpacity
            onPress={() => router.push('/franchisors' as never)}
            style={styles.headerBtn}
          >
            <Text style={styles.headerBtnText}>TRANSFER PROTOCOL OVERVIEW</Text>
          </TouchableOpacity>
        }
      />

      <WorkspaceAuthGuardMobile
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['franchisor', 'admin']}
        loginRedirect="/franchisor/dashboard"
        portalName="Franchisor Corporate Transfer Pipeline"
      >
        <View style={styles.bodyPad}>
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCell}>
              <Text style={styles.kpiCap}>ACTIVE TRANSFERS</Text>
              <Text style={styles.kpiVal}>{candidates.length}</Text>
            </View>
            <View style={[styles.kpiCell, styles.borderLeft]}>
              <Text style={styles.kpiCap}>ROYALTY PROTECTED</Text>
              <Text style={[styles.kpiVal, { color: COLORS.emerald }]}>
                {formatCurrency(annualRoyaltyProtected, true)}
              </Text>
            </View>
            <View style={[styles.kpiCell, styles.borderTop]}>
              <Text style={styles.kpiCap}>AVG LIQUIDITY</Text>
              <Text style={styles.kpiVal}>{formatCurrency(avgLiquidity, true)}</Text>
            </View>
            <View style={[styles.kpiCell, styles.borderLeft, styles.borderTop]}>
              <Text style={styles.kpiCap}>TRANSFER FEES</Text>
              <Text style={[styles.kpiVal, { color: COLORS.seal }]}>
                {formatCurrency(escrowTransferFees, true)}
              </Text>
            </View>
          </View>

          <View style={styles.filterRow}>
            {[
              { id: 'all', label: `All (${candidates.length})` },
              { id: 'In Review', label: `In Review (${inReviewCount})` },
              { id: 'Approved', label: `Approved (${approvedCount})` },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.id}
                onPress={() => setStatusFilter(opt.id as StageFilter)}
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
          ) : (
            filteredCandidates.map((c) => {
              const isFullyApproved = c.stage >= 4 && c.status === 'Approved';
              return (
                <View key={c._id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <StatusPill label={c.brand} tone="navy" />
                    <StatusPill label={c.status} tone={isFullyApproved ? 'emerald' : 'seal'} />
                  </View>

                  <Text style={styles.cardTitle}>
                    {c.candidateName} — {c.company}
                  </Text>
                  <Text style={styles.cardSub}>
                    Unit {c.storeUnit} • {c.region}
                  </Text>

                  <View style={styles.metricsSplit}>
                    <Text style={styles.metricLine}>Credit: {c.creditScore}</Text>
                    <Text style={styles.metricLine}>BG: {c.backgroundCheckStatus}</Text>
                    <Text style={[styles.metricLine, { color: COLORS.emerald }]}>
                      Liquid: {formatCurrency(c.liquidCapital, true)}
                    </Text>
                    <Text style={styles.metricLine}>Net Worth: {formatCurrency(c.netWorth, true)}</Text>
                  </View>

                  <View style={styles.stageCol}>
                    {STAGES.map((st, idx) => {
                      const done = c.stage > idx + 1 || isFullyApproved;
                      const current = !done && c.stage === idx + 1;
                      return (
                        <View
                          key={st}
                          style={[
                            styles.stagePill,
                            done ? styles.stageDone : current ? styles.stageCurrent : styles.stageWait,
                          ]}
                        >
                          <Text
                            style={[
                              styles.stageText,
                              done ? { color: COLORS.emerald } : current ? { color: COLORS.gold } : { color: COLORS.inkMuted },
                            ]}
                          >
                            {st}
                          </Text>
                          {done ? (
                            <Check size={14} color={COLORS.emerald} />
                          ) : current ? (
                            <Clock size={14} color={COLORS.gold} />
                          ) : (
                            <Circle size={12} color={COLORS.inkMuted} />
                          )}
                        </View>
                      );
                    })}
                  </View>

                  <TouchableOpacity
                    disabled={isFullyApproved}
                    onPress={() => handleAdvanceStage(c._id)}
                    style={[styles.advanceBtn, isFullyApproved && styles.advanceDone]}
                  >
                    {c.stage === 3 ? (
                      <>
                        <FileCheck size={15} color="#FFFFFF" />
                        <Text style={styles.advanceText}>ISSUE FINAL BRAND SIGN-OFF</Text>
                      </>
                    ) : isFullyApproved ? (
                      <>
                        <Check size={15} color={COLORS.inkMuted} />
                        <Text style={styles.advanceDoneText}>TRANSFER APPROVED</Text>
                      </>
                    ) : (
                      <>
                        <Text style={styles.advanceText}>ADVANCE TO STAGE {c.stage + 1}</Text>
                        <ArrowRight size={15} color="#FFFFFF" />
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </View>
      </WorkspaceAuthGuardMobile>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  headerBtn: {
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    backgroundColor: COLORS.vaultSurface,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  headerBtnText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
  bodyPad: { padding: 16, gap: 14 },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  kpiCell: { width: '50%', padding: 14 },
  borderLeft: { borderLeftWidth: 1, borderLeftColor: COLORS.rule },
  borderTop: { borderTopWidth: 1, borderTopColor: COLORS.rule },
  kpiCap: { fontSize: 10, fontWeight: '800', color: COLORS.inkMuted },
  kpiVal: { fontSize: 20, fontWeight: '800', color: COLORS.ink, fontVariant: ['tabular-nums'], marginTop: 2 },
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
  card: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.ink },
  cardSub: { fontSize: 12, color: COLORS.inkMuted },
  metricsSplit: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.ruleMuted },
  metricLine: { fontSize: 12, fontWeight: '700', color: COLORS.ink, fontVariant: ['tabular-nums'] },
  stageCol: { gap: 6 },
  stagePill: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 4,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  stageDone: { backgroundColor: COLORS.emeraldSoft, borderColor: 'rgba(4,120,87,0.35)' },
  stageCurrent: { backgroundColor: COLORS.vault, borderColor: COLORS.goldDim },
  stageWait: { backgroundColor: COLORS.mist, borderColor: COLORS.rule },
  stageText: { fontSize: 11.5, fontWeight: '800' },
  advanceBtn: {
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  advanceDone: { backgroundColor: COLORS.stone, borderWidth: 1, borderColor: COLORS.rule },
  advanceText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
  advanceDoneText: { color: COLORS.inkMuted, fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
});
