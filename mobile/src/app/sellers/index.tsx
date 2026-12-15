import React, { useRef, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Lock, ShieldAlert, FileSpreadsheet, Building, Clock, ArrowRight, CheckCircle2 } from 'lucide-react-native';
import { formatCurrency } from '@/lib/api';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { COLORS } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';

const TIMELINE_STEPS = [
  {
    phase: 'Weeks 1 – 2',
    title: 'Valuation & Blind Studio Setup',
    desc: 'Our M&A advisors normalize your P&Ls, add back discretionary owner expenses, and build your confidential blind teaser inside the Seller Listing Studio.',
  },
  {
    phase: 'Weeks 3 – 5',
    title: 'Buyer Matching & NDA Clearance',
    desc: 'We market your blind teaser to our 1,200+ verified corporate and private equity buyers. Interested parties execute binding digital NDAs and verify liquidity.',
  },
  {
    phase: 'Weeks 6 – 8',
    title: 'Franchisor Transfer Submission',
    desc: 'Once an acceptable Letter of Intent (LOI) is executed, buyer applications are submitted to the franchisor corporate transfer desk for approval.',
  },
  {
    phase: 'Weeks 9 – 10',
    title: 'Closing & Escrow Disbursement',
    desc: 'Franchise agreement assignment, commercial lease transfer, and escrow disbursement of acquisition funds with zero store downtime.',
  },
];

