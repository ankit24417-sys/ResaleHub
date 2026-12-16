import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Handshake, ShieldCheck, Award, CheckCircle2, Send, ArrowRight } from 'lucide-react-native';
import { apiFetch } from '@/lib/api';
import { COLORS, RADII } from '@/theme/theme';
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
    if (!formData.name.trim() || !formData.firm.trim() || !formData.email.trim()) {
      setSubmitError('Advisor full name, brokerage firm, and business email are required.');
      return;
    }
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
        eyebrow="Co-Op Advisor Network"
        title="Broker & consultant"
        highlightWord="partnerships"
        subtitle="Monetize your buyer and seller relationships. Join North America's premier franchise co-broker network with protected 50/50 commission splits and institutional VDR infrastructure."
        bgImageUrl="/assets/images/hero-consultants-advisory.jpg"
      >
        <TouchableOpacity onPress={() => scrollToKey('register')} style={styles.amberBtn}>
          <Text style={styles.amberBtnText}>Register as advisor</Text>
          <ArrowRight size={15} color={COLORS.vault} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => scrollToKey('splits')} style={styles.glassBtn}>
          <Text style={styles.glassBtnText}>Commission split schedule</Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      {/* Escrow Co-Op Summary Card */}
      <View style={styles.heroWorkspaceBand}>
        <View style={styles.escrowCard}>
          <Text style={styles.wsEyebrowGold}>Escrow Co-Op Terms</Text>
          <Text style={styles.escrowTitle}>Built for advisor protection</Text>

          <View style={styles.escrowRow}>
            <Text style={styles.escrowLabel}>Escrow split</Text>
            <Text style={styles.escrowGold}>50 / 50</Text>
          </View>
          <View style={styles.escrowRow}>
            <Text style={styles.escrowLabel}>Buyer registration</Text>
            <Text style={styles.escrowWhite}>12 months</Text>
          </View>
          <View style={styles.escrowRow}>
            <Text style={styles.escrowLabel}>Co-Op workspace</Text>
            <Text style={styles.escrowEmerald}>LIVE PORTAL</Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/consultant/dashboard' as never)}
            style={styles.textArrowRow}
          >
            <Text style={styles.amberLinkText}>Open Advisor Co-Op Portal</Text>
            <ArrowRight size={14} color={COLORS.goldInk} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. Value Propositions */}
      <View style={styles.bandStone}>
        <Text style={styles.eyebrow}>Co-Op Brokerage Model</Text>
        <Text style={styles.h2}>
          Why M&amp;A brokers co-broke with{' '}
          <Text style={styles.h2Amber}>ResaleHub</Text>
        </Text>
        <Text style={styles.lead}>
          We supply the buyer flow, certified P&amp;L packaging, and franchisor brand relationships
          so you close more deals with higher predictability.
        </Text>

        <View style={styles.stack14}>
          {[
            {
              icon: <Handshake size={20} color="#92400E" />,
              title: 'Guaranteed 50/50 Splits',
              body: 'When you bring a pre-qualified buyer to an active ResaleHub listing, or refer a franchise seller into our studio, your 50% commission is legally protected in escrow.',
            },
            {
              icon: <ShieldCheck size={20} color="#92400E" />,
              title: 'Protected Buyer Non-Circumvent',
              body: 'Register your prospective buyers with 12-month client exclusivity across all inventory in our network.',
            },
            {
              icon: <Award size={20} color="#92400E" />,
              title: 'Turnkey Virtual Data Rooms',
              body: 'Stop chasing tax returns and lease amendments. Our analyst team creates institutional VDR dossiers ready for immediate SBA lender underwriting.',
            },
          ].map((c) => (
            <View key={c.title} style={styles.valueCard}>
              <View style={styles.amberSoftBadge}>{c.icon}</View>
              <Text style={styles.cardHeading}>{c.title}</Text>
              <Text style={styles.lead}>{c.body}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 3. Commission Split Table */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'splits')}
        style={styles.bandWhite}
      >
        <Text style={styles.eyebrow}>Schedule</Text>
        <Text style={styles.h2}>
          Commission split <Text style={styles.h2Amber}>structure</Text>
        </Text>

        <View style={styles.splitStack}>
          {COMMISSION_ROWS.map((row) => (
            <View key={row.val} style={styles.splitCard}>
              <View style={styles.splitHead}>
                <Text style={styles.splitVal}>{row.val}</Text>
                <Text style={styles.splitCoop}>{row.coop}</Text>
              </View>
              <Text style={styles.splitMeta}>
                Total Success Fee: <Text style={styles.boldInk}>{row.fee}</Text> · {row.escrow}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* 4. Advisor Registration Form */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'register')}
        style={styles.bandStone}
      >
        <View style={styles.formCard}>
          <Text style={styles.eyebrow}>Partner Onboarding</Text>
          <Text style={styles.h2}>
            Join as certified <Text style={styles.h2Amber}>advisor</Text>
          </Text>
          <Text style={styles.lead}>
            Gain access to co-brokerage inventory and submit buyer registrations.
          </Text>

          <TouchableOpacity
            onPress={() => router.push('/consultant/dashboard' as never)}
            style={styles.outlinePillBtn}
          >
            <Text style={styles.outlinePillText}>Open Advisor Co-Op Portal</Text>
            <ArrowRight size={14} color="#D97706" />
          </TouchableOpacity>

          {registered ? (
            <View style={styles.successBox}>
              <CheckCircle2 size={32} color={COLORS.emerald} />
              <Text style={styles.successTitle}>Advisor Application Approved</Text>
              <Text style={styles.lead}>
                Welcome to the network! Check your email for your Co-Op Broker Agreement and
                immediate access to confidential off-market inventory.
              </Text>
            </View>
          ) : (
            <View style={{ marginTop: 16 }}>
              {submitError ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{submitError}</Text>
                </View>
              ) : null}

              <Text style={styles.inputLabel}>Advisor Full Name</Text>
              <TextInput
                value={formData.name}
                onChangeText={(t) => setFormData({ ...formData, name: t })}
                placeholder="e.g. Robert Vance, CBI"
                placeholderTextColor={COLORS.inkMuted}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>Brokerage Firm / Agency</Text>
              <TextInput
                value={formData.firm}
                onChangeText={(t) => setFormData({ ...formData, firm: t })}
                placeholder="e.g. Alliance Business Brokers"
                placeholderTextColor={COLORS.inkMuted}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>Business Email</Text>
              <TextInput
                value={formData.email}
                onChangeText={(t) => setFormData({ ...formData, email: t })}
                placeholder="robert@alliancebrokers.com"
                placeholderTextColor={COLORS.inkMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />

              <Text style={styles.inputLabel}>Direct Phone Number</Text>
              <TextInput
                value={formData.phone}
                onChangeText={(t) => setFormData({ ...formData, phone: t })}
                placeholder="+1 (555) 234-5678"
                placeholderTextColor={COLORS.inkMuted}
                keyboardType="phone-pad"
                style={styles.input}
              />

              <Text style={styles.inputLabel}>Years in M&amp;A / Brokerage</Text>
              <View style={styles.chipRow}>
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => setFormData({ ...formData, experienceYears: opt })}
                    style={[
                      styles.choiceChip,
                      formData.experienceYears === opt && styles.choiceChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        formData.experienceYears === opt && styles.choiceChipTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Primary Franchise Sector</Text>
              <View style={styles.chipRow}>
                {SPECIALTY_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => setFormData({ ...formData, specialty: opt })}
                    style={[
                      styles.choiceChip,
                      formData.specialty === opt && styles.choiceChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        formData.specialty === opt && styles.choiceChipTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                disabled={submitting}
                onPress={handleSubmit}
                style={[styles.amberBtn, { marginTop: 20 }, submitting && { opacity: 0.6 }]}
              >
                {submitting ? (
                  <ActivityIndicator color={COLORS.vault} />
                ) : (
                  <>
                    <Text style={styles.amberBtnText}>Register as Advisor Partner</Text>
                    <Send size={15} color={COLORS.vault} />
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
  heroWorkspaceBand: { backgroundColor: COLORS.vault, paddingHorizontal: 18, paddingBottom: 28 },
  escrowCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(252, 211, 77, 0.3)',
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    padding: 20,
  },
  wsEyebrowGold: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: COLORS.goldInk },
  escrowTitle: { marginTop: 6, fontSize: 20, fontWeight: '700', color: '#FFFFFF', marginBottom: 10 },
  escrowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  escrowLabel: { fontSize: 13.5, color: '#CBD5E1' },
  escrowGold: { fontSize: 17, fontWeight: '700', color: COLORS.goldInk },
  escrowWhite: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },
  escrowEmerald: { fontSize: 11.5, fontWeight: '700', color: '#6EE7B7', letterSpacing: 0.8 },
  textArrowRow: { marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 6 },
  amberLinkText: { fontSize: 13.5, fontWeight: '700', color: COLORS.goldInk },
  bandStone: { backgroundColor: COLORS.mist, paddingHorizontal: 18, paddingVertical: 32 },
  bandWhite: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.rule,
    paddingHorizontal: 18,
    paddingVertical: 32,
  },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: COLORS.seal },
  h2: { marginTop: 10, fontSize: 28, fontWeight: '700', color: COLORS.ink, lineHeight: 33, letterSpacing: -0.6 },
  h2Amber: { color: '#D97706' },
  lead: { marginTop: 10, fontSize: 14, color: COLORS.inkSoft, lineHeight: 21 },
  stack14: { marginTop: 20, gap: 14 },
  valueCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 20,
  },
  amberSoftBadge: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: COLORS.sealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeading: { marginTop: 14, fontSize: 19, fontWeight: '700', color: COLORS.ink },
  splitStack: { marginTop: 20, gap: 12 },
  splitCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    padding: 18,
  },
  splitHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  splitVal: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  splitCoop: { fontSize: 14, fontWeight: '700', color: COLORS.seal },
  splitMeta: { marginTop: 6, fontSize: 13, color: COLORS.inkSoft },
  boldInk: { fontWeight: '700', color: COLORS.ink },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 22,
  },
  outlinePillBtn: {
    marginTop: 14,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  outlinePillText: { fontSize: 13, fontWeight: '600', color: COLORS.ink },
  successBox: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  successTitle: { fontSize: 19, fontWeight: '700', color: COLORS.ink },
  errorBanner: {
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
  },
  errorBannerText: { fontSize: 12.5, fontWeight: '600', color: COLORS.danger },
  inputLabel: { marginTop: 12, marginBottom: 6, fontSize: 12.5, fontWeight: '600', color: '#334155' },
  input: {
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: COLORS.mist,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14.5,
    color: COLORS.ink,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choiceChip: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  choiceChipActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  choiceChipText: { fontSize: 12, fontWeight: '600', color: COLORS.inkSoft },
  choiceChipTextActive: { color: COLORS.goldInk },
});
