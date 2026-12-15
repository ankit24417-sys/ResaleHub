import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  TrendingUp,
  Layers,
  ShieldCheck,
  Lock,
  MapPin,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/api';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { COLORS } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';
import { FaqAccordion, FaqItem } from '@/components/FaqAccordion';

const STEPS = [
  {
    num: '01',
    title: 'Confidential Buyer Profile',
    desc: 'Create an encrypted investor profile specifying target franchise categories (QSR, Automotive, Fitness, Home Services), preferred regions, and unit count.',
    tag: '2-Minute Setup',
  },
  {
    num: '02',
    title: 'Capital & Credit Readiness',
    desc: 'Declare verified liquid capital ($100k–$1M+) and net worth ranges so sellers and corporate franchisors fast-track your buyer approval.',
    tag: 'Pre-Qualification',
  },
  {
    num: '03',
    title: 'One-Click Digital NDA',
    desc: 'Execute a listing-specific digital Non-Disclosure Agreement and download your cryptographically time-stamped PDF copy with zero brokerage delays.',
    tag: 'Instant Unlock',
  },
  {
    num: '04',
    title: 'VDR Review & Binding LOI',
    desc: 'Inspect 3-year certified P&Ls, commercial leases, GeoJSON territory maps, and submit structured Purchase Offers (LOIs) straight to the seller.',
    tag: '60–90 Day Close',
  },
];

const COMPARISON_ROWS = [
  {
    metric: 'Time to Revenue',
    resale: 'Day-1 cash distributions upon escrow transfer',
    groundUp: '9–18 months of site search, permitting & buildout',
  },
  {
    metric: 'Financial Certainty',
    resale: '3-year store P&Ls, POS sales & Form 1120-S tax returns',
    groundUp: 'Brand-wide Item 19 averages with unproven local ramp',
  },
  {
    metric: 'Workforce & Operations',
    resale: 'Trained managers, certified staff & active vendor accounts',
    groundUp: 'Full recruiting, hiring & store opening burn period',
  },
  {
    metric: 'Financing & SBA Access',
    resale: 'Historical DSCR qualifies for 10–15% down SBA 7(a) loans',
    groundUp: 'Higher equity reserves & construction contingencies',
  },
  {
    metric: 'Protected Territory',
    resale: 'Established trade-area demand & verifiable GeoJSON map',
    groundUp: 'Untested foot traffic and competitive cannibalization risk',
  },
];

const VDR_DELIVERABLES = [
  '3-Year Recast P&L Statements & SDE Add-Back Schedules',
  'Corporate Tax Returns & Trailing 12-Month POS Summaries',
  'Executed Commercial Lease, Base Rent & Renewal Options',
  'Interactive GeoJSON Protected Territory Boundary Map',
  'Turnkey Equipment, FF&E & Depreciation Asset Schedule',
  'Current FDD & Franchisor Transfer Requirement Checklist',
];

const PREQUAL_CRITERIA = [
  {
    title: 'Minimum Liquid Capital',
    val: '$100,000 – $350,000+',
    detail: 'Unencumbered cash, marketable securities, or HELOC capacity allocated for acquisition equity and working reserves.',
  },
  {
    title: 'Minimum Net Worth',
    val: '$350,000 – $1,500,000',
    detail: 'Standard net worth floor set by national Tier-1 QSR, wellness, automotive, and multi-unit franchisors.',
  },
  {
    title: 'Credit Score Benchmark',
    val: '680+ FICO Score',
    detail: 'Baseline personal credit strength required for landlord lease assignment and SBA 7(a) acquisition underwriting.',
  },
  {
    title: 'Operational Commitment',
    val: 'Owner-Operator or Area GM',
    detail: 'Readiness to complete mandatory 2–6 week corporate brand training prior to formal franchise transfer.',
  },
];

