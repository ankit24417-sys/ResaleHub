import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { router } from 'expo-router';
import { ShieldCheck, Lock, Award, FileText, Mail, Phone, MapPin } from 'lucide-react-native';
import { COLORS } from '@/theme/theme';
import { resolveMobileImageSource } from '@/lib/assetsMap';

export function WebFooter() {
  const ribbonItems = [
    {
      icon: <Lock size={16} color={COLORS.gold} />,
      title: '100% Blind Listings',
      desc: 'Zero brand or location leaks prior to signed NDA',
    },
    {
      icon: <ShieldCheck size={16} color={COLORS.emeraldBright} />,
      title: 'Vetted Buyers Only',
      desc: 'Audited net worth & liquid capital pre-qualifications',
    },
    {
      icon: <Award size={16} color={COLORS.gold} />,
      title: 'Franchisor Aligned',
      desc: 'Direct integration with corporate brand transfer desks',
    },
    {
      icon: <FileText size={16} color={COLORS.emeraldBright} />,
      title: 'Bank-Grade VDR',
      desc: 'Full 3-year P&L, lease, and asset schedules',
    },
  ];

  return (
    <View style={styles.footer}>
      {/* Top Value Assurance Ribbon */}
      <View style={styles.ribbon}>
        {ribbonItems.map((item) => (
          <View key={item.title} style={styles.ribbonItem}>
            <View style={styles.ribbonIcon}>{item.icon}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.ribbonTitle}>{item.title}</Text>
              <Text style={styles.ribbonDesc}>{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Brand Info & Direct Contact */}
      <View style={styles.body}>
        <TouchableOpacity onPress={() => router.push('/')} style={styles.brandRow}>
          <Image
            source={resolveMobileImageSource('/assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.brandText}>
            Resale<Text style={styles.brandGold}>Hub</Text>
          </Text>
        </TouchableOpacity>
        <Text style={styles.mission}>
          The premier institutional brokerage platform built for confidential franchise resales. Connecting verified buyers, motivated franchise owners, and corporate franchisors through structured Virtual Data Rooms and strict NDA enforcement.
        </Text>

        <View style={styles.contactBox}>
          <View style={styles.contactRow}>
            <MapPin size={15} color={COLORS.gold} />
            <Text style={styles.contactText}>100 Wall Street, 24th Floor, New York, NY 10005</Text>
          </View>
          <TouchableOpacity
            onPress={() => Linking.openURL('tel:+18008407372')}
            style={styles.contactRow}
          >
            <Phone size={15} color={COLORS.gold} />
            <Text style={styles.contactText}>+1 (800) 840-RESALE (7372)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL('mailto:advisory@resalehub.com')}
            style={styles.contactRow}
          >
            <Mail size={15} color={COLORS.gold} />
            <Text style={styles.contactText}>advisory@resalehub.com</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.disclaimerSection}>
          <Text style={styles.disclaimerText}>
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
              Brokerage &amp; Compliance Disclaimer:{' '}
            </Text>
            ResaleHub is a specialized commercial M&amp;A marketing and transaction platform. All franchise listing summaries and teaser financials are provided by sellers and certified by third-party accountants. Prospective buyers must execute a binding Non-Disclosure Agreement (NDA) and conduct independent accounting, operational, and legal due diligence before making any purchase commitment.
          </Text>
          <Text style={styles.copyright}>
            © {new Date().getFullYear()} ResaleHub Technologies LLC / FranTransfer. All rights reserved.
          </Text>
          <View style={styles.legalLinks}>
            <TouchableOpacity onPress={() => router.push('/resources')}>
              <Text style={styles.legalLink}>Privacy Policy</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/resources')}>
              <Text style={styles.legalLink}>Terms of Service</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/resources#nda-terms' as never)}>
              <Text style={styles.legalLink}>Digital NDA Agreement</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: COLORS.vault,
    borderTopWidth: 1,
    borderTopColor: COLORS.goldDim,
  },
  ribbon: {
    backgroundColor: 'rgba(17, 36, 77, 0.72)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.vaultRule,
    padding: 16,
    gap: 12,
  },
  ribbonItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  ribbonIcon: { marginTop: 2 },
  ribbonTitle: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  ribbonDesc: { color: COLORS.vaultMuted, fontSize: 11.5, marginTop: 2 },
  body: { padding: 18, paddingBottom: 32 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 10 },
  logo: { width: 25, height: 25 },
  brandText: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  brandGold: { color: COLORS.gold },
  mission: { color: COLORS.vaultMuted, fontSize: 13, lineHeight: 20 },
  contactBox: { marginTop: 18, gap: 10 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contactText: { color: COLORS.vaultMuted, fontSize: 13 },
  disclaimerSection: {
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.vaultRule,
    gap: 10,
  },
  disclaimerText: { color: COLORS.vaultMuted, fontSize: 11.5, lineHeight: 17 },
  copyright: { color: COLORS.vaultMuted, fontSize: 11.5 },
  legalLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  legalLink: { color: COLORS.vaultMuted, fontSize: 11.5, fontWeight: '600' },
});
