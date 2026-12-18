import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADII } from '@/theme/theme';
import { Listing } from '@/types';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { formatCurrency } from '@/lib/api';

interface ListingTeaserCardMobileProps {
  listing: Listing;
  isAuthenticated: boolean;
}

export function ListingTeaserCardMobile({
  listing,
  isAuthenticated,
}: ListingTeaserCardMobileProps) {
  const isGated =
    Boolean(listing.isGated) || !isAuthenticated || listing.askingPrice === null;
  const docketCode = `#${(listing._id || '1301').slice(-4).toUpperCase()}`;

  const targetHref = isAuthenticated
    ? `/listings/${listing._id}`
    : `/login?redirect=${encodeURIComponent(`/listings/${listing._id}`)}`;

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={() => router.push(targetHref as never)}
      style={styles.card}
    >
      <View style={styles.mediaWrap}>
        <Image
          source={resolveMobileImageSource(listing.imageUrl, listing.category)}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.docketBadge}>
          <Text style={styles.docketText}>{docketCode}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{listing.category}</Text>
          </View>
          <Text style={styles.metaItem}>{listing.region}</Text>
          <Text style={styles.metaItem}>
            Est. {listing.establishedYear || 'N/A'} · {listing.employeeCount ?? 'N/A'} staff
          </Text>
        </View>

        <Text style={styles.title}>{listing.publicTitle}</Text>
        <Text style={styles.summary} numberOfLines={3}>
          {listing.teaserSummary}
        </Text>

        <View style={styles.footer}>
          {isGated ? (
            <View style={styles.metricsRow}>
              <View>
                <Text style={styles.metricLabel}>Adj. EBITDA</Text>
                <Text style={styles.redactedText}>$███,███</Text>
              </View>
              <View>
                <Text style={styles.metricLabel}>Cash flow</Text>
                <Text style={styles.redactedText}>$███K</Text>
              </View>
            </View>
          ) : (
            <View style={styles.metricsRow}>
              <View>
                <Text style={styles.metricLabel}>Asking Price</Text>
                <Text style={styles.metricValue}>
                  {formatCurrency(listing.askingPrice)}
                </Text>
              </View>
              <View>
                <Text style={styles.metricLabel}>Cash flow</Text>
                <Text style={styles.metricCashFlow}>
                  {formatCurrency(listing.cashFlow)}
                </Text>
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={() => router.push(targetHref as never)}
            style={styles.ctaBtn}
          >
            <Text style={styles.ctaText}>
              {isAuthenticated ? 'Inspect Deal Room' : 'Login to Unlock'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  mediaWrap: {
    height: 196,
    position: 'relative',
    backgroundColor: COLORS.vaultSurface,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  docketBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  docketText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  body: {
    padding: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  categoryPill: {
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sealSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryText: {
    color: '#92400E',
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metaItem: {
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  title: {
    marginTop: 12,
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.ink,
    lineHeight: 25,
  },
  summary: {
    marginTop: 7,
    fontSize: 13.5,
    color: COLORS.inkSoft,
    lineHeight: 20,
  },
  footer: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    gap: 14,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 24,
  },
  metricLabel: {
    fontSize: 11.5,
    color: COLORS.inkMuted,
  },
  redactedText: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  metricValue: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  metricCashFlow: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.emerald,
  },
  ctaBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.pill,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: COLORS.vault,
    fontSize: 13.5,
    fontWeight: '700',
  },
});
