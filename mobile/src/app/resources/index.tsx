import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { Download, Lock, CheckCircle2 } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { downloadAndOpenPdf } from '@/lib/api';
import { COLORS, RADII } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';
import { FaqAccordion, FaqItem } from '@/components/FaqAccordion';

const GUIDES = [
  {
    id: 'valuation-report',
    title: '2026 North American Franchise Resale Multiples Report',
    category: 'M&A Market Valuation',
    desc: 'Comprehensive analysis of 650+ franchise transactions across QSR, fitness, auto, and home services. Multiple benchmarks by brand tier and geographic region.',
    size: '4.8 MB PDF',
    reads: '1,420 Downloads',
  },
  {
    id: 'due-diligence-playbook',
    title: 'Institutional Franchise Buyer Due Diligence Playbook',
    category: 'Buyer Guide',
    desc: 'The essential 45-point audit checklist covering P&L normalization, POS transaction logs, mystery shopper audits, and royalty calculations.',
    size: '3.2 MB PDF',
    reads: '2,150 Downloads',
  },
  {
    id: 'sba-financing-guide',
    title: 'SBA 7(a) & 504 Franchise Acquisition Financing Guide',
    category: 'Lending & Capital',
    desc: 'How to structure franchise resale acquisitions with 10% equity down. Preferred lender benchmarks, DSCR ratios, and working capital buffers.',
    size: '2.9 MB PDF',
    reads: '980 Downloads',
  },
  {
    id: 'seller-exit-strategy',
    title: 'The Confidential Seller Exit Strategy & Tax Optimization',
    category: 'Seller Advisory',
    desc: 'Asset sale vs stock sale considerations, section 1060 purchase price allocation, and avoiding unauthorized landlord lease assignment defaults.',
    size: '3.5 MB PDF',
    reads: '1,120 Downloads',
  },
];

const LEGAL_FAQS: FaqItem[] = [
  {
    q: 'What is the difference between an Asset Sale and a Stock Sale in franchise resales?',
    a: "Over 95% of franchise resales are structured as Asset Sales. The buyer creates a new operating LLC to acquire the store assets, inventory, and goodwill, while avoiding historical liabilities, tax liens, or labor claims of the seller's entity.",
  },
  {
    q: 'How is the commercial lease transferred during closing?',
    a: "The buyer executes a formal Lease Assignment and Assumption Agreement approved in writing by the landlord. Most landlords require personal credit scores of 680+ and 2 years of business tax returns before releasing the prior tenant's personal guarantee.",
  },
  {
    q: 'What role does Item 19 of the Franchisor FDD play?',
    a: "Item 19 (Financial Performance Representations) of the brand's Franchise Disclosure Document outlines corporate system average unit volumes (AUV). Comparing the specific resale store's historical P&Ls against Item 19 benchmarks reveals whether the unit is outperforming or underperforming the brand average.",
  },
];

