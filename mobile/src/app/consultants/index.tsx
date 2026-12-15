import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Handshake, ShieldCheck, Award, CheckCircle2, Send } from 'lucide-react-native';
import { apiFetch } from '@/lib/api';
import { COLORS } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';

const COMMISSION_ROWS = [
  { val: '$500,000 – $1,000,000', fee: '10.0% ($50k – $100k)', coop: '$25,000 – $50,000', escrow: 'Direct Wire at Closing' },
  { val: '$1,000,000 – $2,500,000', fee: '8.0% ($80k – $200k)', coop: '$40,000 – $100,000', escrow: 'Direct Wire at Closing' },
  { val: '$2,500,000+ (Multi-Unit)', fee: '6.0% – 7.0%', coop: '$75,000 – $250,000+', escrow: 'Direct Wire at Closing' },
];

const EXPERIENCE_OPTIONS = ['1 - 3 Years', '3 - 5 Years', '5 - 10 Years', '10+ Years'];
const SPECIALTY_OPTIONS = ['Food & QSR', 'Fitness & Wellness', 'Automotive', 'Home Services', 'Multi-Unit Portfolios'];

export default function ConsultantsPage() {
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});

  const [registered, setRegistered] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    firm: '',
    email: '',
    phone: '',
    experienceYears: '5 - 10 Years',
    specialty: 'Food & QSR',
  });

  const scrollToKey = (key: string) => {
    const y = anchorOffsets.current[key];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y, animated: true });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiFetch('/inquiries/advisor', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setRegistered(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SitePage scrollRef={scrollRef} anchorOffsets={anchorOffsets}>
      <PageHeaderMobile
        title="BROKER & CONSULTANT"
        highlightWord="PARTNERSHIPS"
        subtitle="Monetize your buyer and seller relationships. Join North America's premier franchise co-broker network with protected 50/50 commission splits and deal room infrastructure."
        bgImageUrl="/assets/images/hero-consultants-advisory.jpg"
      >
        <TouchableOpacity onPress={() => scrollToKey('register')} style={styles.heroPrimaryBtn}>
          <Text style={styles.heroBtnText}>REGISTER AS ADVISOR</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => scrollToKey('splits')} style={styles.heroSecondaryBtn}>
          <Text style={styles.heroBtnText}>COMMISSION SPLIT SCHEDULE</Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      <View style={styles.bandMist}>
        <Text style={styles.h2}>
          WHY M&amp;A BROKERS CO-BROKE WITH <Text style={styles.h2Emerald}>RESALEHUB</Text>
        </Text>
        <Text style={styles.sub}>
          We supply the buyer flow, certified P&amp;L packaging, and franchisor brand relationships so you close more deals with higher predictability.
        </Text>
        <View style={styles.cardStack}>
          {[
            { icon: <Handshake size={20} color={COLORS.seal} />, title: 'Guaranteed 50/50 Splits', body: 'When you bring a pre-qualified buyer to an active ResaleHub listing, or refer a franchise seller into our studio, your 50% commission is legally protected in escrow.' },
            { icon: <ShieldCheck size={20} color={COLORS.emerald} />, title: 'Protected Buyer Non-Circumvent', body: 'Register your prospective buyers with 12-month client exclusivity across all inventory in our network.' },
            { icon: <Award size={20} color={COLORS.sapphire} />, title: 'Turnkey Virtual Data Rooms', body: 'Stop chasing tax returns and lease amendments. Our analyst team creates institutional VDR dossiers ready for immediate SBA lender underwriting.' },
          ].map((c) => (
            <View key={c.title} style={styles.card}>
              {c.icon}
              <Text style={styles.cardTitle}>{c.title}</Text>
              <Text style={styles.bodyText}>{c.body}</Text>
            </View>
          ))}
        </View>
      </View>

      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'splits')}
        style={styles.bandWhite}
      >
        <Text style={styles.h2}>
          COMMISSION SPLIT <Text style={styles.h2Emerald}>STRUCTURE</Text>
        </Text>
        <View style={[styles.cardStack, { marginTop: 14 }]}>
          {COMMISSION_ROWS.map((row) => (
            <View key={row.val} style={styles.splitCard}>
              <Text style={styles.splitCap}>TRANSACTION ENTERPRISE VALUE</Text>
              <Text style={styles.splitVal}>{row.val}</Text>
              <View style={styles.splitRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.splitCap}>TOTAL SUCCESS FEE</Text>
                  <Text style={styles.splitSub}>{row.fee}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.splitCap}>YOUR CO-OP (50%)</Text>
                  <Text style={[styles.splitSub, { color: COLORS.emerald, fontWeight: '800' }]}>
                    {row.coop}
                  </Text>
                </View>
              </View>
              <View style={styles.escrowBar}>
                <Text style={styles.splitCap}>ESCROW SETTLEMENT</Text>
                <Text style={styles.splitSub}>{row.escrow}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'register')}
        style={styles.bandMist}
      >
        <View style={styles.card}>
          <Text style={styles.h2}>
            JOIN AS CERTIFIED <Text style={styles.h2Emerald}>ADVISOR</Text>
          </Text>
          <Text style={styles.sub}>
            Gain access to co-brokerage inventory and submit buyer registrations.
          </Text>

          {registered ? (
            <View style={styles.successBox}>
              <CheckCircle2 size={36} color={COLORS.emerald} />
              <Text style={styles.cardTitle}>Advisor Application Approved</Text>
              <Text style={styles.bodyText}>
                Welcome to the network! Check your email for your Co-Op Broker Agreement and immediate access to confidential off-market inventory.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {submitError ? (
                <View style={styles.errBox}>
                  <Text style={styles.errText}>{submitError}</Text>
                </View>
              ) : null}

              <Text style={styles.label}>ADVISOR FULL NAME</Text>
              <TextInput
                value={formData.name}
                onChangeText={(t) => setFormData({ ...formData, name: t })}
                placeholder="e.g. Robert Vance, CBI"
                style={styles.input}
              />

              <Text style={styles.label}>BROKERAGE FIRM / AGENCY</Text>
              <TextInput
                value={formData.firm}
                onChangeText={(t) => setFormData({ ...formData, firm: t })}
                placeholder="e.g. Alliance Business Brokers"
                style={styles.input}
              />

              <Text style={styles.label}>BUSINESS EMAIL</Text>
              <TextInput
                value={formData.email}
                onChangeText={(t) => setFormData({ ...formData, email: t })}
                placeholder="robert@alliancebrokers.com"
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />

              <Text style={styles.label}>DIRECT PHONE NUMBER</Text>
              <TextInput
                value={formData.phone}
                onChangeText={(t) => setFormData({ ...formData, phone: t })}
                placeholder="+1 (555) 234-5678"
                keyboardType="phone-pad"
                style={styles.input}
              />

              <Text style={styles.label}>YEARS IN M&amp;A / BROKERAGE</Text>
              <View style={styles.chipsWrap}>
                {EXPERIENCE_OPTIONS.map((yr) => (
                  <TouchableOpacity
                    key={yr}
                    onPress={() => setFormData({ ...formData, experienceYears: yr })}
                    style={[styles.chip, formData.experienceYears === yr && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, formData.experienceYears === yr && styles.chipTextActive]}>
                      {yr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>PRIMARY FRANCHISE SECTOR</Text>
              <View style={styles.chipsWrap}>
                {SPECIALTY_OPTIONS.map((sp) => (
                  <TouchableOpacity
                    key={sp}
                    onPress={() => setFormData({ ...formData, specialty: sp })}
                    style={[styles.chip, formData.specialty === sp && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, formData.specialty === sp && styles.chipTextActive]}>
                      {sp}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                disabled={submitting}
                onPress={handleSubmit}
                style={[styles.heroPrimaryBtn, { marginTop: 8 }, submitting && { opacity: 0.6 }]}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.heroBtnText}>REGISTER AS ADVISOR PARTNER</Text>
                    <Send size={15} color="#FFFFFF" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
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
  bandWhite: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 26,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.rule,
  },
  h2: { fontSize: 22, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase', letterSpacing: -0.3 },
  h2Emerald: { color: COLORS.emerald },
  sub: { fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 20, marginTop: 8, marginBottom: 16 },
  cardStack: { gap: 10 },
  card: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 16, gap: 7 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase' },
  bodyText: { fontSize: 13, color: COLORS.inkSoft, lineHeight: 19 },
  splitCard: {
    backgroundColor: COLORS.mist,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 14,
    gap: 8,
  },
  splitCap: { fontSize: 10, fontWeight: '800', color: COLORS.inkMuted, letterSpacing: 0.6 },
  splitVal: { fontSize: 16, fontWeight: '800', color: COLORS.ink, fontVariant: ['tabular-nums'] },
  splitRow: { flexDirection: 'row', gap: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.ruleMuted },
  splitSub: { fontSize: 12.5, fontWeight: '600', color: COLORS.ink, marginTop: 2, fontVariant: ['tabular-nums'] },
  escrowBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
  },
  errBox: { backgroundColor: COLORS.dangerSoft, borderRadius: 4, padding: 10 },
  errText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
  label: { fontSize: 10.5, fontWeight: '800', color: COLORS.inkMuted, letterSpacing: 0.6, marginTop: 4 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.ink,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderWidth: 1, borderColor: COLORS.rule, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 7 },
  chipActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  chipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
  chipTextActive: { color: COLORS.gold },
  successBox: { paddingVertical: 22, alignItems: 'center', gap: 10 },
});
