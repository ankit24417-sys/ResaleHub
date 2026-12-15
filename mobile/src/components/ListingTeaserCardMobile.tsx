import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Lock, MapPin, Users, Calendar, ArrowRight, CheckCircle2 } from 'lucide-react-native';
import { Listing } from '@/types';
import { COLORS } from '@/theme/theme';
import { formatCurrency } from '@/lib/api';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { StatusPill } from './StatusPill';

export function ListingTeaserCardMobile({ listing }: { listing: Listing }) {
  const gated = Boolean(listing.isGated || listing.askingPrice === null);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => router.push(`/listings/${listing._id}` as never)}
      style={styles.card}
    >
      <Image
        source={resolveMobileImageSource(listing.imageUrl, listing.category)}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.body}>
        <View style={styles.tagRow}>
          <StatusPill label="ACTIVE" tone="navy" />
          <StatusPill label={listing.category} tone="emerald" />
        </View>

        <Text style={styles.title}>{listing.publicTitle}</Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <MapPin size={13} color={COLORS.emerald} />
            <Text style={styles.metaText}>{listing.region}</Text>
          </View>
          {listing.establishedYear ? (
            <View style={styles.metaItem}>
              <Calendar size={13} color={COLORS.inkMuted} />
              <Text style={styles.metaText}>Est. {listing.establishedYear}</Text>
            </View>
          ) : null}
          {listing.employeeCount ? (
            <View style={styles.metaItem}>
              <Users size={13} color={COLORS.inkMuted} />
              <Text style={styles.metaText}>{listing.employeeCount} Staff</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.summary} numberOfLines={3}>
          {listing.teaserSummary}
        </Text>

        {listing.highlights && listing.highlights.length > 0 ? (
          <View style={styles.highlightsBox}>
            {listing.highlights.slice(0, 2).map((h) => (
              <View key={h} style={styles.highlightRow}>
                <CheckCircle2 size={13} color={COLORS.emerald} />
                <Text style={styles.highlightText} numberOfLines={1}>
                  {h}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.vaultBar}>
          <View style={styles.vaultTop}>
            <View style={styles.lockRow}>
              <Lock size={13} color={gated ? COLORS.gold : COLORS.emeraldBright} />
              <Text style={styles.lockTitle}>
                {gated ? 'FINANCIALS GATED' : 'TIER 2 UNLOCKED'}
              </Text>
            </View>
            <View style={styles.ndaChip}>
              <Text style={styles.ndaChipText}>{gated ? 'NDA REQUIRED' : 'PRICED'}</Text>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.metricLabel}>ASKING</Text>
              <Text style={styles.metricVal}>
                {gated ? 'Sign In / NDA' : formatCurrency(listing.askingPrice)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.metricLabel}>CASH FLOW</Text>
              <Text style={[styles.metricVal, { color: gated ? COLORS.gold : COLORS.emeraldBright }]}>
                {gated ? 'REDACTED' : formatCurrency(listing.cashFlow)}
              </Text>
            </View>
          </View>

          <View style={styles.ctaBar}>
            <Text style={styles.ctaText}>
              {gated ? 'LOGIN TO UNLOCK' : 'OPEN DEAL ROOM'}
            </Text>
            <ArrowRight size={14} color={COLORS.gold} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
    marginBottom: 14,
  },
  image: { width: '100%', height: 170, backgroundColor: COLORS.vaultSurface },
  body: { padding: 14 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  title: { fontSize: 16.5, fontWeight: '800', color: COLORS.ink, lineHeight: 22 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: COLORS.inkMuted, fontWeight: '600' },
  summary: { fontSize: 13, lineHeight: 19, color: COLORS.inkSoft, marginTop: 10 },
  highlightsBox: { marginTop: 10, gap: 4 },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  highlightText: { fontSize: 12, color: COLORS.inkSoft, flex: 1 },
  vaultBar: {
    marginTop: 14,
    backgroundColor: COLORS.vault,
    borderRadius: 6,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
  },
  vaultTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lockTitle: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '800', letterSpacing: 0.7 },
  ndaChip: { backgroundColor: COLORS.sealSoft, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 3 },
  ndaChipText: { color: COLORS.seal, fontSize: 9.5, fontWeight: '800', letterSpacing: 0.6 },
  metricsRow: { flexDirection: 'row', gap: 12, paddingVertical: 6, borderTopWidth: 1, borderTopColor: COLORS.vaultRule },
  metricLabel: { color: COLORS.vaultMuted, fontSize: 9.5, fontWeight: '800', letterSpacing: 0.6 },
  metricVal: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'], marginTop: 2 },
  ctaBar: {
    marginTop: 10,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ctaText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.8 },
});