export default function SellersPage() {
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});

  const [revenue, setRevenue] = useState(1200000);
  const [cashFlow, setCashFlow] = useState(320000);
  const [multiplier, setMultiplier] = useState(3.2);

  const estLow = Math.round(cashFlow * (multiplier - 0.3));
  const estHigh = Math.round(cashFlow * (multiplier + 0.4));
  const averageVal = Math.round(cashFlow * multiplier);

  const scrollToCalc = () => {
    const y = anchorOffsets.current['calculator'];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y, animated: true });
  };

  return (
    <SitePage scrollRef={scrollRef} anchorOffsets={anchorOffsets}>
      <PageHeaderMobile
        title="SELL YOUR FRANCHISE"
        highlightWord="CONFIDENTIALLY"
        subtitle="Exit at peak valuation without alerting your staff, suppliers, or competitors. We engineer airtight blind marketing packages and pre-screen every prospective buyer."
        bgImageUrl="/assets/images/hero-sellers-analytics.jpg"
      >
        <TouchableOpacity
          onPress={() => router.push('/seller/create' as never)}
          style={styles.heroPrimaryBtn}
        >
          <Text style={styles.heroBtnText}>LAUNCH SELLER STUDIO</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={scrollToCalc} style={styles.heroSecondaryBtn}>
          <Text style={styles.heroBtnText}>FREE VALUATION CALCULATOR</Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      {/* Interactive Valuation Calculator */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'calculator')}
        style={styles.bandMist}
      >
        <Text style={styles.h2}>
          ESTIMATE YOUR <Text style={styles.h2Emerald}>RESALE VALUE</Text>
        </Text>
        <Text style={styles.sub}>
          Franchise resales trade on a multiple of Seller&apos;s Discretionary Earnings (SDE) or adjusted EBITDA. Calculate your expected exit valuation instantly using current market transaction benchmarks.
        </Text>

        <View style={styles.addBackCard}>
          <View style={styles.rowIcon}>
            <CheckCircle2 size={16} color={COLORS.seal} />
            <Text style={styles.addBackTitle}>DISCRETIONARY OWNER ADD-BACKS</Text>
          </View>
          <Text style={styles.bodyText}>
            Remember to add back owner salary, personal vehicle allowances, health benefits, and one-time non-recurring expenses to your net income to determine true SDE cash flow.
          </Text>
        </View>

        <View style={styles.calcCard}>
          <View style={styles.calcBody}>
            <AdjustRow
              label="ANNUAL GROSS REVENUE"
              value={formatCurrency(revenue)}
              onDec={() => setRevenue((v) => Math.max(300000, v - 100000))}
              onInc={() => setRevenue((v) => Math.min(5000000, v + 100000))}
            />
            <AdjustRow
              label="SELLER DISCRETIONARY EARNINGS (SDE)"
              value={formatCurrency(cashFlow)}
              color={COLORS.emerald}
              onDec={() => setCashFlow((v) => Math.max(50000, v - 20000))}
              onInc={() => setCashFlow((v) => Math.min(1500000, v + 20000))}
            />

            <Text style={styles.controlLabel}>INDUSTRY MULTIPLE BENCHMARK</Text>
            <View style={styles.multCol}>
              {[
                { label: 'QSR / Food (3.5x)', val: 3.5 },
                { label: 'Fitness & Auto (3.2x)', val: 3.2 },
                { label: 'Services / Health (3.8x)', val: 3.8 },
              ].map((m) => (
                <TouchableOpacity
                  key={m.label}
                  onPress={() => setMultiplier(m.val)}
                  style={[styles.multBtn, multiplier === m.val && styles.multBtnActive]}
                >
                  <Text style={[styles.multText, multiplier === m.val && styles.multTextActive]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.darkReadout}>
            <Text style={styles.readoutCap}>ESTIMATED RESALE MARKET VALUATION</Text>
            <Text style={styles.readoutBig}>{formatCurrency(averageVal)}</Text>
            <Text style={styles.readoutRange}>
              Expected Asking Range: {formatCurrency(estLow)} – {formatCurrency(estHigh)}
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/seller/create' as never)}
              style={[styles.heroPrimaryBtn, { marginTop: 14 }]}
            >
              <Text style={styles.heroBtnText}>BUILD BLIND LISTING IN STUDIO</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Dark Band: 4 Privacy Shields */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'privacy')}
        style={styles.bandVault}
      >
        <Text style={styles.h2White}>
          4 NON-NEGOTIABLE <Text style={styles.gold}>PRIVACY SHIELDS</Text>
        </Text>
        <Text style={styles.subVault}>
          We understand what is at stake. An unshielded listing leads to employee walkouts, landlord hold-ups, and franchisor friction.
        </Text>

        <View style={styles.shieldStack}>
          {[
            { icon: <Lock size={18} color={COLORS.gold} />, title: 'Blind Geographical Teasers', body: 'Listings are cataloged only by broader metro regions (e.g., "North Denver Metro, CO") with zero address or unit numbers visible publicly.' },
            { icon: <ShieldAlert size={18} color={COLORS.emeraldBright} />, title: 'Mandatory Legal NDAs', body: 'Every prospective buyer must sign a binding NDA with severe liquidated damages before viewing store brand identity or financials.' },
            { icon: <FileSpreadsheet size={18} color={COLORS.gold} />, title: 'Redacted Due Diligence', body: 'Employee names and sensitive vendor account numbers are redacted in all P&Ls and tax schedules until an executed LOI is delivered.' },
            { icon: <Building size={18} color={COLORS.emeraldBright} />, title: 'Zero Landlord Notification', body: 'Commercial landlords are only engaged at the lease assignment stage after full buyer approval and franchisor certification.' },
          ].map((s) => (
            <View key={s.title} style={styles.shieldCard}>
              {s.icon}
              <Text style={styles.shieldTitle}>{s.title}</Text>
              <Text style={styles.shieldBody}>{s.body}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Seller Process Roadmap + Bottom CTA */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'timeline')}
        style={styles.bandMist}
      >
        <Text style={styles.h2}>
          THE 60-DAY SELLER <Text style={styles.h2Emerald}>ROADMAP</Text>
        </Text>
        <View style={styles.timelineStack}>
          {TIMELINE_STEPS.map((st) => (
            <View key={st.phase} style={styles.timelineCard}>
              <View style={styles.phasePill}>
                <Text style={styles.phasePillText}>{st.phase}</Text>
              </View>
              <Text style={styles.timelineTitle}>{st.title}</Text>
              <Text style={styles.bodyText}>{st.desc}</Text>
              <View style={styles.scheduleFooter}>
                <Clock size={13} color={COLORS.emerald} />
                <Text style={styles.scheduleText}>On-schedule execution</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.closingPlate}>
          <Image
            source={resolveMobileImageSource('/assets/images/hero-boardroom-default.jpg')}
            style={styles.plateBg}
            resizeMode="cover"
          />
          <View style={styles.plateScrim} />
          <View style={styles.plateBody}>
            <Text style={styles.plateTitle}>
              READY TO BUILD YOUR <Text style={styles.gold}>BLIND LISTING?</Text>
            </Text>
            <Text style={styles.plateCopy}>
              Our 5-step Seller Listing Studio guides you through financial recasting, territory polygon definition, and instant blind teaser generation.
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/seller/create' as never)}
              style={styles.heroPrimaryBtn}
            >
              <Text style={styles.heroBtnText}>LAUNCH SELLER LISTING STUDIO</Text>
              <ArrowRight size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SitePage>
  );
}

function AdjustRow({
  label,
  value,
  color = COLORS.ink,
  onDec,
  onInc,
}: {
  label: string;
  value: string;
  color?: string;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={styles.controlLabel}>{label}</Text>
        <Text style={[styles.stepperVal, { color }]}>{value}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TouchableOpacity onPress={onDec} style={styles.stepAdjustBtn}>
          <Text style={styles.stepAdjustText}>−</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onInc} style={styles.stepAdjustBtn}>
          <Text style={styles.stepAdjustText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroPrimaryBtn: {
    minHeight: 46,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroSecondaryBtn: {
    minHeight: 46,
    backgroundColor: 'rgba(8, 20, 44, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: 4,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 0.9 },
  bandMist: { backgroundColor: COLORS.mist, paddingHorizontal: 16, paddingVertical: 26 },
  bandVault: {
    backgroundColor: COLORS.vault,
    paddingHorizontal: 16,
    paddingVertical: 28,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.goldDim,
  },
  h2: { fontSize: 22, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase', letterSpacing: -0.3 },
  h2White: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: -0.3 },
  h2Emerald: { color: COLORS.emerald },
  gold: { color: COLORS.gold },
  sub: { fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 20, marginTop: 8, marginBottom: 16 },
  subVault: { fontSize: 13.5, color: COLORS.vaultMuted, lineHeight: 20, marginTop: 8, marginBottom: 16 },
  bodyText: { fontSize: 13, color: COLORS.inkSoft, lineHeight: 19 },
  rowIcon: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  addBackCard: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 14,
    gap: 6,
    marginBottom: 14,
  },
  addBackTitle: { fontSize: 11, fontWeight: '800', color: COLORS.ink, letterSpacing: 0.6 },
  calcCard: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, overflow: 'hidden' },
  calcBody: { padding: 16, gap: 12 },
  controlLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.ink, letterSpacing: 0.6 },
  stepperVal: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  stepAdjustBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 4,
    backgroundColor: COLORS.mist,
    borderWidth: 1,
    borderColor: COLORS.rule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepAdjustText: { fontSize: 18, fontWeight: '800', color: COLORS.ink },
  multCol: { gap: 6 },
  multBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.card,
  },
  multBtnActive: { backgroundColor: COLORS.vault, borderColor: COLORS.goldDim },
  multText: { fontSize: 12, fontWeight: '700', color: COLORS.inkSoft },
  multTextActive: { color: COLORS.gold },
  darkReadout: { backgroundColor: COLORS.vault, padding: 18, borderTopWidth: 1, borderTopColor: COLORS.goldDim },
  readoutCap: { fontSize: 10.5, fontWeight: '800', color: COLORS.vaultMuted, letterSpacing: 0.7 },
  readoutBig: { fontSize: 30, fontWeight: '800', color: COLORS.gold, marginTop: 4, fontVariant: ['tabular-nums'] },
  readoutRange: { fontSize: 12, fontWeight: '700', color: COLORS.emeraldBright, marginTop: 4, fontVariant: ['tabular-nums'] },
  shieldStack: { gap: 10 },
  shieldCard: {
    backgroundColor: COLORS.vaultSurface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    padding: 16,
    gap: 7,
  },
  shieldTitle: { fontSize: 15.5, fontWeight: '800', color: '#FFFFFF', textTransform: 'uppercase' },
  shieldBody: { fontSize: 13, color: COLORS.vaultMuted, lineHeight: 19 },
  timelineStack: { marginTop: 16, gap: 12 },
  timelineCard: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 16,
    gap: 7,
  },
  phasePill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.vault,
    borderRadius: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
  },
  phasePillText: { color: COLORS.gold, fontSize: 11, fontWeight: '800' },
  timelineTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase' },
  scheduleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
  },
  scheduleText: { fontSize: 12, fontWeight: '700', color: COLORS.emerald },
  closingPlate: {
    marginTop: 22,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: COLORS.vault,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
    position: 'relative',
  },
  plateBg: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  plateScrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(7, 17, 42, 0.85)' },
  plateBody: { position: 'relative', zIndex: 2, padding: 20, gap: 12 },
  plateTitle: { fontSize: 21, fontWeight: '800', color: '#FFFFFF', textTransform: 'uppercase' },
  plateCopy: { fontSize: 13, color: COLORS.vaultMuted, lineHeight: 19 },
});
