import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADII } from '@/theme/theme';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { FeedbackSheetMobile } from './FeedbackSheetMobile';

const TRUST_CARDS = [
  { title: '100% Blind Listings', desc: 'Zero brand or location leaks prior to signed NDA' },
  { title: 'Vetted Buyers Only', desc: 'Verified net worth and liquid capital' },
  { title: 'Franchisor Aligned', desc: 'Direct integration with corporate transfer teams' },
  { title: 'Bank Grade VDR', desc: 'Full P&L files, lease and seller financials' },
];

export function WebFooter() {
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  return (
    <View style={styles.footer}>
      <View style={styles.trustGrid}>
        {TRUST_CARDS.map((card, idx) => (
          <View
            key={card.title}
            style={[styles.trustCard, idx < TRUST_CARDS.length - 1 && styles.trustCardBorder]}
          >
            <Text style={styles.trustTitle}>{card.title}</Text>
            <Text style={styles.trustDesc}>{card.desc}</Text>
          </View>
        ))}
      </View>

      <View style={styles.brandBlock}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/')}
          style={styles.brandRow}
        >
          <Image
            source={resolveMobileImageSource('/assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.brandName}>
            Resale<Text style={styles.brandHub}>Hub</Text>
          </Text>
        </TouchableOpacity>

        <Text style={styles.brandBio}>
          The premier institutional franchise brokerage platform built for confidential franchise
          resales. Connecting verified buyers, motivated franchise owners, and corporate franchisors
          through structured Virtual Data Rooms and strict NDA enforcement.
        </Text>

        <View style={styles.contactBox}>
          <Text style={styles.contactLine}>100 Wall Street, 20th Floor, New York, NY 10005</Text>
          <TouchableOpacity onPress={() => Linking.openURL('tel:+18888407372')}>
            <Text style={styles.contactLink}>+1 (888) 840-RESALE</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL('mailto:advisor@resalehub.com')}>
            <Text style={styles.contactLink}>advisor@resalehub.com</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.disclaimer}>
        Brokerage and Compliance Disclaimer: ResaleHub is a specialized commercial M&amp;A marketing
        and transaction platform. All franchise listing summaries and teaser financials are provided
        by sellers and qualified by third-party accountants. Prospective buyers must execute a
        binding Non-Disclosure Agreement and conduct independent legal, accounting and operational due
        diligence before making any purchase commitment. All brand trademarks remain the property of
        their respective owners.
      </Text>

      <View style={styles.bottomBar}>
        <Text style={styles.copyright}>
          © {new Date().getFullYear()} ResaleHub Technologies LLC. All rights reserved.
        </Text>
        <View style={styles.bottomLinks}>
          <TouchableOpacity onPress={() => router.push('/')}>
            <Text style={styles.bottomLink}>Privacy Policy</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/')}>
            <Text style={styles.bottomLink}>Terms of Service</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/resources' as never)}>
            <Text style={styles.bottomLink}>Digital NDA Agreement</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setFeedbackOpen(true)}>
            <Text style={[styles.bottomLink, { color: COLORS.goldInk }]}>Share Feedback</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/resources' as never)}>
            <Text style={styles.bottomLink}>Security and NDA Standards</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FeedbackSheetMobile
        visible={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: COLORS.vault,
    paddingHorizontal: 18,
    paddingTop: 32,
    paddingBottom: 34,
  },
  trustGrid: {
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: COLORS.vault,
    overflow: 'hidden',
  },
  trustCard: {
    padding: 18,
  },
  trustCardBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  trustTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  trustDesc: {
    marginTop: 4,
    fontSize: 12.5,
    color: '#94A3B8',
  },
  brandBlock: {
    marginTop: 26,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 42,
    height: 42,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  brandHub: {
    color: COLORS.goldBright,
  },
  brandBio: {
    marginTop: 14,
    fontSize: 13.5,
    lineHeight: 21,
    color: '#94A3B8',
  },
  contactBox: {
    marginTop: 16,
    gap: 6,
  },
  contactLine: {
    fontSize: 13.5,
    color: '#94A3B8',
  },
  contactLink: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  disclaimer: {
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    fontSize: 11.5,
    lineHeight: 18,
    color: '#64748B',
  },
  bottomBar: {
    marginTop: 18,
    gap: 10,
  },
  copyright: {
    fontSize: 11.5,
    color: '#94A3B8',
  },
  bottomLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  bottomLink: {
    fontSize: 11.5,
    color: '#CBD5E1',
    fontWeight: '500',
  },
});
