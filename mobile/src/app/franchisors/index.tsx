import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { CheckCircle2, ArrowRight } from 'lucide-react-native';
import { apiFetch } from '@/lib/api';
import { COLORS, RADII } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { PageHeaderMobile } from '@/components/PageHeaderMobile';

const STAGES = [
  {
    num: '01',
    kicker: 'Scope and intake',
    title: 'Open the transfer with the right context',
    desc: 'Capture unit and ownership details, sale intent, territory considerations, and outstanding commitments. Keep the record private while the transfer team confirms scope and routing.',
  },
  {
    num: '02',
    kicker: 'Eligibility gates',
    title: 'Apply your liquidity, FICO, and net-worth floors',
    desc: 'Set brand-specific minimums for liquid capital, credit, and net worth. Screen against your requirements before advancing a prospect, with qualification status visible to authorized reviewers.',
  },
  {
    num: '03',
    kicker: 'Corporate diligence',
    title: 'Audit the buyer dossier before discovery day',
    desc: 'Review buyer credentials, financial evidence, ownership structure, and required acknowledgements in one organized file. Request missing items and document a clear go-forward decision before scheduling discovery.',
  },
  {
    num: '04',
    kicker: 'Discovery and decision',
    title: 'Move from qualified interest to an informed selection',
    desc: 'Coordinate discovery milestones and capture feedback, next steps, and approval status. Keep communications tied to the transfer so internal stakeholders can follow progress without losing context.',
  },
  {
    num: '05',
    kicker: 'FIP and transfer economics',
    title: 'Track remodel commitments and transfer fees',
    desc: 'Document required FIP work, completion expectations, transfer-fee obligations, and relevant approvals. Give the buyer, seller, and corporate team a shared view of what must be satisfied before closing.',
  },
  {
    num: '06',
    kicker: 'Closing and continuity',
    title: 'Activate the new operator without a dark-store gap',
    desc: 'Coordinate final conditions, training, and transfer milestones around an orderly handoff. Maintain visibility into unit status so royalty continuity and operating readiness stay central through close.',
  },
];

const PROGRAM_OPTIONS = [
  'Transfer Desk',
  'Corporate Review',
  'Enterprise Network',
  'Not sure yet',
];

