import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {
  Check,
  ArrowRight,
  Download,
  TrendingUp,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/api';
import { COLORS, RADII } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';

const BUYER_GUIDES = {
  checklist: {
    filename: 'resalehub-buyer-diligence-checklist.txt',
    content:
      'RESALEHUB BUYER DILIGENCE CHECKLIST\n\nUse this as a discussion aid with qualified legal, accounting, lending, and franchise advisors. Confirm the facts and source documents for each opportunity.\n\nFINANCIAL REVIEW\n- Request available historical financial statements and tax records.\n- Reconcile reported sales, expenses, owner add-backs, and working capital.\n- Review cash flow assumptions and debt service under multiple scenarios.\n- Confirm the basis for asking price and any stated seller discretionary earnings.\n\nOPERATIONS AND SITE\n- Understand staffing, management coverage, customer concentration, and operating hours.\n- Review lease term, renewal options, assignment conditions, and occupancy costs.\n- Confirm equipment condition, maintenance requirements, and included assets.\n\nFRANCHISE AND TRANSFER\n- Review the current Franchise Disclosure Document with franchise counsel.\n- Confirm transfer requirements, training, fees, remodel obligations, and approval timing.\n- Ask how territory, customer relationships, and supplier arrangements may change.\n\nTRANSACTION READINESS\n- Confirm funding sources, lender requirements, and buyer equity needs.\n- Track diligence deadlines, LOI terms, contingencies, and escrow milestones.\n- Keep confidential information within the terms of the signed NDA.\n\nThis checklist is educational and is not legal, tax, accounting, investment, or lending advice.',
  },
  multiples: {
    filename: 'resalehub-franchise-valuation-multiples-guide.txt',
    content:
      'RESALEHUB FRANCHISE VALUATION MULTIPLES GUIDE\n\nA valuation multiple is a comparison tool, not a price promise. Franchise resale values depend on the quality and transferability of cash flow, financial records, lease terms, brand requirements, market conditions, and buyer demand.\n\nHOW TO USE A MULTIPLE\n- Identify the earnings measure used, such as seller discretionary earnings or adjusted EBITDA.\n- Confirm that the earnings period and add-backs are supported by source documents.\n- Compare opportunities with similar sectors, scale, margins, locations, and operating models.\n- Apply the multiple only to a clearly defined earnings figure.\n\nFACTORS THAT CAN AFFECT VALUE\n- Stability and verifiability of earnings and revenue.\n- Owner dependence, management depth, staffing, and customer concentration.\n- Remaining lease term, occupancy costs, and assignment conditions.\n- Franchise term, transfer approval, required training, and remodel obligations.\n- Capital expenditure needs, working capital, and local market conditions.\n\nDILIGENCE QUESTIONS\n- Are adjustments documented and repeatable?\n- Do reported earnings reconcile to tax filings and bank records?\n- What cash investment is required after closing?\n- How does a lender assess debt service and buyer equity for this transaction?\n\nNo multiple in this guide is a current market quote or a valuation opinion. Obtain independent professional advice and verify all transaction data.',
  },
} as const;

const ACQUISITION_PATH = [
  {
    step: '01 / Explore',
    title: 'Start with an anonymized teaser',
    desc: 'Compare sector, region, operating profile, and investment range while brand identity and exact location remain protected.',
  },
  {
    step: '02 / Verify',
    title: 'Create your verified buyer profile',
    desc: 'Provide acquisition criteria and buyer credentials, then confirm your funding capacity and readiness for the opportunity under review.',
  },
  {
    step: '03 / Evaluate',
    title: 'Sign the NDA and enter the Virtual Data Room',
    desc: 'After seller approval and digital NDA execution, review available financials, lease information, operating records, and other diligence materials in a gated workspace.',
  },
  {
    step: '04 / Advance',
    title: 'Submit an LOI and move toward escrow',
    desc: 'Work through an informed letter of intent, confirm diligence and financing milestones, coordinate franchisor transfer requirements, and proceed toward a definitive agreement and escrow.',
  },
];

const VDR_STAGES = [
  {
    num: '01',
    title: 'Financial performance',
    desc: 'Seller-provided historical statements and recast operating information, when available.',
  },
  {
    num: '02',
    title: 'Site and lease context',
    desc: 'Lease terms, assignment considerations, and location details shared subject to seller approval.',
  },
  {
    num: '03',
    title: 'Franchise and operating records',
    desc: 'Relevant franchise documentation, staffing and equipment details, and transfer requirements as provided.',
  },
  {
    num: '04',
    title: 'Structured follow-through',
    desc: 'Keep questions, LOI review, financing steps, and approval milestones organized as diligence advances.',
  },
];

export default function BuyersPage() {
  const { isAuthenticated } = useAuth();
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});

  const [purchasePriceText, setPurchasePriceText] = useState('1250000');
  const [equityText, setEquityText] = useState('250000');
  const [cashFlowText, setCashFlowText] = useState('300000');

  const safePrice = Math.max(0, Number(purchasePriceText.replace(/[^0-9.]/g, '')) || 0);
  const safeEquity = Math.max(0, Number(equityText.replace(/[^0-9.]/g, '')) || 0);
  const safeCashflow = Math.max(0, Number(cashFlowText.replace(/[^0-9.]/g, '')) || 0);

  const principal = Math.max(0, safePrice - safeEquity);
  const monthlyRate = 0.105 / 12;
  const numPayments = 120;
  const monthlyPayment =
    principal === 0
      ? 0
      : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -numPayments));
  const annualDebtService = monthlyPayment * 12;
  const dscr = annualDebtService > 0 ? safeCashflow / annualDebtService : 0;

  const scrollToKey = (key: string) => {
    const y = anchorOffsets.current[key];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y, animated: true });
  };

  const handleDownloadGuide = async (key: keyof typeof BUYER_GUIDES) => {
    const guide = BUYER_GUIDES[key];
    try {
      const targetFile = new File(Paths.cache, guide.filename);
      await targetFile.write(guide.content);
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(targetFile.uri, {
          mimeType: 'text/plain',
          dialogTitle: guide.filename,
        });
      } else {
        Alert.alert('Guide Saved', `Saved to cache: ${guide.filename}`);
      }
    } catch (err) {
      Alert.alert(
        'Export Unavailable',
        err instanceof Error ? err.message : 'Unable to export buyer guide.'
      );
    }
  };

  return (
    <SitePage scrollRef={scrollRef} anchorOffsets={anchorOffsets}>
      <PageHeaderMobile
        eyebrow="For qualified acquirers · A clearer path to ownership"
        title="Find the right franchise resale,"
        highlightWord="with confidence"
        subtitle="Explore operating franchise opportunities without exposing your search or the seller's business. ResaleHub brings buyer verification, financing estimates, confidential diligence, and transaction milestones into one guided process."
        bgImageUrl="/assets/images/hero-buyers-qsr.jpg"
      >
        <TouchableOpacity
          onPress={() => router.push('/#listings-grid' as never)}
          style={styles.amberBtn}
        >
          <Text style={styles.amberBtnText}>Explore blind listings</Text>
          <ArrowRight size={15} color={COLORS.vault} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => scrollToKey('buyer-tools')}
          style={styles.glassBtn}
        >
          <Text style={styles.glassBtnText}>Review buyer tools</Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      {/* Workspace Card in Dark Hero Tail */}
      <View style={styles.heroWorkspaceBand}>
        <View style={styles.workspaceCard}>
          <View style={styles.workspaceCardHead}>
            <View>
              <Text style={styles.wsEyebrow}>Your acquisition workspace</Text>
              <Text style={styles.wsTitle}>A search built around readiness</Text>
            </View>
            <View style={styles.wsDot} />
          </View>

          <View style={styles.wsList}>
            {[
              {
                num: '01',
                title: 'Set your acquisition criteria',
                desc: 'Clarify capital, sector, geography, and operating goals.',
              },
              {
                num: '02',
                title: 'Verify buyer readiness',
                desc: 'Build a credible profile before requesting protected details.',
              },
              {
                num: '03',
                title: 'Evaluate behind the NDA',
                desc: 'Review diligence materials in a gated Virtual Data Room.',
              },
            ].map((item) => (
              <View key={item.num} style={styles.wsStep}>
                <Text style={styles.wsNum}>{item.num}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.wsStepTitle}>{item.title}</Text>
                  <Text style={styles.wsStepDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.wsFooter}>
            <View style={styles.emeraldDot} />
            <Text style={styles.wsFooterText}>Confidentiality stays central at every stage</Text>
          </View>
        </View>
      </View>

      {/* 2. SBA 7(a) Calculator & Readiness Checklist */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'buyer-tools')}
        style={styles.bandStone}
      >
        <Text style={styles.eyebrow}>Acquisition tools</Text>
        <Text style={styles.h2}>
          Pressure-test the numbers{' '}
          <Text style={styles.h2Amber}>before you pursue a deal</Text>
        </Text>
        <Text style={styles.lead}>
          Use an illustrative SBA 7(a) payment estimate and debt service coverage ratio to frame a
          conversation with your lender. A calculator is a planning aid, not a financing decision or
          lending offer.
        </Text>

        <View style={styles.calcCard}>
          <View style={styles.calcTop}>
            <Text style={styles.eyebrow}>Planning estimate</Text>
            <View style={styles.estimateBadge}>
              <Text style={styles.estimateBadgeText}>Estimate only</Text>
            </View>
          </View>
          <Text style={styles.cardHeading}>SBA 7(a) and DSCR calculator</Text>
          <Text style={styles.cardSub}>
            Illustration assumes a 10-year term and 10.5% annual interest. Actual eligibility, rate,
            term, fees, and loan structure vary by lender and transaction.
          </Text>

          <View style={styles.inputStack}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Purchase price</Text>
              <View style={styles.currencyBox}>
                <Text style={styles.currencyPrefix}>$</Text>
                <TextInput
                  value={purchasePriceText}
                  onChangeText={setPurchasePriceText}
                  keyboardType="numeric"
                  style={styles.currencyInput}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Buyer equity contribution</Text>
              <View style={styles.currencyBox}>
                <Text style={styles.currencyPrefix}>$</Text>
                <TextInput
                  value={equityText}
                  onChangeText={setEquityText}
                  keyboardType="numeric"
                  style={styles.currencyInput}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Estimated annual cash flow available for debt service
              </Text>
              <View style={styles.currencyBox}>
                <Text style={styles.currencyPrefix}>$</Text>
                <TextInput
                  value={cashFlowText}
                  onChangeText={setCashFlowText}
                  keyboardType="numeric"
                  style={styles.currencyInput}
                />
              </View>
            </View>
          </View>

          <View style={styles.outputGrid}>
            <View style={styles.outputCell}>
              <Text style={styles.outputLabel}>Illustrative loan</Text>
              <Text style={styles.outputVal}>{formatCurrency(principal)}</Text>
            </View>
            <View style={styles.outputCell}>
              <Text style={styles.outputLabel}>Monthly payment</Text>
              <Text style={styles.outputVal}>{formatCurrency(monthlyPayment)}</Text>
            </View>
            <View style={styles.outputCell}>
              <Text style={styles.outputLabel}>Estimated DSCR</Text>
              <Text style={[styles.outputVal, { color: COLORS.seal }]}>{dscr.toFixed(2)}x</Text>
            </View>
          </View>

          <Text style={styles.footnote}>
            DSCR is estimated annual cash flow divided by annual principal and interest payments shown
            here. Lenders may calculate cash flow and debt service differently.
          </Text>
        </View>

        <View style={styles.darkCard}>
          <Text style={styles.wsEyebrowGold}>Before you request a data room</Text>
          <Text style={styles.darkHeading}>
            A strong buyer profile makes the search more useful.
          </Text>
          <Text style={styles.darkBody}>
            Share your intended investment range, available liquidity, acquisition experience, and
            preferred markets. A completed profile helps sellers assess fit without disclosing
            sensitive details to unverified parties.
          </Text>

          <View style={styles.darkDivider}>
            <Text style={styles.darkMiniLabel}>Buyer readiness checklist</Text>
            <View style={styles.checkList}>
              {[
                'Documented liquid capital and funding plan',
                'Clear operating role and acquisition criteria',
                'Readiness to complete diligence and franchisor review',
              ].map((item) => (
                <View key={item} style={styles.checkRow}>
                  <Check size={15} color={COLORS.goldBright} />
                  <Text style={styles.darkCheckText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.darkBottomRow}>
            <Text style={styles.darkStepTag}>Step 02 · Pre-NDA Screening</Text>
            <TouchableOpacity
              onPress={() =>
                router.push((isAuthenticated ? '/#listings-grid' : '/signup') as never)
              }
              style={styles.textArrowRow}
            >
              <Text style={styles.amberLinkText}>
                {isAuthenticated ? 'Open active opportunities' : 'Create buyer profile'}
              </Text>
              <ArrowRight size={14} color={COLORS.goldInk} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 3. Acquisition Path */}
      <View style={styles.bandWhite}>
        <Text style={styles.eyebrow}>Your acquisition path</Text>
        <Text style={styles.h2}>
          From blind teaser <Text style={styles.h2Amber}>to escrow</Text>
        </Text>
        <Text style={styles.lead}>
          A practical four-step onboarding guide for qualified acquirers. Progress at a considered
          pace, with access to sensitive seller information reserved for verified buyers who have
          signed the required NDA.
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/#listings-grid' as never)}
          style={styles.outlinePillBtn}
        >
          <Text style={styles.outlinePillText}>Browse available opportunities</Text>
          <ArrowRight size={14} color={COLORS.ink} />
        </TouchableOpacity>

        <View style={styles.listDivider}>
          {ACQUISITION_PATH.map((item) => (
            <View key={item.step} style={styles.listRow}>
              <Text style={styles.stepCode}>{item.step}</Text>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowBody}>{item.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 4. Protected Diligence & Gated VDR */}
      <View style={styles.bandStone}>
        <Text style={styles.eyebrow}>Protected diligence</Text>
        <Text style={styles.h2}>
          Evaluate the operation, <Text style={styles.h2Amber}>not just the teaser</Text>
        </Text>
        <Text style={styles.lead}>
          A blind listing is an introduction, not a substitute for diligence. Once access is
          approved, the Virtual Data Room organizes seller-provided materials so buyers and their
          professional advisors can examine the opportunity with the right context.
        </Text>

        <View style={styles.amberNoteCard}>
          <Text style={styles.eyebrow}>Keep in mind</Text>
          <Text style={styles.amberNoteText}>
            Financials and listing summaries should be independently reviewed with legal,
            accounting, lending, and franchise advisors before any purchase commitment.
          </Text>
        </View>

        <View style={styles.vdrSheet}>
          <View style={styles.vdrSheetTop}>
            <Text style={styles.wsEyebrowGold}>Gated Virtual Data Room</Text>
            <Text style={styles.vdrSheetTitle}>Materials unlock in the right order</Text>
            <View style={styles.approvedBadge}>
              <View style={styles.emeraldDot} />
              <Text style={styles.approvedText}>Approved buyer access</Text>
            </View>
          </View>

          <View style={styles.vdrRows}>
            {VDR_STAGES.map((st, idx) => (
              <View key={st.num} style={[styles.vdrItemRow, idx > 0 && styles.rowTopBorder]}>
                <Text style={styles.vdrItemNum}>{st.num}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vdrItemTitle}>{st.title}</Text>
                  <Text style={styles.vdrItemDesc}>{st.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.vdrSheetFoot}>
            <Text style={styles.footnote}>
              Access is subject to buyer verification, seller authorization, and executed
              confidentiality terms. Materials and timing vary by listing.
            </Text>
          </View>
        </View>
      </View>

      {/* 5. Buyer Library & First Step */}
      <View style={styles.bandWhite}>
        <Text style={styles.eyebrow}>Buyer library</Text>
        <Text style={styles.h2}>
          Make the next step <Text style={styles.h2Amber}>an informed one</Text>
        </Text>
        <Text style={styles.lead}>
          Get practical reference material for evaluating an operating franchise resale. Download
          concise buyer guides and a valuation multiples report to support your early diligence
          conversations.
        </Text>

        <View style={styles.stack10}>
          <TouchableOpacity
            onPress={() => handleDownloadGuide('checklist')}
            style={styles.darkPillBtnFull}
          >
            <Download size={15} color="#FFFFFF" />
            <Text style={styles.darkPillBtnText}>Download diligence checklist</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDownloadGuide('multiples')}
            style={styles.outlinePillBtnFull}
          >
            <TrendingUp size={15} color={COLORS.ink} />
            <Text style={styles.outlinePillText}>Download valuation multiples report</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.footnote, { marginTop: 12 }]}>
          Reference materials are educational and do not constitute a valuation, investment, legal,
          tax, or lending opinion. Multiples vary by business and transaction.
        </Text>

        <View style={[styles.darkCard, { marginTop: 24 }]}>
          <Text style={styles.wsEyebrowGold}>Take the first step</Text>
          <Text style={styles.darkHeading}>Build a verified buyer profile.</Text>
          <Text style={styles.darkBody}>
            Tell us what you are looking to acquire and how you plan to fund it. A verified profile
            helps match your criteria to confidential opportunities and gives sellers a clearer view
            of buyer readiness.
          </Text>
          <View style={styles.darkDivider}>
            <TouchableOpacity
              onPress={() =>
                router.push((isAuthenticated ? '/#listings-grid' : '/signup') as never)
              }
              style={styles.amberBtn}
            >
              <Text style={styles.amberBtnText}>
                {isAuthenticated ? 'Browse current blind listings' : 'Create a verified buyer profile'}
              </Text>
              <ArrowRight size={15} color={COLORS.vault} />
            </TouchableOpacity>
          </View>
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
  amberBtnText: {
    color: COLORS.vault,
    fontSize: 14,
    fontWeight: '700',
  },
  glassBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADII.pill,
    paddingHorizontal: 20,
    paddingVertical: 13,
    alignItems: 'center',
  },
  glassBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  heroWorkspaceBand: {
    backgroundColor: COLORS.vault,
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  workspaceCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    padding: 20,
  },
  workspaceCardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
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
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: COLORS.goldInk,
  },
  wsTitle: {
    marginTop: 5,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  wsDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    backgroundColor: COLORS.gold,
  },
  wsList: {
    marginTop: 14,
    gap: 10,
  },
  wsStep: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(2, 6, 23, 0.7)',
    padding: 14,
  },
  wsNum: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.goldInk,
  },
  wsStepTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  wsStepDesc: {
    marginTop: 3,
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 19,
  },
  wsFooter: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emeraldDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: COLORS.emeraldBright,
  },
  wsFooterText: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  bandStone: {
    backgroundColor: COLORS.mist,
    paddingHorizontal: 18,
    paddingVertical: 32,
  },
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
    letterSpacing: 1.6,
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
  h2Amber: {
    color: '#D97706',
  },
  lead: {
    marginTop: 12,
    fontSize: 14.5,
    color: COLORS.inkSoft,
    lineHeight: 22,
  },
  calcCard: {
    marginTop: 22,
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 20,
  },
  calcTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  estimateBadge: {
    borderRadius: RADII.pill,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  estimateBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#92400E',
  },
  cardHeading: {
    marginTop: 8,
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.ink,
  },
  cardSub: {
    marginTop: 6,
    fontSize: 13.5,
    color: COLORS.inkSoft,
    lineHeight: 20,
  },
  inputStack: {
    marginTop: 18,
    gap: 14,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#334155',
  },
  currencyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    paddingHorizontal: 12,
  },
  currencyPrefix: {
    color: '#94A3B8',
    fontSize: 15,
    fontWeight: '600',
  },
  currencyInput: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 11,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.ink,
  },
  outputGrid: {
    marginTop: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    overflow: 'hidden',
  },
  outputCell: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.rule,
  },
  outputLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.inkMuted,
  },
  outputVal: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink,
  },
  footnote: {
    marginTop: 12,
    fontSize: 12,
    color: COLORS.inkMuted,
    lineHeight: 18,
  },
  darkCard: {
    marginTop: 18,
    backgroundColor: COLORS.vault,
    borderRadius: RADII.card,
    padding: 22,
    gap: 12,
  },
  darkHeading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 28,
  },
  darkBody: {
    fontSize: 14,
    color: '#CBD5E1',
    lineHeight: 21,
  },
  darkDivider: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  darkMiniLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#94A3B8',
    marginBottom: 10,
  },
  checkList: {
    gap: 10,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  darkCheckText: {
    flex: 1,
    fontSize: 13.5,
    color: '#E2E8F0',
    lineHeight: 19,
  },
  darkBottomRow: {
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    gap: 8,
  },
  darkStepTag: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#94A3B8',
  },
  textArrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  amberLinkText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.goldInk,
  },
  outlinePillBtn: {
    marginTop: 16,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  outlinePillBtnFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 18,
    paddingVertical: 13,
  },
  outlinePillText: {
    color: COLORS.ink,
    fontSize: 13.5,
    fontWeight: '600',
  },
  listDivider: {
    marginTop: 22,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.rule,
  },
  listRow: {
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.rule,
  },
  stepCode: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.seal,
  },
  rowTitle: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
  },
  rowBody: {
    marginTop: 6,
    fontSize: 14,
    color: COLORS.inkSoft,
    lineHeight: 21,
  },
  amberNoteCard: {
    marginTop: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#FDE68A',
    backgroundColor: '#FFFBEB',
    padding: 18,
  },
  amberNoteText: {
    marginTop: 6,
    fontSize: 13.5,
    color: '#334155',
    lineHeight: 20,
  },
  vdrSheet: {
    marginTop: 18,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.card,
    overflow: 'hidden',
  },
  vdrSheetTop: {
    backgroundColor: COLORS.vault,
    padding: 20,
    gap: 8,
  },
  vdrSheetTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  approvedBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 4,
  },
  approvedText: {
    color: '#6EE7B7',
    fontSize: 12,
    fontWeight: '600',
  },
  vdrRows: {
    paddingHorizontal: 20,
  },
  vdrItemRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 16,
  },
  rowTopBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
  },
  vdrItemNum: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.seal,
    marginTop: 2,
  },
  vdrItemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  vdrItemDesc: {
    marginTop: 4,
    fontSize: 13.5,
    color: COLORS.inkSoft,
    lineHeight: 20,
  },
  vdrSheetFoot: {
    borderTopWidth: 1,
    borderTopColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  stack10: {
    marginTop: 18,
    gap: 10,
  },
  darkPillBtnFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.vault,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  darkPillBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
