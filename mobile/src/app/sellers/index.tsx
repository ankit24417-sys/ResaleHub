import React, { useRef, useState } from 'react';
import { View, Text, Image, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { formatCurrency } from '@/lib/api';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { COLORS, RADII } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';
import { FaqAccordion, FaqItem } from '@/components/FaqAccordion';

const SELLER_FAQS: FaqItem[] = [
  {
    q: 'How is my franchise resale value estimated?',
    a: 'The SDE estimator provides an initial planning range using seller discretionary earnings and relevant business context such as lease terms, franchise obligations, owner dependence and operating history. It is not a formal appraisal or a promise of sale price.',
  },
  {
    q: 'How do you keep my sale confidential?',
    a: 'Public blind teasers omit identifying brand, location, people and detailed financial information. Further details are shared in stages with qualified buyers following the required verification and NDA process.',
  },
  {
    q: 'Do I need every document ready before speaking with an advisor?',
    a: 'No. An initial conversation can help identify the records to gather, including financial statements, tax returns, lease details and franchise documents. Your advisor can help outline a preparation sequence.',
  },
  {
    q: 'Does the 90-day roadmap guarantee a sale?',
    a: 'No. It is a structured planning framework, not a guarantee. Timing depends on buyer interest, diligence, financing, lease discussions and any required franchisor review or approval.',
  },
];

const VALUATION_FACTORS = [
  { title: 'Normalized SDE and add-backs', tag: 'EARNINGS' },
  { title: 'Lease term and occupancy cost', tag: 'LOCATION' },
  { title: 'Franchise term and transfer requirements', tag: 'SYSTEM' },
  { title: 'Staff stability and owner dependence', tag: 'OPERATIONS' },
];

const STUDIO_STEPS = [
  { num: '01', title: 'Business profile', desc: 'Outline units, sector, tenure and operating model.' },
  { num: '02', title: 'Financial picture', desc: 'Organize earnings, add-backs and supporting records.' },
  { num: '03', title: 'Value and positioning', desc: 'Review valuation context and buyer-facing strengths.' },
  { num: '04', title: 'Privacy review', desc: 'Remove details that could identify your location or brand.' },
  { num: '05', title: 'Final approval', desc: 'Confirm the blind teaser before qualified buyers can see it.' },
];

const ROADMAP_PHASES = [
  {
    phase: 'Days 01–30',
    stage: 'Prepare',
    headline: 'Build a solid foundation',
    desc: 'Review SDE and supporting records, identify diligence gaps, assemble your operating story and approve a carefully redacted blind teaser.',
  },
  {
    phase: 'Days 31–60',
    stage: 'Qualify',
    headline: 'Protect your time and information',
    desc: 'Review buyer fit, verify readiness, coordinate NDA execution and decide which information is appropriate to release into the data room.',
  },
  {
    phase: 'Days 61–90',
    stage: 'Negotiate',
    headline: 'Compare terms and plan next steps',
    desc: 'Assess offers, negotiate key terms, coordinate LOI diligence and map out financing, lease and franchisor transfer requirements.',
  },
];

export default function SellersPage() {
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});

  const [cashFlow, setCashFlow] = useState(320000);
  const [multiplier, setMultiplier] = useState(3.2);

  const estLow = Math.round(cashFlow * (multiplier - 0.3));
  const estHigh = Math.round(cashFlow * (multiplier + 0.4));
  const averageVal = Math.round(cashFlow * multiplier);

  const scrollToKey = (key: string) => {
    const y = anchorOffsets.current[key];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y, animated: true });
  };

  return (
    <SitePage scrollRef={scrollRef} anchorOffsets={anchorOffsets}>
      {/* 1. Dark Photographic Hero */}
      <PageHeaderMobile
        eyebrow="Seller services · Confidential by design"
        title="Plan your franchise exit with"
        highlightWord="control and discretion"
        subtitle="A clear valuation, protected listing and structured buyer process can help you move toward a sale without putting your team, customers or franchisor relationship in the spotlight."
        bgImageUrl="/assets/images/hero-sellers-room.jpg"
      >
        <TouchableOpacity
          onPress={() =>
            Linking.openURL('mailto:advisor@resalehub.com?subject=Confidential%20franchise%20valuation')
          }
          style={styles.amberBtn}
        >
          <Text style={styles.amberBtnText}>Request a confidential valuation</Text>
          <ArrowRight size={15} color={COLORS.vault} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => scrollToKey('exit-roadmap')}
          style={styles.glassBtn}
        >
          <Text style={styles.glassBtnText}>See the 90-day roadmap</Text>
        </TouchableOpacity>
        <Text style={styles.heroFootnote}>
          Private conversation · No public listing · No obligation
        </Text>
      </PageHeaderMobile>

      {/* Seller Desk Card */}
      <View style={styles.darkDeskBand}>
        <View style={styles.deskCard}>
          <Text style={styles.wsEyebrow}>Seller desk</Text>
          <Text style={styles.deskHeading}>A measured path to market</Text>
          <View style={styles.deskList}>
            {[
              { num: '01', title: 'Understand value', desc: 'Benchmark SDE with the context behind your numbers.' },
              { num: '02', title: 'Prepare discreetly', desc: 'Build a blind teaser that protects sensitive details.' },
              { num: '03', title: 'Engage qualified buyers', desc: 'Screen interest before sharing confidential materials.' },
              { num: '04', title: 'Move through offers', desc: 'Compare terms and keep LOI review organized.' },
            ].map((item) => (
              <View key={item.num} style={styles.deskRow}>
                <Text style={styles.deskNum}>{item.num}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.deskRowTitle}>{item.title}</Text>
                  <Text style={styles.deskRowDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.amberNotice}>
            <Text style={styles.amberNoticeText}>
              Your identity and exact location stay out of public-facing listing materials.
            </Text>
          </View>
        </View>
      </View>

      {/* 2. Valuation Lens & Seller Studio */}
      <View style={styles.bandStone}>
        <Text style={styles.eyebrow}>Prepare the right story</Text>
        <Text style={styles.h2}>
          Start with a credible view of <Text style={styles.h2Amber}>value</Text>
        </Text>
        <Text style={styles.lead}>
          The SDE resale valuation estimator gives you a grounded starting point for a conversation
          about price. It considers seller discretionary earnings alongside the operating details
          that can change how buyers view a business.
        </Text>

        {/* Interactive SDE Quick Estimator */}
        <View style={styles.card}>
          <Text style={styles.eyebrow}>Interactive estimator</Text>
          <Text style={styles.cardTitle}>Quick SDE valuation model</Text>
          <View style={styles.stepperRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepperLabel}>Annual Cash Flow (SDE)</Text>
              <Text style={styles.stepperVal}>{formatCurrency(cashFlow)}</Text>
            </View>
            <View style={styles.stepBtns}>
              <TouchableOpacity
                onPress={() => setCashFlow((v) => Math.max(80000, v - 25000))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCashFlow((v) => Math.min(2000000, v + 25000))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.stepperRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepperLabel}>Industry Multiple</Text>
              <Text style={styles.stepperVal}>{multiplier.toFixed(1)}x SDE</Text>
            </View>
            <View style={styles.stepBtns}>
              <TouchableOpacity
                onPress={() => setMultiplier((v) => Math.max(2.0, Number((v - 0.2).toFixed(1))))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setMultiplier((v) => Math.min(5.0, Number((v + 0.2).toFixed(1))))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.valDarkBox}>
            <Text style={styles.wsEyebrowGold}>Planning valuation range</Text>
            <Text style={styles.valHeadline}>{formatCurrency(averageVal)}</Text>
            <Text style={styles.valRange}>
              Range: {formatCurrency(estLow)} – {formatCurrency(estHigh)}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.eyebrow}>Valuation lens</Text>
          <View style={styles.factorList}>
            {VALUATION_FACTORS.map((f, idx) => (
              <View key={f.title} style={[styles.factorRow, idx > 0 && styles.factorBorder]}>
                <Text style={styles.factorTitle}>{f.title}</Text>
                <Text style={styles.factorTag}>{f.tag}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.footnote}>
            An estimator is a planning tool, not an appraisal or guarantee of sale price. Final
            value depends on buyer diligence, deal structure and market conditions.
          </Text>
        </View>

        {/* Studio Card */}
        <View style={styles.studioCard}>
          <View style={styles.studioImgWrap}>
            <Image
              source={resolveMobileImageSource('/assets/images/hero-sellers-studio.jpg')}
              style={styles.studioImg}
              resizeMode="cover"
            />
            <View style={styles.studioScrim} />
            <Text style={styles.studioImgLabel}>Seller Listing Studio · 01 — 05</Text>
          </View>
          <View style={styles.studioBody}>
            <Text style={styles.cardTitle}>A five-step listing, built with care</Text>
            <Text style={styles.lead}>
              Move from initial business details to a market-ready blind teaser, with control over
              what gets shared and when.
            </Text>
            <View style={styles.studioSteps}>
              {STUDIO_STEPS.map((s) => (
                <View key={s.num} style={styles.studioStepRow}>
                  <Text style={styles.stepNumAmber}>{s.num}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.studioStepTitle}>{s.title}</Text>
                    <Text style={styles.studioStepDesc}>{s.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
            <TouchableOpacity
              onPress={() => router.push('/seller/create' as never)}
              style={styles.darkPillBtn}
            >
              <Text style={styles.darkPillBtnText}>Launch Studio</Text>
              <ArrowRight size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.privacyDarkCard}>
          <Text style={styles.wsEyebrowGold}>Privacy shields</Text>
          <Text style={styles.deskHeading}>Four details stay protected</Text>
          {[
            { num: '01', text: 'No franchise brand marks or identifying logos.' },
            { num: '02', text: 'No street address, unit number or exact coordinates.' },
            { num: '03', text: 'No seller, staff or customer identities.' },
            { num: '04', text: 'No detailed financials before verification and NDA.' },
          ].map((p) => (
            <View key={p.num} style={styles.privacyRow}>
              <Text style={styles.stepNumAmber}>{p.num}</Text>
              <Text style={styles.privacyText}>{p.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.amberAccessCard}>
          <Text style={styles.eyebrow}>Access by design</Text>
          <Text style={styles.cardTitle}>Disclosure happens in stages</Text>
          <Text style={styles.lead}>
            Public-facing materials stay intentionally broad. More sensitive records are reserved for
            verified buyers who have completed the required NDA steps.
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/resources' as never)}
            style={styles.textArrowRow}
          >
            <Text style={styles.sealLinkText}>Review confidentiality standards</Text>
            <ArrowRight size={14} color={COLORS.seal} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 3. 90-Day Exit Roadmap + LOI Console */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'exit-roadmap')}
        style={styles.bandWhite}
      >
        <Text style={styles.eyebrow}>From preparation to offer</Text>
        <Text style={styles.h2}>
          A structured 90-day <Text style={styles.h2Amber}>exit roadmap</Text>
        </Text>
        <Text style={styles.lead}>
          A practical sequence to prepare your business, engage qualified interest and keep a
          potential transaction moving. Timing varies with diligence, financing and franchisor
          approvals.
        </Text>

        <View style={styles.roadmapList}>
          {ROADMAP_PHASES.map((rp) => (
            <View key={rp.phase} style={styles.roadmapCard}>
              <Text style={styles.eyebrow}>{rp.phase}</Text>
              <Text style={styles.cardTitle}>{rp.stage}</Text>
              <Text style={styles.roadmapSub}>{rp.headline}</Text>
              <Text style={styles.lead}>{rp.desc}</Text>
            </View>
          ))}
        </View>

        <View style={styles.loiDarkAside}>
          <Text style={styles.wsEyebrowGold}>Purchase offers and LOI console</Text>
          <Text style={styles.deskHeading}>Compare the whole deal</Text>
          <Text style={styles.deskRowDesc}>
            A headline number is only part of an offer. Keep buyer proposals and LOI details
            organized to make differences easier to review.
          </Text>
          <View style={styles.loiRows}>
            {[
              ['Purchase price and structure', 'TERMS'],
              ['Financing, deposit and contingencies', 'CAPITAL'],
              ['Diligence dates and exclusivity period', 'TIMING'],
              ['Lease, training and franchisor approval', 'TRANSFER'],
            ].map(([label, tag]) => (
              <View key={label} style={styles.loiRow}>
                <Text style={styles.loiLabel}>{label}</Text>
                <Text style={styles.loiTag}>{tag}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity
            onPress={() => router.push('/seller/offers' as never)}
            style={styles.textArrowRow}
          >
            <Text style={styles.amberLinkText}>Open Purchase Offers &amp; LOI Console</Text>
            <ArrowRight size={14} color={COLORS.goldInk} />
          </TouchableOpacity>
          <Text style={styles.loiDisclaimer}>
            ResaleHub helps keep the process organized. Consult your legal, tax and financial
            advisors before accepting an offer or signing an LOI.
          </Text>
        </View>
      </View>

      {/* 4. Seller FAQ + Closing CTA */}
      <View style={styles.bandStone}>
        <Text style={styles.eyebrow}>Seller questions</Text>
        <Text style={styles.h2}>
          A more informed <Text style={styles.h2Amber}>first step</Text>
        </Text>
        <Text style={styles.lead}>
          Selling a franchise is a significant decision. Start with the questions owners ask when
          weighing a confidential sale.
        </Text>

        <View style={{ marginTop: 18 }}>
          <FaqAccordion items={SELLER_FAQS} />
        </View>

        <View style={styles.closingDark}>
          <Text style={styles.wsEyebrowGold}>A private conversation, on your terms</Text>
          <Text style={styles.deskHeading}>Find out what a thoughtful exit could look like.</Text>
          <Text style={styles.deskRowDesc}>
            Request a confidential valuation conversation with the ResaleHub seller desk. No public
            listing is created by reaching out.
          </Text>
          <TouchableOpacity
            onPress={() =>
              Linking.openURL('mailto:advisor@resalehub.com?subject=Confidential%20franchise%20valuation')
            }
            style={styles.amberBtn}
          >
            <Text style={styles.amberBtnText}>Request a confidential valuation</Text>
            <ArrowRight size={15} color={COLORS.vault} />
          </TouchableOpacity>
        </View>
      </View>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  amberBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.gold,
    borderRadius: RADII.pill,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  amberBtnText: { color: COLORS.vault, fontSize: 14, fontWeight: '700' },
  glassBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADII.pill,
    paddingHorizontal: 20,
    paddingVertical: 13,
    alignItems: 'center',
  },
  glassBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  heroFootnote: {
    marginTop: 6,
    fontSize: 11,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  darkDeskBand: {
    backgroundColor: COLORS.vault,
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  deskCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    padding: 20,
  },
  wsEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: '#94A3B8',
  },
  wsEyebrowGold: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: COLORS.goldInk,
  },
  deskHeading: { marginTop: 6, fontSize: 21, fontWeight: '700', color: '#FFFFFF' },
  deskList: { marginTop: 16, gap: 14 },
  deskRow: { flexDirection: 'row', gap: 12 },
  deskNum: { fontSize: 13, fontWeight: '700', color: COLORS.goldInk },
  deskRowTitle: { fontSize: 14.5, fontWeight: '600', color: '#FFFFFF' },
  deskRowDesc: { marginTop: 2, fontSize: 13.5, color: '#94A3B8', lineHeight: 20 },
  amberNotice: {
    marginTop: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.22)',
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    padding: 14,
  },
  amberNoticeText: { fontSize: 13.5, color: '#E2E8F0', lineHeight: 20 },
  bandStone: { backgroundColor: COLORS.mist, paddingHorizontal: 18, paddingVertical: 32 },
  bandWhite: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.rule,
    paddingHorizontal: 18,
    paddingVertical: 32,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: COLORS.seal,
  },
  h2: {
    marginTop: 10,
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.ink,
    lineHeight: 33,
    letterSpacing: -0.6,
  },
  h2Amber: { color: '#D97706' },
  lead: { marginTop: 10, fontSize: 14, color: COLORS.inkSoft, lineHeight: 21 },
  card: {
    marginTop: 18,
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 20,
  },
  cardTitle: { marginTop: 6, fontSize: 20, fontWeight: '700', color: COLORS.ink },
  stepperRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.ruleMuted,
  },
  stepperLabel: { fontSize: 12, color: COLORS.inkMuted, fontWeight: '600' },
  stepperVal: { marginTop: 2, fontSize: 17, fontWeight: '700', color: COLORS.ink },
  stepBtns: { flexDirection: 'row', gap: 8 },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  valDarkBox: {
    marginTop: 16,
    borderRadius: 18,
    backgroundColor: COLORS.vault,
    padding: 18,
  },
  valHeadline: { marginTop: 6, fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  valRange: { marginTop: 4, fontSize: 13, color: COLORS.goldInk, fontWeight: '600' },
  factorList: { marginTop: 12 },
  factorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 10,
  },
  factorBorder: { borderTopWidth: 1, borderTopColor: COLORS.rule },
  factorTitle: { flex: 1, fontSize: 14, color: '#334155', fontWeight: '500' },
  factorTag: { fontSize: 11, fontWeight: '700', color: COLORS.seal },
  footnote: { marginTop: 12, fontSize: 12, color: COLORS.inkMuted, lineHeight: 18 },
  studioCard: {
    marginTop: 18,
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  studioImgWrap: { height: 190, position: 'relative' },
  studioImg: { width: '100%', height: '100%' },
  studioScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(2, 6, 23, 0.5)',
  },
  studioImgLabel: {
    position: 'absolute',
    bottom: 14,
    left: 18,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: COLORS.goldInk,
  },
  studioBody: { padding: 20 },
  studioSteps: { marginTop: 16, gap: 12 },
  studioStepRow: {
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.rule,
    paddingTop: 12,
  },
  stepNumAmber: { fontSize: 13, fontWeight: '700', color: '#D97706' },
  studioStepTitle: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  studioStepDesc: { marginTop: 3, fontSize: 13.5, color: COLORS.inkMuted, lineHeight: 19 },
  darkPillBtn: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.vault,
    paddingVertical: 14,
  },
  darkPillBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  privacyDarkCard: {
    marginTop: 18,
    backgroundColor: COLORS.vault,
    borderRadius: RADII.card,
    padding: 22,
    gap: 12,
  },
  privacyRow: { flexDirection: 'row', gap: 12 },
  privacyText: { flex: 1, fontSize: 13.5, color: '#CBD5E1', lineHeight: 20 },
  amberAccessCard: {
    marginTop: 18,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: '#FDE68A',
    backgroundColor: '#FFFBEB',
    padding: 22,
  },
  textArrowRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sealLinkText: { fontSize: 13.5, fontWeight: '700', color: COLORS.seal },
  amberLinkText: { fontSize: 13.5, fontWeight: '700', color: COLORS.goldInk },
  roadmapList: { marginTop: 18, gap: 12 },
  roadmapCard: {
    backgroundColor: COLORS.mist,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 20,
  },
  roadmapSub: { marginTop: 10, fontSize: 15, fontWeight: '600', color: COLORS.ink },
  loiDarkAside: {
    marginTop: 18,
    backgroundColor: COLORS.vault,
    borderRadius: RADII.card,
    padding: 22,
    gap: 10,
  },
  loiRows: { marginTop: 6 },
  loiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    gap: 10,
  },
  loiLabel: { flex: 1, fontSize: 13.5, color: '#CBD5E1' },
  loiTag: { fontSize: 11, fontWeight: '700', color: COLORS.goldInk },
  loiDisclaimer: { marginTop: 8, fontSize: 12.5, color: '#94A3B8', lineHeight: 19 },
  closingDark: {
    marginTop: 24,
    backgroundColor: COLORS.vault,
    borderRadius: RADII.card,
    padding: 24,
    gap: 12,
  },
});