export default function ResourcesPage() {
  const { isAuthenticated } = useAuth();
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const scrollToKey = (key: string) => {
    const y = anchorOffsets.current[key];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y, animated: true });
  };

  const handleDownload = async (guideId: string) => {
    setDownloadingId(guideId);
    try {
      await downloadAndOpenPdf(`/api/resources/download/${guideId}`, `ResaleHub-${guideId}.pdf`);
    } catch (err) {
      Alert.alert(
        'Download Unavailable',
        err instanceof Error ? err.message : 'Unable to download PDF guide.'
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <SitePage scrollRef={scrollRef} anchorOffsets={anchorOffsets}>
      <PageHeaderMobile
        eyebrow="Research & Legal Standards"
        title="Franchise resale"
        highlightWord="knowledge center"
        subtitle="Institutional research, proprietary valuation multiples, and legal documentation frameworks curated by senior franchise brokers and M&A attorneys."
        bgImageUrl="/assets/images/hero-resources-research.jpg"
      >
        <TouchableOpacity onPress={() => scrollToKey('resources-guides')} style={styles.amberBtn}>
          <Text style={styles.amberBtnText}>Browse Guides &amp; Reports</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => scrollToKey('nda-terms')} style={styles.glassBtn}>
          <Text style={styles.glassBtnText}>View NDA Specification</Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      {/* Guides */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'resources-guides')}
        style={styles.bandStone}
      >
        <Text style={styles.eyebrow}>Downloads</Text>
        <Text style={styles.h2}>
          Downloadable guides &amp; <Text style={styles.h2Amber}>M&amp;A reports</Text>
        </Text>

        <View style={styles.stack14}>
          {GUIDES.map((g) => (
            <View key={g.id} style={styles.guideCard}>
              <View style={styles.guideTop}>
                <View style={styles.catPill}>
                  <Text style={styles.catText}>{g.category}</Text>
                </View>
                <Text style={styles.sizeText}>{g.size}</Text>
              </View>
              <Text style={styles.guideTitle}>{g.title}</Text>
              <Text style={styles.lead}>{g.desc}</Text>

              <View style={styles.guideFoot}>
                <Text style={styles.readsText}>{g.reads}</Text>
                <TouchableOpacity
                  disabled={downloadingId === g.id}
                  onPress={() => handleDownload(g.id)}
                  style={styles.darkPillBtn}
                >
                  <Download size={14} color={COLORS.goldInk} />
                  <Text style={styles.darkPillText}>
                    {downloadingId === g.id ? 'Downloading...' : 'Download Guide'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Digital NDA Specification */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'nda-terms')}
        style={styles.bandVault}
      >
        <Text style={styles.wsEyebrowGold}>Standard v2.4 Spec</Text>
        <Text style={styles.darkH2}>
          Digital Non-Disclosure <Text style={{ color: COLORS.goldBright }}>Agreement (NDA)</Text>
        </Text>
        <Text style={styles.darkLead}>
          Every deal room on ResaleHub is protected by our standard v2.4 Franchise Resale
          Confidentiality Agreement. Binding liquidated damages, restrictive covenant non-solicits,
          and IP-verified digital execution prevent unauthorized leaks.
        </Text>

        <View style={styles.specBox}>
          <View style={styles.specRow}>
            <Lock size={17} color={COLORS.goldInk} />
            <View style={{ flex: 1 }}>
              <Text style={styles.specTitle}>24-Month Non-Circumvention</Text>
              <Text style={styles.specDesc}>
                Prospective buyers agree not to approach franchise employees, landlords, or
                franchisors directly without broker representation.
              </Text>
            </View>
          </View>
          <View style={[styles.specRow, styles.specBorder]}>
            <CheckCircle2 size={17} color={COLORS.emeraldBright} />
            <View style={{ flex: 1 }}>
              <Text style={styles.specTitle}>Cryptographic Audit Trail</Text>
              <Text style={styles.specDesc}>
                Execution timestamps, IPv4/IPv6 addresses, and verified corporate identity
                fingerprints attached permanently to the contract.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.ndaDraftCard}>
          <View style={styles.ndaDraftHead}>
            <Text style={styles.wsEyebrowGold}>FORM NDA-2026-FRANCHISE</Text>
            <Text style={styles.draftBadge}>SECURE DRAFT</Text>
          </View>
          <Text style={styles.draftPara}>
            <Text style={styles.draftBold}>1. Confidential Information: </Text>
            The term &quot;Confidential Material&quot; encompasses all financial statements, P&amp;L
            schedules, customer volumes, franchisor Item 19 addenda, and lease terms disclosed via
            the ResaleHub Virtual Data Room.
          </Text>
          <Text style={styles.draftPara}>
            <Text style={styles.draftBold}>2. Non-Disclosure &amp; Staff Protection: </Text>
            The Recipient shall not contact any employee, store manager, shift supervisor, landlord,
            or franchisor representative without prior written consent of ResaleHub.
          </Text>
          <Text style={styles.draftPara}>
            <Text style={styles.draftBold}>3. Liquidated Damages: </Text>
            Unauthorized disclosure resulting in employee disruption or franchisor lease termination
            shall subject the violating party to liquidated damages of up to $100,000 per violation
            plus legal fees.
          </Text>

          <View style={styles.ndaDraftFoot}>
            <Text style={styles.wsEyebrowGold}>Standard 1-Year Term</Text>
            <TouchableOpacity
              onPress={() =>
                router.push((isAuthenticated ? '/#listings-grid' : '/login') as never)
              }
              style={styles.amberBtn}
            >
              <Text style={styles.amberBtnText}>
                {isAuthenticated ? 'Open Active Deal Rooms' : 'Execute with Account'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Legal FAQ */}
      <View style={styles.bandWhite}>
        <Text style={styles.eyebrow}>Legal &amp; Tax Reference</Text>
        <Text style={styles.h2}>
          Legal transfer <Text style={styles.h2Amber}>documentation FAQ</Text>
        </Text>
        <Text style={styles.lead}>
          Key asset purchase, commercial lease assignment, and FDD Item 19 diligence checkpoints
          reviewed prior to closing.
        </Text>
        <View style={{ marginTop: 20 }}>
          <FaqAccordion items={LEGAL_FAQS} />
        </View>
      </View>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  amberBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.pill,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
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
  bandStone: { backgroundColor: COLORS.mist, paddingHorizontal: 18, paddingVertical: 32 },
  bandWhite: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderColor: COLORS.rule,
    paddingHorizontal: 18,
    paddingVertical: 32,
  },
  bandVault: { backgroundColor: COLORS.vault, paddingHorizontal: 18, paddingVertical: 34 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: COLORS.seal },
  wsEyebrowGold: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: COLORS.goldInk },
  h2: { marginTop: 10, fontSize: 28, fontWeight: '700', color: COLORS.ink, lineHeight: 33, letterSpacing: -0.6 },
  h2Amber: { color: '#D97706' },
  darkH2: { marginTop: 10, fontSize: 28, fontWeight: '700', color: '#FFFFFF', lineHeight: 33 },
  lead: { marginTop: 8, fontSize: 14, color: COLORS.inkSoft, lineHeight: 21 },
  darkLead: { marginTop: 12, fontSize: 14, color: '#CBD5E1', lineHeight: 21 },
  stack14: { marginTop: 20, gap: 14 },
  guideCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 20,
  },
  guideTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  catPill: { borderRadius: RADII.pill, backgroundColor: COLORS.sealSoft, paddingHorizontal: 10, paddingVertical: 4 },
  catText: { fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase', color: '#92400E' },
  sizeText: { fontSize: 12, color: '#94A3B8', fontWeight: '600' },
  guideTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink, lineHeight: 24 },
  guideFoot: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  readsText: { fontSize: 12.5, color: COLORS.inkMuted, fontWeight: '500' },
  darkPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.vault,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  darkPillText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  specBox: {
    marginTop: 20,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  specRow: { flexDirection: 'row', gap: 12, padding: 18, alignItems: 'flex-start' },
  specBorder: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  specTitle: { fontSize: 14.5, fontWeight: '700', color: '#FFFFFF' },
  specDesc: { marginTop: 4, fontSize: 13.5, color: '#94A3B8', lineHeight: 19 },
  ndaDraftCard: {
    marginTop: 18,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    padding: 20,
    gap: 12,
  },
  ndaDraftHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  draftBadge: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },
  draftPara: { fontSize: 13.5, color: '#CBD5E1', lineHeight: 21 },
  draftBold: { fontWeight: '700', color: '#FFFFFF' },
  ndaDraftFoot: {
    marginTop: 6,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    gap: 10,
  },
});
