import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { COLORS, RADII } from '@/theme/theme';
import { resolveMobileImageSource } from '@/lib/assetsMap';

interface WebHeroBannerProps {
  onBrowseListings?: () => void;
}

const KPI_STRIP = [
  { metric: '$140M+', label: 'Transaction volume', sub: 'Multi-unit and single-unit transferred' },
  { metric: '100%', label: 'Confidentiality', sub: 'Blind teaser before gating protocol' },
  { metric: '1,250+', label: 'Qualified buyers', sub: 'Liquidity verified to net worth' },
  { metric: '64 Days', label: 'Speed to escrow', sub: 'Average NDA to definitive LOI' },
];

export function WebHeroBanner({ onBrowseListings }: WebHeroBannerProps) {
  return (
    <View style={styles.section}>
      <Image
        source={resolveMobileImageSource('/assets/images/hero-landing.jpg')}
        style={styles.heroImage}
        resizeMode="cover"
      />
      <View style={styles.heroScrim} />

      <View style={styles.heroInner}>
        <View style={styles.pillBadge}>
          <Text style={styles.pillAmber}>One platform.</Text>
          <Text style={styles.pillWhite}>Every resale.</Text>
        </View>

        <Text style={styles.h1}>
          The institutional platform for{' '}
          <Text style={styles.h1Accent}>franchise resales</Text>
        </Text>

        <Text style={styles.lead}>
          Buy and sell profitable, operating franchise units with absolute confidentiality. Protect
          your staff, customers, and franchisor relationships behind verified blind teasers and
          digital NDAs.
        </Text>

        <View style={styles.ctaRow}>
          <TouchableOpacity
            onPress={() => (onBrowseListings ? onBrowseListings() : router.push('/'))}
            style={styles.primaryCta}
          >
            <Text style={styles.primaryCtaText}>Browse Active Resales</Text>
            <ArrowRight size={16} color={COLORS.vault} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/sellers' as never)}
            style={styles.secondaryCta}
          >
            <Text style={styles.secondaryCtaText}>Sell My Franchise</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quickLinks}>
          <TouchableOpacity onPress={() => router.push('/franchisors' as never)}>
            <Text style={styles.quickLinkText}>
              Franchisor?{' '}
              <Text style={styles.quickLinkUnderline}>See our corporate transfer plans</Text>
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/consultants' as never)}>
            <Text style={styles.quickLinkText}>
              Franchise consultant?{' '}
              <Text style={styles.quickLinkUnderline}>Join our Co-Op Advisor Network</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Virtual Data Room Preview Card */}
        <View style={styles.vdrCard}>
          <View style={styles.vdrTopRow}>
            <Text style={styles.vdrEyebrow}>Virtual Data Room</Text>
            <View style={styles.ndaExecutedBadge}>
              <View style={styles.ndaDot} />
              <Text style={styles.ndaExecutedText}>NDA executed</Text>
            </View>
          </View>

          <Text style={styles.vdrTitle}>Listing #1301 · Health &amp; Medical</Text>
          <Text style={styles.vdrSub}>Charlotte Metro, NC · Est. 2019</Text>

          <View style={styles.vdrStatGrid}>
            <View style={styles.vdrStatBox}>
              <Text style={styles.vdrStatLabel}>Adj. EBITDA</Text>
              <Text style={styles.vdrStatGold}>Verified</Text>
            </View>
            <View style={styles.vdrStatBox}>
              <Text style={styles.vdrStatLabel}>SBA eligibility</Text>
              <Text style={styles.vdrStatWhite}>Pre-qualified</Text>
            </View>
          </View>

          <View style={styles.vdrList}>
            <View style={[styles.vdrListRow, styles.vdrListBorder]}>
              <Text style={styles.vdrListLabel}>Audited P&amp;L statements</Text>
              <Text style={styles.vdrUnlocked}>UNLOCKED</Text>
            </View>
            <View style={[styles.vdrListRow, styles.vdrListBorder]}>
              <Text style={styles.vdrListLabel}>Commercial lease assignment</Text>
              <Text style={styles.vdrUnlocked}>UNLOCKED</Text>
            </View>
            <View style={styles.vdrListRow}>
              <Text style={styles.vdrListLabel}>Franchisor transfer approval</Text>
              <Text style={styles.vdrStage}>STAGE 4 / 6</Text>
            </View>
          </View>
        </View>

        {/* Integrated 4-KPI Grid */}
        <View style={styles.kpiGrid}>
          {KPI_STRIP.map((item, idx) => (
            <View
              key={item.label}
              style={[
                styles.kpiCell,
                idx % 2 === 0 && styles.kpiBorderRight,
                idx < 2 && styles.kpiBorderBottom,
              ]}
            >
              <Text style={styles.kpiMetric}>{item.metric}</Text>
              <Text style={styles.kpiLabel}>{item.label}</Text>
              <Text style={styles.kpiSub}>{item.sub}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    position: 'relative',
    backgroundColor: COLORS.vault,
    overflow: 'hidden',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(2, 6, 23, 0.84)',
  },
  heroInner: {
    position: 'relative',
    zIndex: 2,
    paddingHorizontal: 18,
    paddingTop: 34,
    paddingBottom: 34,
  },
  pillBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  pillAmber: {
    color: COLORS.goldInk,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  pillWhite: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  h1: {
    marginTop: 20,
    fontSize: 34,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 38,
    letterSpacing: -0.9,
  },
  h1Accent: {
    color: COLORS.goldBright,
  },
  lead: {
    marginTop: 14,
    fontSize: 15,
    color: '#CBD5E1',
    lineHeight: 23,
  },
  ctaRow: {
    marginTop: 24,
    gap: 10,
  },
  primaryCta: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.pill,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryCtaText: {
    color: COLORS.vault,
    fontSize: 14.5,
    fontWeight: '700',
  },
  secondaryCta: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: RADII.pill,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  secondaryCtaText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '600',
  },
  quickLinks: {
    marginTop: 20,
    gap: 8,
  },
  quickLinkText: {
    color: '#94A3B8',
    fontSize: 13,
  },
  quickLinkUnderline: {
    color: '#FFFFFF',
    textDecorationLine: 'underline',
  },
  vdrCard: {
    marginTop: 26,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    padding: 20,
  },
  vdrTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  vdrEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: '#94A3B8',
  },
  ndaExecutedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  ndaDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: COLORS.emeraldBright,
  },
  ndaExecutedText: {
    color: '#6EE7B7',
    fontSize: 11.5,
    fontWeight: '600',
  },
  vdrTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  vdrSub: {
    marginTop: 3,
    fontSize: 13,
    color: '#94A3B8',
  },
  vdrStatGrid: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 10,
  },
  vdrStatBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 13,
  },
  vdrStatLabel: {
    fontSize: 11.5,
    color: '#94A3B8',
  },
  vdrStatGold: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.goldInk,
  },
  vdrStatWhite: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  vdrList: {
    marginTop: 16,
  },
  vdrListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  vdrListBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  vdrListLabel: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  vdrUnlocked: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6EE7B7',
  },
  vdrStage: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.goldInk,
  },
  kpiGrid: {
    marginTop: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(2, 6, 23, 0.88)',
    overflow: 'hidden',
  },
  kpiCell: {
    width: '50%',
    padding: 16,
  },
  kpiBorderRight: {
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.14)',
  },
  kpiBorderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.14)',
  },
  kpiMetric: {
    fontSize: 25,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  kpiLabel: {
    marginTop: 6,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.goldInk,
  },
  kpiSub: {
    marginTop: 4,
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 16,
  },
});
