import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { ShieldCheck, TrendingUp, FileCheck, CheckCircle2, Send } from 'lucide-react-native';
import { apiFetch } from '@/lib/api';
import { COLORS } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';

const WORKFLOW_STAGES = [
  { step: '01', title: 'Automated Candidate Financial Screen', desc: 'Verify liquid capital ($150k+) and net worth criteria automatically against your brand standards before releasing confidential store units.' },
  { step: '02', title: 'Digital Discovery Day & Interview', desc: 'Schedule and record virtual discovery sessions directly inside the brand portal with integrated candidate evaluation scorecards.' },
  { step: '03', title: 'Franchisor Transfer Committee Signoff', desc: 'One-click executive voting and formal transfer approval memo issuance directly to buyer, seller, and legal counsel.' },
  { step: '04', title: 'Franchise Agreement & Lease Assignment', desc: 'Automated document distribution with DocuSign integration for new 10-year franchise agreements and commercial lease assumption riders.' },
  { step: '05', title: 'Mandatory Operator Training Tracking', desc: 'Track buyer progress through corporate operational academies, manager certifications, and POS system onboarding modules.' },
  { step: '06', title: 'Closing & Escrow Fee Disbursement', desc: 'Receive corporate transfer fees ($10,000 - $20,000) directly from escrow prior to final point-of-sale store license cutover.' },
];

const UNIT_OPTIONS = ['25 - 50 Units', '50 - 200 Units', '200 - 500 Units', '500+ Units'];