export default function FranchisorsPage() {
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});

  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [program, setProgram] = useState('Corporate Review');
  const [message, setMessage] = useState('');

  const scrollToKey = (key: string) => {
    const y = anchorOffsets.current[key];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y, animated: true });
  };

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !organization.trim()) {
      setSubmitError('Full name, work email, and brand or organization are required.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiFetch('/inquiries/demo', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          corporateEmail: email.trim(),
          franchiseBrand: organization.trim(),
          unitCount: program || 'Transfer Desk',
          notes: message.trim(),
        }),
      });
      setDemoSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit demo request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SitePage scrollRef={scrollRef} anchorOffsets={anchorOffsets}>
      <PageHeaderMobile
        eyebrow="Corporate transfer program"
        title="Control every transfer."
        highlightWord="Protect every royalty."
        subtitle="Give your team one confidential, auditable path from seller notice to new-owner activation. ResaleHub brings buyer qualification, corporate review, remodel obligations, and transfer economics into a structured six-stage portal."
        bgImageUrl="/assets/images/hero-franchisors-enterprise.jpg"
      >
        <TouchableOpacity onPress={() => scrollToKey('demo')} style={styles.amberBtn}>
          <Text style={styles.amberBtnText}>Request a portal demo</Text>
          <ArrowRight size={15} color={COLORS.vault} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => scrollToKey('transfer-stages')} style={styles.glassBtn}>
          <Text style={styles.glassBtnText}>Explore the six stages</Text>
        </TouchableOpacity>
      </PageHeaderMobile>

      {/* Hero Stats & Unit Transfer Overview Card */}
      <View style={styles.heroWorkspaceBand}>
        <View style={styles.triStatRow}>
          <View style={styles.triStatCell}>
            <Text style={styles.triMetric}>One</Text>
            <Text style={styles.triLabel}>brand-controlled workflow</Text>
          </View>
          <View style={styles.triStatCell}>
            <Text style={styles.triMetric}>Six</Text>
            <Text style={styles.triLabel}>reviewable transfer stages</Text>
          </View>
          <View style={styles.triStatCell}>
            <Text style={styles.triMetric}>Zero</Text>
            <Text style={styles.triLabel}>dark-store handoffs by design</Text>
          </View>
        </View>

        <View style={styles.workspaceCard}>
          <View style={styles.wsHead}>
            <View>
              <Text style={styles.wsEyebrow}>Transfer workspace</Text>
              <Text style={styles.wsTitle}>Unit transfer overview</Text>
            </View>
            <View style={styles.confBadge}>
              <Text style={styles.confBadgeText}>CONFIDENTIAL</Text>
            </View>
          </View>

          <View style={styles.progressRow}>
            <View>
              <Text style={styles.progressLabel}>Current review</Text>
              <Text style={styles.progressVal}>Buyer dossier audit</Text>
            </View>
            <Text style={styles.progressCount}>03 / 06</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>

          <View style={styles.stagePreviewList}>
            {[
              { num: '01', label: 'Transfer intake', status: 'Complete', tone: 'emerald' },
              { num: '02', label: 'Buyer qualification', status: 'Complete', tone: 'emerald' },
              { num: '03', label: 'Dossier review', status: 'In review', tone: 'amber' },
              { num: '04', label: 'Discovery day', status: 'Next', tone: 'muted' },
            ].map((row, idx) => (
              <View key={row.num} style={[styles.stagePreviewRow, idx > 0 && styles.wsBorderTop]}>
                <View style={styles.stagePreviewLeft}>
                  <View
                    style={[
                      styles.miniBadge,
                      row.tone === 'emerald'
                        ? styles.miniBadgeEmerald
                        : row.tone === 'amber'
                        ? styles.miniBadgeAmber
                        : styles.miniBadgeMuted,
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniBadgeNum,
                        row.tone === 'emerald'
                          ? { color: '#6EE7B7' }
                          : row.tone === 'amber'
                          ? { color: COLORS.goldInk }
                          : { color: '#94A3B8' },
                      ]}
                    >
                      {row.num}
                    </Text>
                  </View>
                  <Text style={styles.stagePreviewTitle}>{row.label}</Text>
                </View>
                <Text
                  style={[
                    styles.stageStatusText,
                    row.tone === 'emerald'
                      ? { color: '#6EE7B7' }
                      : row.tone === 'amber'
                      ? { color: COLORS.goldInk }
                      : { color: '#64748B' },
                  ]}
                >
                  {row.status}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.wsPortalBox}>
            <Text style={styles.wsPortalNote}>
              Brand rules, reviewer notes, and outstanding requirements stay attached to the transfer
              record.
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/franchisor/dashboard' as never)}
              style={styles.textArrowRow}
            >
              <Text style={styles.amberLinkText}>Open Franchisor Transfer Portal</Text>
              <ArrowRight size={14} color={COLORS.goldInk} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 2. Six Stages */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'transfer-stages')}
        style={styles.bandStone}
      >
        <Text style={styles.eyebrow}>A governed path to ownership</Text>
        <Text style={styles.h2}>Six stages. Clear accountability.</Text>
        <Text style={styles.lead}>
          Replace scattered email approvals with a consistent sequence that keeps corporate,
          seller, and buyer aligned without exposing sensitive unit details too soon.
        </Text>

        <View style={styles.handoffBox}>
          <Text style={styles.eyebrow}>Built for the handoff</Text>
          <Text style={styles.handoffText}>
            Each stage records the decision, the owner, and the next required action, creating a
            reviewable transfer history for your team.
          </Text>
        </View>

        <View style={styles.stagesList}>
          {STAGES.map((st, idx) => (
            <View key={st.num} style={[styles.stageItem, idx > 0 && styles.borderTop]}>
              <Text style={styles.stageNum}>{st.num}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.stageKicker}>{st.kicker}</Text>
                <Text style={styles.stageTitle}>{st.title}</Text>
                <Text style={styles.stageDesc}>{st.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 3. Brand Rules */}
      <View style={styles.bandWhite}>
        <Text style={styles.eyebrow}>Brand rules, built into the process</Text>
        <Text style={styles.h2}>Protect the system while the unit changes hands.</Text>
        <Text style={styles.lead}>
          Set a consistent standard for who can acquire, what corporate must verify, and what must
          be complete before a transfer is considered ready.
        </Text>

        <View style={styles.darkCard}>
          <Text style={styles.wsEyebrowGold}>01 / Operator standards</Text>
          <Text style={styles.darkHeading}>Qualify to your brand&apos;s floor</Text>
          <Text style={styles.darkBody}>
            Configure minimum liquidity, FICO, and net-worth thresholds around your transfer policy.
            Make the gate visible before discovery, not after your team has invested time in a
            buyer who cannot qualify.
          </Text>
          <View style={styles.tagRow}>
            {['Liquidity', 'FICO', 'Net worth'].map((tag) => (
              <View key={tag} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.stoneCard}>
          <Text style={styles.eyebrow}>02 / Unit readiness</Text>
          <Text style={styles.cardHeading}>Keep the obligations visible through closing</Text>
          {[
            ['Buyer dossier', 'Review evidence, flag gaps, and record the decision before the discovery milestone.'],
            ['FIP requirements', 'Track remodel scope and completion expectations as transfer conditions, not loose follow-up.'],
            ['Transfer fees', 'Keep fee obligations and approvals in view alongside the closing sequence.'],
            ['Royalty continuity', 'Coordinate the handoff around operating readiness to reduce interruption and dark-store exposure.'],
          ].map(([title, desc]) => (
            <View key={title} style={styles.ruleRow}>
              <Text style={styles.ruleTitle}>{title}</Text>
              <Text style={styles.ruleDesc}>{desc}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 4. Programs */}
      <View style={styles.bandStone}>
        <Text style={styles.eyebrow}>Corporate transfer programs</Text>
        <Text style={styles.h2}>Choose the oversight your system needs.</Text>
        <Text style={styles.lead}>
          Start with consistent transfer administration, then add the depth of review and portfolio
          visibility that fits your brand&apos;s footprint.
        </Text>

        <View style={styles.programStack}>
          <View style={styles.programWhite}>
            <Text style={styles.eyebrow}>Program 01</Text>
            <Text style={styles.programTitle}>Transfer Desk</Text>
            <Text style={styles.programSub}>For brands establishing a consistent process</Text>
            <Text style={styles.lead}>
              A clear operating framework for confidential intake, core buyer qualification, stage
              tracking, and transfer coordination.
            </Text>
            <View style={styles.programBullets}>
              <Text style={styles.bulletDark}>• Six-stage transfer workspace</Text>
              <Text style={styles.bulletDark}>• Brand-set financial eligibility floors</Text>
              <Text style={styles.bulletDark}>• Shared milestone and status visibility</Text>
            </View>
          </View>

          <View style={styles.programAmber}>
            <Text style={styles.eyebrow}>Program 02 / Most requested</Text>
            <Text style={styles.programTitle}>Corporate Review</Text>
            <Text style={styles.programSub}>For teams managing active transfer volume</Text>
            <Text style={styles.lead}>
              Add an orderly corporate checkpoint before discovery day, plus a clearer line of
              sight into diligence, remodel commitments, and fee status.
            </Text>
            <View style={styles.programBullets}>
              <Text style={styles.bulletDark}>• Buyer dossier audit and review trail</Text>
              <Text style={styles.bulletDark}>• Discovery-readiness decision tracking</Text>
              <Text style={styles.bulletDark}>• FIP and transfer-fee milestone tracking</Text>
            </View>
          </View>

          <View style={styles.darkCard}>
            <Text style={styles.wsEyebrowGold}>Program 03</Text>
            <Text style={styles.darkHeading}>Enterprise Network</Text>
            <Text style={styles.darkBody}>
              Coordinate portfolio-level visibility across transfer teams while shaping the workflow
              to your internal policies and escalation paths.
            </Text>
            <View style={styles.programBullets}>
              <Text style={styles.bulletLight}>• Multi-brand or regional transfer oversight</Text>
              <Text style={styles.bulletLight}>• Portfolio visibility into approvals and readiness</Text>
              <Text style={styles.bulletLight}>• Program configuration aligned to corporate teams</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 5. Demo Form */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'demo')}
        style={styles.bandWhite}
      >
        <Text style={styles.eyebrow}>See the transfer portal</Text>
        <Text style={styles.h2}>Put your transfer standards into practice.</Text>
        <Text style={styles.lead}>
          Tell us how your brand handles buyer qualification and unit transfers. Our team will walk
          through the six-stage workflow and discuss a program fit for your corporate process.
        </Text>
        <TouchableOpacity onPress={() => Linking.openURL('mailto:advisor@resalehub.com')}>
          <Text style={styles.directEmail}>advisor@resalehub.com</Text>
        </TouchableOpacity>

        {demoSubmitted ? (
          <View style={styles.successCard}>
            <CheckCircle2 size={32} color={COLORS.emerald} />
            <Text style={styles.successTitle}>Corporate Demo Scheduled</Text>
            <Text style={styles.lead}>
              Thank you, {name}. Our Franchisor Solutions Team logged your inquiry for {organization}{' '}
              and will reach out to {email}.
            </Text>
            <TouchableOpacity
              onPress={() => {
                setDemoSubmitted(false);
                setName('');
                setEmail('');
                setOrganization('');
                setMessage('');
              }}
              style={styles.outlinePillBtn}
            >
              <Text style={styles.outlinePillText}>Submit another inquiry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.formCard}>
            {submitError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{submitError}</Text>
              </View>
            ) : null}

            <Text style={styles.inputLabel}>Full name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Work email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@company.com"
              placeholderTextColor={COLORS.inkMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Brand or organization</Text>
            <TextInput
              value={organization}
              onChangeText={setOrganization}
              placeholder="Company name"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Transfer program</Text>
            <View style={styles.chipRow}>
              {PROGRAM_OPTIONS.map((opt) => {
                const active = program === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => setProgram(opt)}
                    style={[styles.choiceChip, active && styles.choiceChipActive]}
                  >
                    <Text style={[styles.choiceChipText, active && styles.choiceChipTextActive]}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.inputLabel}>What would you like to review?</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Share your transfer volume, qualification standards, or workflow."
              placeholderTextColor={COLORS.inkMuted}
              multiline
              style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
            />

            <TouchableOpacity
              disabled={submitting}
              onPress={handleSubmit}
              style={[styles.amberBtn, { marginTop: 18 }, submitting && { opacity: 0.6 }]}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.vault} />
              ) : (
                <Text style={styles.amberBtnText}>Request a demo</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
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
  heroWorkspaceBand: { backgroundColor: COLORS.vault, paddingHorizontal: 18, paddingBottom: 28, gap: 18 },
  triStatRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 18,
    gap: 12,
  },
  triStatCell: { flex: 1 },
  triMetric: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  triLabel: { marginTop: 3, fontSize: 12, color: '#94A3B8', lineHeight: 17 },
  workspaceCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 20,
  },
  wsHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  wsEyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase', color: '#94A3B8' },
  wsEyebrowGold: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase', color: COLORS.goldInk },
  wsTitle: { marginTop: 4, fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  confBadge: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  confBadgeText: { fontSize: 10.5, fontWeight: '700', color: '#6EE7B7' },
  progressRow: { marginTop: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: 12.5, color: '#94A3B8' },
  progressVal: { marginTop: 2, fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
  progressCount: { fontSize: 13.5, fontWeight: '700', color: COLORS.goldInk },
  progressTrack: { marginTop: 10, height: 6, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  progressFill: { width: '50%', height: '100%', borderRadius: 99, backgroundColor: COLORS.goldBright },
  stagePreviewList: { marginTop: 16 },
  stagePreviewRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11 },
  wsBorderTop: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  stagePreviewLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  miniBadge: { width: 24, height: 24, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  miniBadgeEmerald: { backgroundColor: 'rgba(52, 211, 153, 0.15)' },
  miniBadgeAmber: { backgroundColor: 'rgba(251, 191, 36, 0.2)' },
  miniBadgeMuted: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  miniBadgeNum: { fontSize: 10.5, fontWeight: '700' },
  stagePreviewTitle: { fontSize: 13.5, color: '#E2E8F0', fontWeight: '500' },
  stageStatusText: { fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7 },
  wsPortalBox: {
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.2)',
    backgroundColor: 'rgba(251, 191, 36, 0.08)',
    padding: 14,
    gap: 8,
  },
  wsPortalNote: { fontSize: 12.5, color: '#CBD5E1', lineHeight: 18 },
  textArrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  amberLinkText: { fontSize: 13, fontWeight: '700', color: COLORS.goldInk },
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
  lead: { marginTop: 10, fontSize: 14, color: COLORS.inkSoft, lineHeight: 21 },
  handoffBox: {
    marginTop: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.card,
    padding: 16,
  },
  handoffText: { marginTop: 6, fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 20 },
  stagesList: { marginTop: 22, borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.rule },
  stageItem: { flexDirection: 'row', gap: 14, paddingVertical: 18 },
  borderTop: { borderTopWidth: 1, borderTopColor: COLORS.rule },
  stageNum: { fontSize: 13, fontWeight: '700', color: '#D97706', marginTop: 2 },
  stageKicker: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', color: '#94A3B8' },
  stageTitle: { marginTop: 6, fontSize: 18, fontWeight: '700', color: COLORS.ink },
  stageDesc: { marginTop: 6, fontSize: 14, color: COLORS.inkSoft, lineHeight: 21 },
  darkCard: { marginTop: 18, backgroundColor: COLORS.vault, borderRadius: RADII.card, padding: 22, gap: 10 },
  darkHeading: { fontSize: 22, fontWeight: '700', color: '#FFFFFF', lineHeight: 28 },
  darkBody: { fontSize: 14, color: '#CBD5E1', lineHeight: 21 },
  tagRow: { marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagPill: { borderRadius: RADII.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { fontSize: 12, color: '#E2E8F0', fontWeight: '500' },
  stoneCard: {
    marginTop: 16,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    padding: 22,
  },
  cardHeading: { marginTop: 6, fontSize: 20, fontWeight: '700', color: COLORS.ink, marginBottom: 10 },
  ruleRow: { borderTopWidth: 1, borderTopColor: COLORS.rule, paddingVertical: 12 },
  ruleTitle: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  ruleDesc: { marginTop: 4, fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 20 },
  programStack: { marginTop: 20, gap: 14 },
  programWhite: { borderRadius: RADII.card, borderWidth: 1, borderColor: COLORS.rule, backgroundColor: COLORS.card, padding: 20 },
  programAmber: { borderRadius: RADII.card, borderWidth: 1, borderColor: '#FCD34D', backgroundColor: '#FFFBEB', padding: 20 },
  programTitle: { marginTop: 6, fontSize: 21, fontWeight: '700', color: COLORS.ink },
  programSub: { marginTop: 4, fontSize: 13, color: COLORS.inkMuted },
  programBullets: { marginTop: 12, gap: 6 },
  bulletDark: { fontSize: 13.5, color: '#334155', lineHeight: 20 },
  bulletLight: { fontSize: 13.5, color: '#E2E8F0', lineHeight: 20 },
  directEmail: { marginTop: 14, fontSize: 14, fontWeight: '700', color: COLORS.seal },
  successCard: {
    marginTop: 20,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    padding: 26,
    alignItems: 'center',
    gap: 10,
  },
  successTitle: { fontSize: 20, fontWeight: '700', color: COLORS.ink },
  outlinePillBtn: {
    marginTop: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  outlinePillText: { fontSize: 13, fontWeight: '600', color: COLORS.ink },
  formCard: {
    marginTop: 20,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    padding: 20,
  },
  errorBanner: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
  },
  errorBannerText: { fontSize: 12.5, fontWeight: '600', color: COLORS.danger },
  inputLabel: {
    marginTop: 12,
    marginBottom: 6,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: COLORS.card,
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
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  choiceChipActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  choiceChipText: { fontSize: 12.5, fontWeight: '600', color: COLORS.inkSoft },
  choiceChipTextActive: { color: COLORS.goldInk },
});
