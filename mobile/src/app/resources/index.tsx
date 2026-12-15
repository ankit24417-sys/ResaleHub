import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Download, Lock, CheckCircle2, HelpCircle } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { downloadAndOpenPdf } from '@/lib/api';
import { COLORS } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';
import { StatusPill } from '@/components/StatusPill';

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
        title="FRANCHISE RESALE"
        highlightWord="KNOWLEDGE CENTER"
        subtitle="Institutional research, proprietary valuation multiples, and legal documentation frameworks curated by senior franchise brokers and M&A attorneys."
        bgImageUrl="/assets/images/hero-resources-research.jpg"
      >
        <TouchableOpacity
          onPress={() => scrollToKey('resources-guides')}
          style={styles.heroPrimaryBtn}
        >
          <Text style={styles.heroBtnText}>BROWSE GUIDES &amp; REPORTS</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => scrollToKey('nda-terms')}
          style={styles.heroSecondaryBtn}
        >
          <Text style={styles.heroBtnText}>VIEW NDA SPECIFICATION</Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'resources-guides')}
        style={styles.bandMist}
      >
        <Text style={styles.h2}>
          DOWNLOADABLE GUIDES &amp; <Text style={styles.h2Emerald}>M&amp;A REPORTS</Text>
        </Text>

        <View style={[styles.stack12, { marginTop: 16 }]}>
          {GUIDES.map((g, idx) => (
            <View key={g.id} style={styles.guideCard}>
              <View style={styles.rowBetween}>
                <StatusPill label={g.category} tone={idx % 2 === 0 ? 'emerald' : 'seal'} />
                <Text style={styles.sizeLabel}>{g.size}</Text>
              </View>
              <Text style={styles.guideTitle}>{g.title}</Text>
              <Text style={styles.bodyText}>{g.desc}</Text>
              <View style={styles.guideFooter}>
                <Text style={styles.readsText}>{g.reads}</Text>
                <TouchableOpacity
                  disabled={downloadingId === g.id}
                  onPress={() => handleDownload(g.id)}
                  style={styles.downloadBtn}
                >
                  <Download size={14} color={COLORS.gold} />
                  <Text style={styles.downloadText}>
                    {downloadingId === g.id ? 'DOWNLOADING...' : 'DOWNLOAD GUIDE'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'nda-terms')}
        style={styles.bandVault}
      >
        <Text style={styles.h2White}>
          DIGITAL NON-DISCLOSURE <Text style={styles.gold}>AGREEMENT (NDA)</Text>
        </Text>
        <Text style={styles.subVault}>
          Every deal room on ResaleHub is protected by our standard v2.4 Franchise Resale Confidentiality Agreement. Binding liquidated damages, restrictive covenant non-solicits, and IP-verified digital execution prevent unauthorized leaks.
        </Text>

        <View style={styles.vaultList}>
          <View style={styles.vaultListItem}>
            <Lock size={16} color={COLORS.gold} />
            <View style={{ flex: 1 }}>
              <Text style={styles.vaultListTitle}>24-MONTH NON-CIRCUMVENTION</Text>
              <Text style={styles.vaultListDesc}>
                Prospective buyers agree not to approach franchise employees, landlords, or franchisors directly without broker representation.
              </Text>
            </View>
          </View>
          <View style={[styles.vaultListItem, styles.vaultBorderTop]}>
            <CheckCircle2 size={16} color={COLORS.emeraldBright} />
            <View style={{ flex: 1 }}>
              <Text style={styles.vaultListTitle}>CRYPTOGRAPHIC AUDIT TRAIL</Text>
              <Text style={styles.vaultListDesc}>
                Execution timestamps, IPv4/IPv6 addresses, and verified corporate identity fingerprints attached permanently to the contract.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.ndaDraftCard}>
          <View style={styles.ndaDraftHeader}>
            <Text style={styles.ndaDraftCode}>FORM NDA-2026-FRANCHISE</Text>
            <Text style={styles.ndaDraftBadge}>SECURE DRAFT</Text>
          </View>
          <Text style={styles.ndaClause}>
            <Text style={{ fontWeight: '800', color: '#FFFFFF' }}>1. Confidential Information: </Text>
            The term &quot;Confidential Material&quot; encompasses all financial statements, P&amp;L schedules, customer volumes, franchisor Item 19 addenda, and lease terms disclosed via the ResaleHub Virtual Data Room.
          </Text>
          <Text style={styles.ndaClause}>
            <Text style={{ fontWeight: '800', color: '#FFFFFF' }}>2. Non-Disclosure &amp; Staff Protection: </Text>
            The Recipient shall not contact any employee, store manager, shift supervisor, landlord, or franchisor representative without prior written consent of ResaleHub.
          </Text>
          <Text style={styles.ndaClause}>
            <Text style={{ fontWeight: '800', color: '#FFFFFF' }}>3. Liquidated Damages: </Text>
            Unauthorized disclosure resulting in employee disruption or franchisor lease termination shall subject the violating party to liquidated damages of up to $100,000 per violation plus legal fees.
          </Text>
          <TouchableOpacity
            onPress={() => router.push((isAuthenticated ? '/#listings-grid' : '/login') as never)}
            style={styles.heroPrimaryBtn}
          >
            <Text style={styles.heroBtnText}>
              {isAuthenticated ? 'OPEN ACTIVE DEAL ROOMS' : 'EXECUTE WITH ACCOUNT'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'faq')}
        style={styles.bandMist}
      >
        <Text style={styles.h2}>
          LEGAL TRANSFER <Text style={styles.h2Emerald}>DOCUMENTATION FAQ</Text>
        </Text>
        <View style={styles.faqCard}>
          {[
            { q: 'What is the difference between an Asset Sale and a Stock Sale in franchise resales?', a: 'Over 95% of franchise resales are structured as Asset Sales. The buyer creates a new operating LLC to acquire the store assets, inventory, and goodwill, while avoiding historical liabilities, tax liens, or labor claims of the seller’s entity.' },
            { q: 'How is the commercial lease transferred during closing?', a: 'The buyer executes a formal Lease Assignment and Assumption Agreement approved in writing by the landlord. Most landlords require personal credit scores of 680+ and 2 years of business tax returns before releasing the prior tenant’s personal guarantee.' },
            { q: 'What role does Item 19 of the Franchisor FDD play?', a: 'Item 19 (Financial Performance Representations) of the brand’s Franchise Disclosure Document outlines corporate system average unit volumes (AUV). Comparing the specific resale store’s historical P&Ls against Item 19 benchmarks reveals whether the unit is outperforming or underperforming the brand average.' },
          ].map((faq, idx) => (
            <View key={faq.q} style={[styles.faqItem, idx > 0 && styles.faqBorder]}>
              <View style={styles.faqQRow}>
                <HelpCircle size={15} color={COLORS.emerald} />
                <Text style={styles.faqQ}>{faq.q}</Text>
              </View>
              <Text style={styles.bodyText}>{faq.a}</Text>
            </View>
          ))}
        </View>
      </View>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  heroPrimaryBtn: {
    minHeight: 46,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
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
  subVault: { fontSize: 13.5, color: COLORS.vaultMuted, lineHeight: 20, marginTop: 8, marginBottom: 16 },
  stack12: { gap: 12 },
  guideCard: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 16, gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sizeLabel: { fontSize: 11.5, color: COLORS.inkMuted, fontWeight: '700' },
  guideTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase' },
  bodyText: { fontSize: 13, color: COLORS.inkSoft, lineHeight: 19 },
  guideFooter: {
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  readsText: { fontSize: 12, color: COLORS.inkMuted, fontWeight: '600' },
  downloadBtn: {
    backgroundColor: COLORS.vault,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  downloadText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  vaultList: {
    backgroundColor: COLORS.vaultSurface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    overflow: 'hidden',
    marginBottom: 14,
  },
  vaultListItem: { flexDirection: 'row', gap: 10, padding: 14 },
  vaultBorderTop: { borderTopWidth: 1, borderTopColor: COLORS.vaultRule },
  vaultListTitle: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
  vaultListDesc: { color: COLORS.vaultMuted, fontSize: 12.5, lineHeight: 18, marginTop: 4 },
  ndaDraftCard: {
    backgroundColor: COLORS.vaultSurface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
    padding: 16,
    gap: 12,
  },
  ndaDraftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.vaultRule,
  },
  ndaDraftCode: { color: COLORS.gold, fontSize: 12, fontWeight: '800', letterSpacing: 0.7 },
  ndaDraftBadge: { color: COLORS.vaultMuted, fontSize: 11, fontWeight: '700' },
  ndaClause: { color: COLORS.vaultMuted, fontSize: 13, lineHeight: 19 },
  faqCard: {
    marginTop: 14,
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  faqItem: { padding: 16, gap: 6 },
  faqBorder: { borderTopWidth: 1, borderTopColor: COLORS.rule },
  faqQRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  faqQ: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.ink },
});
