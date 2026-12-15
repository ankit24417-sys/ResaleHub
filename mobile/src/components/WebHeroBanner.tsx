import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ArrowRight, Lock, Calculator, Briefcase } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { COLORS } from '@/theme/theme';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { getWorkspaceHomeForRole, getWorkspaceLabelForRole } from './WebNavbar';

const HERO_AUTHORITY_KPIS = [
  { value: '$140M+', label: 'TRANSACTION VOLUME', sub: 'Multi-unit & single-unit transferred' },
  { value: '100%', label: 'CONFIDENTIALITY', sub: 'Strict blind teaser gating protocol' },
  { value: '1,250+', label: 'QUALIFIED BUYERS', sub: 'Audited liquidity & net worth' },
  { value: '64 Days', label: 'SPEED TO ESCROW', sub: 'Average NDA to definitive LOI' },
];

interface WebHeroBannerProps {
  onBrowseListings: () => void;
}

export function WebHeroBanner({ onBrowseListings }: WebHeroBannerProps) {
  const { isAuthenticated, user } = useAuth();

  const secondaryAction =
    isAuthenticated && user
      ? user.role === 'buyer'
        ? {
            href: '/buyers#acquisition-calculator',
            label: 'MODEL ACQUISITION ROI',
            icon: <Calculator size={16} color={COLORS.gold} />,
          }
        : user.role === 'seller'
        ? {
            href: '/seller/create',
            label: 'CREATE BLIND LISTING',
            icon: <Lock size={16} color={COLORS.gold} />,
          }
        : {
            href: getWorkspaceHomeForRole(user.role),
            label: `OPEN ${getWorkspaceLabelForRole(user.role).toUpperCase()}`,
            icon: <Briefcase size={16} color={COLORS.gold} />,
          }
      : {
          href: '/sellers',
          label: 'SELL MY FRANCHISE',
          icon: <Lock size={16} color={COLORS.gold} />,
        };

  return (
    <View>
      <View style={styles.heroSection}>
        <Image
          source={resolveMobileImageSource('/assets/images/hero-landing.jpg')}
          style={styles.heroImg}
          resizeMode="cover"
        />
        <View style={styles.heroScrim} />

        <View style={styles.heroContent}>
          <Text style={styles.tagline}>
            ONE PLATFORM. <Text style={styles.gold}>EVERY RESALE.</Text>
          </Text>
          <Text style={styles.h1}>
            THE INSTITUTIONAL PLATFORM FOR{' '}
            <Text style={styles.gold}>FRANCHISE RESALES</Text>
          </Text>
          <View style={styles.goldRule} />
          <Text style={styles.lead}>
            Buy and sell profitable, operating franchise units with absolute confidentiality. Protect your staff, customers, and franchisor relationships behind verified blind teasers and digital NDAs.
          </Text>

          <View style={styles.ctaCol}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onBrowseListings}
              style={styles.primaryCta}
            >
              <Text style={styles.ctaText}>BROWSE ACTIVE RESALES</Text>
              <ArrowRight size={16} color={COLORS.gold} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push(secondaryAction.href as never)}
              style={styles.secondaryCta}
            >
              {secondaryAction.icon}
              <Text style={styles.ctaText}>{secondaryAction.label}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.funnelGroup}>
            <TouchableOpacity
              onPress={() => router.push('/franchisors')}
              style={styles.funnelRow}
            >
              <Text style={styles.funnelText}>
                <Text style={styles.goldBold}>Franchisor? </Text>
                See our corporate transfer plans →
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/consultants')}
              style={styles.funnelRow}
            >
              <Text style={styles.funnelText}>
                <Text style={styles.goldBold}>Franchise consultant? </Text>
                Join our Co-Op Advisor Network →
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Anchored 4-Column Authority KPI Bar (2x2 on Phone) */}
      <View style={styles.kpiSection}>
        <View style={styles.kpiGrid}>
          {HERO_AUTHORITY_KPIS.map((stat, idx) => (
            <View
              key={stat.label}
              style={[
                styles.kpiCell,
                idx % 2 === 1 && styles.kpiBorderLeft,
                idx >= 2 && styles.kpiBorderTop,
              ]}
            >
              <Text style={styles.kpiVal}>{stat.value}</Text>
              <Text style={styles.kpiLabel}>{stat.label}</Text>
              <Text style={styles.kpiSub}>{stat.sub}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroSection: {
    position: 'relative',
    backgroundColor: COLORS.vault,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.goldDim,
    overflow: 'hidden',
  },
  heroImg: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  heroScrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(7, 17, 42, 0.79)' },
  heroContent: {
    position: 'relative',
    zIndex: 2,
    paddingHorizontal: 16,
    paddingVertical: 44,
    alignItems: 'center',
  },
  tagline: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginBottom: 10,
  },
  gold: { color: COLORS.gold },
  goldBold: { color: COLORS.gold, fontWeight: '800' },
  h1: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    textTransform: 'uppercase',
    textAlign: 'center',
    letterSpacing: -0.5,
    lineHeight: 33,
  },
  goldRule: { width: 56, height: 2, backgroundColor: COLORS.gold, marginTop: 18 },
  lead: {
    marginTop: 16,
    color: '#EDF4FA',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  ctaCol: { width: '100%', gap: 10, marginTop: 24 },
  primaryCta: {
    minHeight: 48,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  secondaryCta: {
    minHeight: 48,
    backgroundColor: 'rgba(17, 36, 77, 0.88)',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  ctaText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  funnelGroup: { marginTop: 20, gap: 8, alignItems: 'center' },
  funnelRow: { paddingVertical: 2 },
  funnelText: { color: '#FFFFFF', fontSize: 12.5, textAlign: 'center', fontWeight: '600' },
  kpiSection: {
    backgroundColor: COLORS.stone,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.rule,
    paddingHorizontal: 14,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.card,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: COLORS.rule,
  },
  kpiCell: { width: '50%', paddingHorizontal: 12, paddingVertical: 16, alignItems: 'center' },
  kpiBorderLeft: { borderLeftWidth: 1, borderLeftColor: COLORS.rule },
  kpiBorderTop: { borderTopWidth: 1, borderTopColor: COLORS.rule },
  kpiVal: { fontSize: 22, fontWeight: '800', color: COLORS.seal, fontVariant: ['tabular-nums'] },
  kpiLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.ink, letterSpacing: 0.7, marginTop: 3, textAlign: 'center' },
  kpiSub: { fontSize: 11, color: COLORS.inkMuted, textAlign: 'center', marginTop: 2 },
});