const BUYER_FAQS: FaqItem[] = [
  {
    q: 'Why acquire an operating franchise resale instead of opening a new unit?',
    a: 'Ground-up openings regularly consume 9–18 months in real estate permitting, contractor buildouts, and local hiring with zero store cash flow. Operating resales deliver established brand awareness, tenured staff, active commercial leases, and verifiable unit-level EBITDA from day one.',
  },
  {
    q: 'How does ResaleHub protect confidentiality before revealing the store address?',
    a: 'Public teasers strip exact brand names, store numbers, and street coordinates. Only registered buyers who verify acquisition capacity and sign the digital Non-Disclosure Agreement unlock the Virtual Data Room, identity, and exact GeoJSON territory.',
  },
  {
    q: 'Who covers franchisor transfer and corporate training fees?',
    a: 'National franchisors typically assess a $7,500 to $15,000 transfer fee plus certification training costs. Responsibility for these fees is explicitly structured inside your Letter of Intent (LOI)—commonly borne by the buyer or negotiated as a closing credit.',
  },
  {
    q: 'How quickly can I move from NDA execution to closing?',
    a: 'Qualified buyers with pre-arranged SBA 7(a) or liquid financing routinely review Virtual Data Room financials within 48 hours, submit a formal LOI in week two, and complete franchisor approval and escrow closing within 60 to 90 days.',
  },
];