export default function FranchisorsPage() {
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});

  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    corporateEmail: '',
    franchiseBrand: '',
    unitCount: '50 - 200 Units',
    notes: '',
  });

  const scrollToKey = (key: string) => {
    const y = anchorOffsets.current[key];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y, animated: true });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiFetch('/inquiries/demo', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setDemoSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to reach advisory server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SitePage scrollRef={scrollRef} anchorOffsets={anchorOffsets}>
      <PageHeaderMobile
        title="CORPORATE TRANSFER"
        highlightWord="MANAGEMENT"
        subtitle="Protect system-wide brand equity and eliminate dark store risk. Centralize candidate audits, transfer approvals, and fee collections in one automated portal."
        bgImageUrl="/assets/images/hero-franchisors-enterprise.jpg"
      >
        <TouchableOpacity onPress={() => scrollToKey('demo-form')} style={styles.heroPrimaryBtn}>
          <Text style={styles.heroBtnText}>REQUEST CORPORATE DEMO</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => scrollToKey('workflow')} style={styles.heroSecondaryBtn}>
          <Text style={styles.heroBtnText}>VIEW TRANSFER PROTOCOL</Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      <View style={styles.bandMist}>
        <Text style={styles.h2}>
          WHY LEADING BRANDS PARTNER WITH <Text style={styles.h2Emerald}>RESALEHUB</Text>
        </Text>
        <Text style={styles.sub}>
          Franchise transfers are notoriously vulnerable to poor operator handoffs and unapproved sales. We bring order and strict compliance to the resale lifecycle.
        </Text>

        <View style={styles.cardGroup}>
          {[
            { icon: <ShieldCheck size={20} color={COLORS.seal} />, title: 'Zero Unqualified Operators', body: "Every buyer must surpass your brand's specific liquidity, net worth, and criminal background standards before being presented for discovery interviews." },
            { icon: <TrendingUp size={20} color={COLORS.emerald} />, title: 'Royalty Continuity Preservation', body: 'Prevent revenue drops from tired or retiring franchisees. Transition underperforming stores to well-capitalized, growth-oriented multi-unit operators.' },
            { icon: <FileCheck size={20} color={COLORS.sapphire} />, title: 'Remodel & PIP Enforcement', body: 'Tie resale transfer approval to Property Improvement Plans (PIP) and mandatory equipment upgrades funded through buyer escrow deposits.' },
          ].map((b) => (
            <View key={b.title} style={styles.whiteCard}>
              {b.icon}
              <Text style={styles.cardTitle}>{b.title}</Text>
              <Text style={styles.bodyText}>{b.body}</Text>
            </View>
          ))}
        </View>
      </View>

      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'workflow')}
        style={styles.bandVault}
      >
        <Text style={styles.h2White}>
          6-STAGE CORPORATE <Text style={styles.gold}>APPROVAL PIPELINE</Text>
        </Text>
        <Text style={styles.subVault}>
          Maintain full audit trails for legal compliance and franchise disclosure alignment.
        </Text>

        <View style={styles.cardGroup}>
          {WORKFLOW_STAGES.map((st) => (
            <View key={st.step} style={styles.vaultCard}>
              <Text style={styles.stageLabel}>STAGE {st.step}</Text>
              <Text style={styles.vaultTitle}>{st.title}</Text>
              <Text style={styles.vaultBody}>{st.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'demo-form')}
        style={styles.bandMist}
      >
        <View style={styles.formCard}>
          <Text style={styles.h2}>
            REQUEST ENTERPRISE <Text style={styles.h2Emerald}>PORTAL DEMO</Text>
          </Text>
          <Text style={styles.sub}>
            Discover how our team handles resales for 80+ national franchise brands.
          </Text>

          {demoSubmitted ? (
            <View style={styles.successBox}>
              <CheckCircle2 size={36} color={COLORS.emerald} />
              <Text style={styles.successTitle}>DEMO REQUEST RECEIVED</Text>
              <Text style={styles.bodyText}>
                Our Corporate Brand VP will contact you within 2 business hours to configure your staging portal and transfer fee schedules.
              </Text>
            </View>
          ) : (
            <View style={styles.formFields}>
              {submitError ? (
                <View style={styles.errBox}>
                  <Text style={styles.errText}>{submitError}</Text>
                </View>
              ) : null}

              <Text style={styles.label}>YOUR NAME &amp; TITLE</Text>
              <TextInput
                value={formData.name}
                onChangeText={(t) => setFormData({ ...formData, name: t })}
                placeholder="e.g. Sarah Jenkins (VP Franchise Development)"
                style={styles.input}
              />

              <Text style={styles.label}>CORPORATE EMAIL</Text>
              <TextInput
                value={formData.corporateEmail}
                onChangeText={(t) => setFormData({ ...formData, corporateEmail: t })}
                placeholder="sarah@franchisebrand.com"
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />

              <Text style={styles.label}>FRANCHISE BRAND NAME</Text>
              <TextInput
                value={formData.franchiseBrand}
                onChangeText={(t) => setFormData({ ...formData, franchiseBrand: t })}
                placeholder="e.g. Jersey Subs, FitStudio, etc."
                style={styles.input}
              />

              <Text style={styles.label}>SYSTEM UNIT COUNT</Text>
              <View style={styles.unitChips}>
                {UNIT_OPTIONS.map((u) => (
                  <TouchableOpacity
                    key={u}
                    onPress={() => setFormData({ ...formData, unitCount: u })}
                    style={[styles.unitChip, formData.unitCount === u && styles.unitChipActive]}
                  >
                    <Text
                      style={[
                        styles.unitChipText,
                        formData.unitCount === u && styles.unitChipTextActive,
                      ]}
                    >
                      {u}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>SPECIFIC RESALE OR TRANSFER OBJECTIVES</Text>
              <TextInput
                value={formData.notes}
                onChangeText={(t) => setFormData({ ...formData, notes: t })}
                placeholder="Share details regarding your current resale pipeline..."
                multiline
                style={[styles.input, { minHeight: 80 }]}
              />

              <TouchableOpacity
                disabled={submitting}
                onPress={handleSubmit}
                style={[styles.heroPrimaryBtn, { marginTop: 10 }, submitting && { opacity: 0.6 }]}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.heroBtnText}>SUBMIT DEMO REQUEST</Text>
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
  sub: { fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 20, marginTop: 8, marginBottom: 16 },
  subVault: { fontSize: 13.5, color: COLORS.vaultMuted, lineHeight: 20, marginTop: 8, marginBottom: 16 },
  cardGroup: { gap: 10 },
  whiteCard: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 16, gap: 7 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase' },
  bodyText: { fontSize: 13, color: COLORS.inkSoft, lineHeight: 19 },
  vaultCard: { backgroundColor: COLORS.vaultSurface, borderRadius: 6, borderWidth: 1, borderColor: COLORS.vaultRule, padding: 16, gap: 6 },
  stageLabel: { color: COLORS.gold, fontSize: 12.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  vaultTitle: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800', textTransform: 'uppercase' },
  vaultBody: { color: COLORS.vaultMuted, fontSize: 13, lineHeight: 19 },
  formCard: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 18 },
  formFields: { gap: 10 },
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
  unitChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  unitChip: {
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  unitChipActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  unitChipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
  unitChipTextActive: { color: COLORS.gold },
  successBox: { paddingVertical: 24, alignItems: 'center', gap: 10 },
  successTitle: { fontSize: 18, fontWeight: '800', color: COLORS.ink },
});