export default function BuyersPage() {
  const { isAuthenticated } = useAuth();
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});

  const [askingPrice, setAskingPrice] = useState(850000);
  const [annualSde, setAnnualSde] = useState(265000);
  const [downPct, setDownPct] = useState(0.15);

  const downPayment = Math.round(askingPrice * downPct);
  const loanPrincipal = Math.max(askingPrice - downPayment, 0);
  const monthlyRate = 0.105 / 12;
  const monthlyPayment =
    loanPrincipal > 0
      ? (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, 120)) /
        (Math.pow(1 + monthlyRate, 120) - 1)
      : 0;
  const annualDebtService = Math.round(monthlyPayment * 12);
  const netAfterDebt = annualSde - annualDebtService;
  const cashOnCash = downPayment > 0 ? (netAfterDebt / downPayment) * 100 : 0;
  const dscr = annualDebtService > 0 ? annualSde / annualDebtService : 0;

  const scrollToKey = (key: string) => {
    const y = anchorOffsets.current[key];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y, animated: true });
  };

  return (
    <SitePage scrollRef={scrollRef} anchorOffsets={anchorOffsets}>
      <PageHeaderMobile
        title="BUYER RESALE"
        highlightWord="SERVICES"
        subtitle="Bypass ground-up permitting delays. Acquire verified, cash-flowing franchise operations with trained staff, protected GeoJSON territories, and bank-ready Virtual Data Rooms."
        bgImageUrl="/assets/images/hero-buyers-qsr.jpg"
      >
        <TouchableOpacity
          onPress={() => router.push('/#listings-grid' as never)}
          style={styles.heroPrimaryBtn}
        >
          <Text style={styles.heroBtnText}>BROWSE ACTIVE RESALES</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() =>
            isAuthenticated ? scrollToKey('acquisition-calculator') : router.push('/signup')
          }
          style={styles.heroSecondaryBtn}
        >
          <Text style={styles.heroBtnText}>
            {isAuthenticated ? 'MODEL ACQUISITION ROI' : 'VERIFY BUYER PROFILE'}
          </Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      {/* Interactive Acquisition ROI Estimator */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'acquisition-calculator')}
        style={styles.bandMist}
      >
        <Text style={styles.h2}>
          MODEL YOUR <Text style={styles.h2Emerald}>ACQUISITION ROI</Text>
        </Text>
        <Text style={styles.sub}>
          Simulate equity requirements, estimated SBA 7(a) debt service, and post-debt buyer cash flow before requesting Virtual Data Room access on a blind teaser.
        </Text>

        <View style={styles.benchmarkBox}>
          <View style={styles.rowIcon}>
            <TrendingUp size={16} color={COLORS.seal} />
            <Text style={styles.benchmarkTitle}>1.25x+ DSCR LENDER BENCHMARK</Text>
          </View>
          <Text style={styles.bodyText}>
            National SBA preferred lenders look for a Debt Service Coverage Ratio (Annual SDE / Annual Loan Payments) of 1.25x or higher to approve 10–15% down franchise transfers.
          </Text>
        </View>

        <View style={styles.miniMetricPair}>
          <View style={styles.miniMetricCell}>
            <Text style={styles.miniMetricCap}>NDA-TO-LOI SPEED</Text>
            <Text style={styles.miniMetricVal}>14 Days</Text>
          </View>
          <View style={[styles.miniMetricCell, styles.miniBorderLeft]}>
            <Text style={styles.miniMetricCap}>TYPICAL EQUITY DOWN</Text>
            <Text style={[styles.miniMetricVal, { color: COLORS.emerald }]}>10% – 15%</Text>
          </View>
        </View>

        <View style={styles.calcCard}>
          <View style={styles.calcControls}>
            <StepperRow
              label="Target Resale Asking Price"
              value={formatCurrency(askingPrice)}
              onDec={() => setAskingPrice((v) => Math.max(250000, v - 50000))}
              onInc={() => setAskingPrice((v) => Math.min(3500000, v + 50000))}
            />
            <StepperRow
              label="Verified Store Cash Flow (SDE / EBITDA)"
              value={formatCurrency(annualSde)}
              valueColor={COLORS.emerald}
              onDec={() => setAnnualSde((v) => Math.max(75000, v - 15000))}
              onInc={() => setAnnualSde((v) => Math.min(950000, v + 15000))}
            />

            <Text style={styles.controlLabel}>ACQUISITION FINANCING STRUCTURE</Text>
            <View style={styles.optCol}>
              {[
                { label: '10% Down (SBA 7a)', val: 0.1 },
                { label: '15% Down (Standard)', val: 0.15 },
                { label: '25% Down (Multi-Unit)', val: 0.25 },
              ].map((opt) => (
                <TouchableOpacity
                  key={opt.label}
                  onPress={() => setDownPct(opt.val)}
                  style={[styles.optBtn, downPct === opt.val && styles.optBtnActive]}
                >
                  <Text style={[styles.optText, downPct === opt.val && styles.optTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.darkReadout}>
            <View style={styles.readoutGrid}>
              <View style={styles.readoutCell}>
                <Text style={styles.readoutCap}>BUYER DOWN PAYMENT</Text>
                <Text style={styles.readoutVal}>{formatCurrency(downPayment)}</Text>
              </View>
              <View style={styles.readoutCell}>
                <Text style={styles.readoutCap}>NET CASH AFTER DEBT</Text>
                <Text
                  style={[
                    styles.readoutVal,
                    { color: netAfterDebt >= 0 ? COLORS.emeraldBright : '#FDA4AF' },
                  ]}
                >
                  {formatCurrency(netAfterDebt)}
                </Text>
              </View>
            </View>

            <View style={styles.readoutFooter}>
              <View>
                <Text style={styles.readoutCap}>YEAR-1 CASH-ON-CASH</Text>
                <Text style={[styles.readoutVal, { color: COLORS.gold }]}>
                  {cashOnCash.toFixed(0)}%
                </Text>
              </View>
              <View
                style={[
                  styles.dscrBadge,
                  { backgroundColor: dscr >= 1.25 ? COLORS.emeraldSoft : COLORS.sealSoft },
                ]}
              >
                <Text
                  style={[
                    styles.dscrText,
                    { color: dscr >= 1.25 ? COLORS.emerald : COLORS.seal },
                  ]}
                >
                  DSCR {dscr.toFixed(2)}x / {dscr >= 1.25 ? 'SBA Ready' : 'Adjust Equity'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/#listings-grid' as never)}
              style={styles.heroPrimaryBtn}
            >
              <Text style={styles.heroBtnText}>MATCH WITH ACTIVE RESALES</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Dark Band: Turnkey Resale vs Ground-Up Buildout */}
      <View style={styles.bandVault}>
        <Text style={styles.h2White}>
          WHY ACQUIRE A <Text style={styles.gold}>TURNKEY RESALE</Text>
        </Text>
        <Text style={styles.subVault}>
          Compare proven store-level cash flow against the multi-quarter delays and ramp uncertainty of ground-up franchise construction.
        </Text>

        <View style={styles.vaultCardList}>
          {COMPARISON_ROWS.map((row) => (
            <View key={row.metric} style={styles.compareCard}>
              <Text style={styles.compareTitle}>{row.metric}</Text>
              <View style={styles.compareLine}>
                <CheckCircle2 size={15} color={COLORS.emeraldBright} />
                <Text style={styles.compareGood}>{row.resale}</Text>
              </View>
              <View style={styles.compareLine}>
                <XCircle size={15} color={COLORS.vaultMuted} />
                <Text style={styles.compareBad}>{row.groundUp}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Step-by-Step Buyer Onboarding Guide */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'buyer-guide')}
        style={styles.bandMist}
      >
        <Text style={styles.h2}>
          THE 4-STEP BUYER <Text style={styles.h2Emerald}>ONBOARDING GUIDE</Text>
        </Text>
        <Text style={styles.sub}>
          A disciplined path from blind teaser screening to verified Virtual Data Room access and closing.
        </Text>
        <View style={styles.stack12}>
          {STEPS.map((st) => (
            <View key={st.num} style={styles.stepCard}>
              <View style={styles.stepCardTop}>
                <Text style={styles.stepNum}>{st.num}</Text>
                <Text style={styles.stepTag}>{st.tag}</Text>
              </View>
              <Text style={styles.stepTitle}>{st.title}</Text>
              <Text style={styles.bodyText}>{st.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Pre-Qualification Criteria & Data Room Packet */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'qualification')}
        style={styles.bandWhite}
      >
        <Text style={styles.h2}>
          FRANCHISOR BUYER <Text style={styles.h2Emerald}>PRE-QUALIFICATION</Text>
        </Text>
        <Text style={styles.sub}>
          Franchise transfers require direct corporate brand approval alongside seller agreement. Completing capital verification up front unlocks immediate Data Room access and priority seller review.
        </Text>

        <View style={styles.vdrPacket}>
          <View style={styles.rowIcon}>
            <Layers size={16} color={COLORS.seal} />
            <Text style={styles.benchmarkTitle}>UNLOCKED INSIDE EVERY VIRTUAL DATA ROOM</Text>
          </View>
          {VDR_DELIVERABLES.map((item) => (
            <View key={item} style={styles.rowIcon}>
              <CheckCircle2 size={14} color={COLORS.emerald} />
              <Text style={styles.vdrItemText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.qualTable}>
          <View style={styles.qualTableHeader}>
            <ShieldCheck size={16} color={COLORS.gold} />
            <Text style={styles.qualTableHeadText}>CORPORATE TRANSFER BENCHMARK</Text>
          </View>
          {PREQUAL_CRITERIA.map((c, idx) => (
            <View key={c.title} style={[styles.qualRow, idx > 0 && styles.qualBorder]}>
              <Text style={styles.qualTitle}>{c.title}</Text>
              <Text style={styles.qualVal}>{c.val}</Text>
              <Text style={styles.bodyText}>{c.detail}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Buyer FAQ & Bottom CTA Plate */}
      <View style={styles.bandMist}>
        <Text style={styles.h2}>
          BUYING A FRANCHISE RESALE <Text style={styles.h2Emerald}>FAQ</Text>
        </Text>
        <View style={{ marginTop: 14, marginBottom: 24 }}>
          <FaqAccordion items={BUYER_FAQS} />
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
              READY TO ACQUIRE A{' '}
              <Text style={styles.gold}>CASH-FLOWING FRANCHISE?</Text>
            </Text>
            <Text style={styles.plateCopy}>
              Explore active blind teasers across QSR, fitness, automotive, and home-service networks, or create your verified buyer profile in minutes.
            </Text>
            <View style={styles.plateTags}>
              <View style={styles.rowIcon}>
                <Lock size={13} color={COLORS.gold} />
                <Text style={styles.plateTagText}>NDA-Protected Deal Rooms</Text>
              </View>
              <View style={styles.rowIcon}>
                <MapPin size={13} color={COLORS.emeraldBright} />
                <Text style={[styles.plateTagText, { color: COLORS.emeraldBright }]}>
                  GeoJSON Territories
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/#listings-grid' as never)}
              style={styles.heroPrimaryBtn}
            >
              <Text style={styles.heroBtnText}>VIEW ACTIVE BLIND RESALES</Text>
              <ArrowRight size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SitePage>
  );
}

function StepperRow({
  label,
  value,
  valueColor = COLORS.ink,
  onDec,
  onInc,
}: {
  label: string;
  value: string;
  valueColor?: string;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <View style={styles.stepperWrap}>
      <View style={styles.stepperHead}>
        <Text style={styles.controlLabel}>{label}</Text>
        <Text style={[styles.stepperVal, { color: valueColor }]}>{value}</Text>
      </View>
      <View style={styles.stepperBtns}>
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
  bandWhite: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 26,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.rule,
  },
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
  benchmarkBox: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 14,
    gap: 6,
    marginBottom: 12,
  },
  benchmarkTitle: { fontSize: 11, fontWeight: '800', color: COLORS.ink, letterSpacing: 0.6 },
  miniMetricPair: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    marginBottom: 14,
  },
  miniMetricCell: { flex: 1, padding: 14 },
  miniBorderLeft: { borderLeftWidth: 1, borderLeftColor: COLORS.rule },
  miniMetricCap: { fontSize: 10, fontWeight: '800', color: COLORS.inkMuted, letterSpacing: 0.6 },
  miniMetricVal: { fontSize: 20, fontWeight: '800', color: COLORS.ink, marginTop: 3, fontVariant: ['tabular-nums'] },
  calcCard: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, overflow: 'hidden' },
  calcControls: { padding: 16, gap: 12 },
  stepperWrap: { gap: 6 },
  stepperHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  controlLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.ink, letterSpacing: 0.6, textTransform: 'uppercase' },
  stepperVal: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  stepperBtns: { flexDirection: 'row', gap: 8 },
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
  optCol: { gap: 6 },
  optBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.card,
  },
  optBtnActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  optText: { fontSize: 12, fontWeight: '700', color: COLORS.inkSoft },
  optTextActive: { color: COLORS.emeraldBright },
  darkReadout: { backgroundColor: COLORS.vault, padding: 16, borderTopWidth: 1, borderTopColor: COLORS.goldDim, gap: 14 },
  readoutGrid: { flexDirection: 'row', gap: 12 },
  readoutCell: { flex: 1 },
  readoutCap: { fontSize: 10, fontWeight: '800', color: COLORS.vaultMuted, letterSpacing: 0.6 },
  readoutVal: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', marginTop: 3, fontVariant: ['tabular-nums'] },
  readoutFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.vaultRule,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  dscrBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4 },
  dscrText: { fontSize: 11, fontWeight: '800' },
  vaultCardList: { gap: 10 },
  compareCard: {
    backgroundColor: COLORS.vaultSurface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    padding: 14,
    gap: 7,
  },
  compareTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', textTransform: 'uppercase' },
  compareLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  compareGood: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '600', flex: 1 },
  compareBad: { color: COLORS.vaultMuted, fontSize: 12.5, flex: 1 },
  stack12: { gap: 12 },
  stepCard: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 16,
    gap: 6,
  },
  stepCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepNum: { fontSize: 20, fontWeight: '800', color: COLORS.seal, fontVariant: ['tabular-nums'] },
  stepTag: { fontSize: 11, fontWeight: '800', color: COLORS.emerald, textTransform: 'uppercase' },
  stepTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase' },
  vdrPacket: {
    backgroundColor: COLORS.sealSoft,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
    borderRadius: 6,
    padding: 14,
    gap: 8,
    marginBottom: 16,
  },
  vdrItemText: { fontSize: 12.5, color: COLORS.inkSoft, flex: 1 },
  qualTable: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, overflow: 'hidden' },
  qualTableHeader: {
    backgroundColor: COLORS.vault,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qualTableHeadText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
  qualRow: { padding: 14, gap: 4 },
  qualBorder: { borderTopWidth: 1, borderTopColor: COLORS.rule },
  qualTitle: { fontSize: 11, fontWeight: '800', color: COLORS.inkMuted, textTransform: 'uppercase' },
  qualVal: { fontSize: 17, fontWeight: '800', color: COLORS.ink, fontVariant: ['tabular-nums'] },
  closingPlate: {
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
  plateTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  plateTagText: { color: COLORS.gold, fontSize: 11.5, fontWeight: '800' },
});
