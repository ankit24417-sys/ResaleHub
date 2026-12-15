import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Briefcase } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, formatCurrency } from '@/lib/api';
import { CATEGORIES, COLORS } from '@/theme/theme';
import { Listing } from '@/types';
import { SitePage } from '@/components/SitePage';
import { WorkspaceHeaderMobile, WorkspaceAuthGuardMobile } from '@/components/WorkspaceHeaderMobile';
import { TerritoryMapMobile } from '@/components/TerritoryMapMobile';

const SELECTABLE_CATEGORIES = CATEGORIES.filter((c) => c !== 'All Categories');

const METRO_PRESETS = [
  { label: 'Denver Metro, CO', lat: '39.7550', lng: '-104.9850', state: 'CO' },
  { label: 'Austin Corridor, TX', lat: '30.2672', lng: '-97.7431', state: 'TX' },
  { label: 'Dallas / Fort Worth, TX', lat: '32.7767', lng: '-96.7970', state: 'TX' },
  { label: 'Phoenix Metro, AZ', lat: '33.4484', lng: '-112.0740', state: 'AZ' },
  { label: 'New York Metro, NY', lat: '40.7128', lng: '-74.0060', state: 'NY' },
  { label: 'Charlotte Metro, NC', lat: '35.2271', lng: '-80.8431', state: 'NC' },
];

function buildGeoJsonPolygonFromCenter(
  centerLat: number,
  centerLng: number,
  radiusMiles: number,
  sides = 8
): number[][][] {
  const safeLat = Number.isFinite(centerLat) ? centerLat : 39.755;
  const safeLng = Number.isFinite(centerLng) ? centerLng : -104.985;
  const safeRadius = Math.max(1, Math.min(50, Number.isFinite(radiusMiles) ? radiusMiles : 5));
  const latDelta = safeRadius / 69.0;
  const lngDelta = safeRadius / (69.0 * Math.max(0.2, Math.cos((safeLat * Math.PI) / 180)));

  const ring: number[][] = [];
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2;
    ring.push([
      Number((safeLng + Math.cos(angle) * lngDelta).toFixed(5)),
      Number((safeLat + Math.sin(angle) * latDelta).toFixed(5)),
    ]);
  }
  ring.push([...ring[0]]);
  return [ring];
}

export default function SellerCreatePage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    publicTitle: '',
    category: 'Food & Beverage',
    region: '',
    state: 'CO',
    teaserSummary: '',
    highlight1: '',
    highlight2: '',
    askingPrice: '950000',
    cashFlow: '280000',
    grossRevenue: '1450000',
    inventory: '25000',
    establishedYear: '2018',
    employeeCount: '8',
    brandName: '',
    legalEntity: '',
    exactAddress: '',
    city: '',
    zipCode: '',
    transferFee: '12500',
    minimumLiquidCapitalRequirement: '150000',
    minimumNetWorthRequirement: '450000',
    trainingDurationWeeks: '3',
    centerLat: '39.7550',
    centerLng: '-104.9850',
    radiusMiles: '5',
  });

  const computedTerritory = useMemo(
    () =>
      buildGeoJsonPolygonFromCenter(
        Number(formData.centerLat),
        Number(formData.centerLng),
        Number(formData.radiusMiles)
      ),
    [formData.centerLat, formData.centerLng, formData.radiusMiles]
  );

  const handlePublish = async () => {
    if (!formData.publicTitle.trim() || !formData.region.trim() || !formData.teaserSummary.trim()) {
      Alert.alert('Step 1 Incomplete', 'Complete public title, region, and teaser summary.');
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const revNum = Number(formData.grossRevenue) || 1450000;
      const cfNum = Number(formData.cashFlow) || 280000;
      const highlights = [formData.highlight1, formData.highlight2].filter((h) => h.trim().length > 0);

      const res = await apiFetch<{ success: boolean; listing: Listing; message: string }>(
        '/listings',
        {
          method: 'POST',
          body: JSON.stringify({
            publicTitle: formData.publicTitle.trim(),
            category: formData.category,
            region: formData.region.trim(),
            state: formData.state.trim().toUpperCase().slice(0, 2) || 'CO',
            askingPrice: Number(formData.askingPrice) || 950000,
            cashFlow: cfNum,
            grossRevenue: revNum,
            inventory: Number(formData.inventory) || 0,
            establishedYear: Number(formData.establishedYear) || 2018,
            employeeCount: Number(formData.employeeCount) || 8,
            teaserSummary: formData.teaserSummary.trim(),
            highlights: highlights.length > 0 ? highlights : ['Turnkey franchised unit backed by 3-yr P&Ls'],
            territoryCoordinates: computedTerritory,
            privateData: {
              brandName: formData.brandName.trim() || formData.publicTitle.trim(),
              legalEntity: formData.legalEntity.trim() || 'Commercial Operating LLC',
              exactAddress: formData.exactAddress.trim() || '100 Main St',
              city: formData.city.trim() || formData.region.split(',')[0] || 'Metro',
              zipCode: formData.zipCode.trim() || '80202',
              pnlBreakdown: {
                annualGrossRevenue: revNum,
                costOfGoodsSold: Math.round(revNum * 0.3),
                grossProfit: Math.round(revNum * 0.7),
                operatingExpenses: Math.round(cfNum * 0.8),
                payroll: Math.round(cfNum * 0.9),
                royalties: Math.round(revNum * 0.06),
                marketingFund: Math.round(revNum * 0.02),
                rentAndLease: 66000,
                ebitda: cfNum,
                netDiscretionaryEarnings: cfNum,
              },
              franchisorApprovalDetails: {
                franchiseFee: 45000,
                transferFee: Number(formData.transferFee) || 12500,
                minimumLiquidCapitalRequirement: Number(formData.minimumLiquidCapitalRequirement) || 150000,
                minimumNetWorthRequirement: Number(formData.minimumNetWorthRequirement) || 450000,
                trainingDurationWeeks: Number(formData.trainingDurationWeeks) || 3,
              },
            },
          }),
        }
      );

      Alert.alert('Listing Published', res.message || 'Published confidentially.');
      router.replace(`/listings/${res.listing._id}` as never);
    } catch (err) {
      Alert.alert('Publish Failed', err instanceof Error ? err.message : 'Unable to save listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SitePage>
      <WorkspaceHeaderMobile
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          { label: 'Seller Studio' },
        ]}
        title="5-Step Confidential"
        highlightWord="Listing Studio"
        subtitle="Construct your anonymized blind teaser, audited P&L schedule, and GeoJSON territory polygon cleanly."
        tabs={[
          { label: 'Listing Studio', href: '/seller/create', active: true },
          { label: 'Offers Pipeline', href: '/seller/offers' },
          { label: 'Blind Resales', href: '/#listings-grid' },
        ]}
        actions={
          <TouchableOpacity
            onPress={() => router.push('/seller/offers' as never)}
            style={styles.headerActionBtn}
          >
            <Briefcase size={14} color="#FFFFFF" />
            <Text style={styles.headerActionText}>PURCHASE OFFERS</Text>
          </TouchableOpacity>
        }
      />

      <WorkspaceAuthGuardMobile
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['seller', 'admin', 'consultant']}
        loginRedirect="/seller/create"
        portalName="Seller Listing Studio"
      >
        <View style={styles.bodyPad}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stepTabs}
          >
            {[
              { id: 1, label: '1. Blind Profile' },
              { id: 2, label: '2. Financials' },
              { id: 3, label: '3. Private VDR' },
              { id: 4, label: '4. GeoJSON Map' },
              { id: 5, label: '5. Publish' },
            ].map((s) => (
              <TouchableOpacity
                key={s.id}
                onPress={() => setStep(s.id)}
                style={[styles.stepPill, step === s.id && styles.stepPillActive]}
              >
                <Text style={[styles.stepPillText, step === s.id && styles.stepPillTextActive]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.card}>
            {step === 1 ? (
              <>
                <View style={styles.shieldRow}>
                  <Lock size={14} color={COLORS.emerald} />
                  <Text style={styles.shieldText}>TIER 1 BLIND TEASER — PUBLICLY INDEXED</Text>
                </View>

                <Text style={styles.label}>ANONYMIZED PUBLIC TITLE</Text>
                <TextInput
                  value={formData.publicTitle}
                  onChangeText={(t) => setFormData({ ...formData, publicTitle: t })}
                  placeholder="High-Volume Drive-Thru Coffee — Metro Corridor"
                  style={styles.input}
                />

                <Text style={styles.label}>FRANCHISE SECTOR</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  {SELECTABLE_CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setFormData({ ...formData, category: cat })}
                      style={[styles.chip, formData.category === cat && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, formData.category === cat && styles.chipTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <View style={styles.row2}>
                  <View style={{ flex: 2 }}>
                    <Text style={styles.label}>METRO REGION</Text>
                    <TextInput
                      value={formData.region}
                      onChangeText={(t) => setFormData({ ...formData, region: t })}
                      placeholder="Denver Metro, CO"
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>STATE</Text>
                    <TextInput
                      value={formData.state}
                      onChangeText={(t) => setFormData({ ...formData, state: t })}
                      maxLength={2}
                      autoCapitalize="characters"
                      style={styles.input}
                    />
                  </View>
                </View>

                <Text style={styles.label}>EXECUTIVE BLIND SUMMARY</Text>
                <TextInput
                  value={formData.teaserSummary}
                  onChangeText={(t) => setFormData({ ...formData, teaserSummary: t })}
                  placeholder="Turnkey unit operating 7 years with trained general manager..."
                  multiline
                  style={[styles.input, { minHeight: 84 }]}
                />

                <Text style={styles.label}>KEY INVESTMENT HIGHLIGHT 1 (OPTIONAL)</Text>
                <TextInput
                  value={formData.highlight1}
                  onChangeText={(t) => setFormData({ ...formData, highlight1: t })}
                  placeholder="Same-store sales up 14% YoY"
                  style={styles.input}
                />
              </>
            ) : step === 2 ? (
              <>
                <Text style={styles.label}>ASKING PRICE ($)</Text>
                <TextInput
                  value={formData.askingPrice}
                  onChangeText={(t) => setFormData({ ...formData, askingPrice: t })}
                  keyboardType="numeric"
                  style={styles.input}
                />
                <Text style={styles.label}>ADJUSTED CASH FLOW / SDE ($)</Text>
                <TextInput
                  value={formData.cashFlow}
                  onChangeText={(t) => setFormData({ ...formData, cashFlow: t })}
                  keyboardType="numeric"
                  style={styles.input}
                />
                <Text style={styles.label}>ANNUAL GROSS REVENUE ($)</Text>
                <TextInput
                  value={formData.grossRevenue}
                  onChangeText={(t) => setFormData({ ...formData, grossRevenue: t })}
                  keyboardType="numeric"
                  style={styles.input}
                />
                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>EST. YEAR</Text>
                    <TextInput
                      value={formData.establishedYear}
                      onChangeText={(t) => setFormData({ ...formData, establishedYear: t })}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>STAFF COUNT</Text>
                    <TextInput
                      value={formData.employeeCount}
                      onChangeText={(t) => setFormData({ ...formData, employeeCount: t })}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                </View>
              </>
            ) : step === 3 ? (
              <>
                <Text style={styles.stepNote}>
                  Encrypted behind Form NDA-2026-FRANCHISE — hidden until buyer verification passes.
                </Text>
                <Text style={styles.label}>FRANCHISE BRAND &amp; UNIT #</Text>
                <TextInput
                  value={formData.brandName}
                  onChangeText={(t) => setFormData({ ...formData, brandName: t })}
                  placeholder="e.g. Brand Concept #412"
                  style={styles.input}
                />
                <Text style={styles.label}>OPERATING LEGAL ENTITY</Text>
                <TextInput
                  value={formData.legalEntity}
                  onChangeText={(t) => setFormData({ ...formData, legalEntity: t })}
                  placeholder="Front Range Operators LLC"
                  style={styles.input}
                />
                <Text style={styles.label}>EXACT STREET ADDRESS</Text>
                <TextInput
                  value={formData.exactAddress}
                  onChangeText={(t) => setFormData({ ...formData, exactAddress: t })}
                  placeholder="1450 Market St, Suite 100"
                  style={styles.input}
                />
                <View style={styles.row2}>
                  <View style={{ flex: 2 }}>
                    <Text style={styles.label}>CITY</Text>
                    <TextInput
                      value={formData.city}
                      onChangeText={(t) => setFormData({ ...formData, city: t })}
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>ZIP</Text>
                    <TextInput
                      value={formData.zipCode}
                      onChangeText={(t) => setFormData({ ...formData, zipCode: t })}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                </View>
              </>
            ) : step === 4 ? (
              <>
                <Text style={styles.label}>METRO TERRITORY PRESET</Text>
                <View style={styles.chipRowWrap}>
                  {METRO_PRESETS.map((p) => (
                    <TouchableOpacity
                      key={p.label}
                      onPress={() =>
                        setFormData({
                          ...formData,
                          region: formData.region || p.label,
                          state: p.state,
                          centerLat: p.lat,
                          centerLng: p.lng,
                        })
                      }
                      style={[
                        styles.chip,
                        formData.centerLat === p.lat && styles.chipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          formData.centerLat === p.lat && styles.chipTextActive,
                        ]}
                      >
                        {p.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>RADIUS (MILES)</Text>
                    <TextInput
                      value={formData.radiusMiles}
                      onChangeText={(t) => setFormData({ ...formData, radiusMiles: t })}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>TRANSFER FEE ($)</Text>
                    <TextInput
                      value={formData.transferFee}
                      onChangeText={(t) => setFormData({ ...formData, transferFee: t })}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                </View>

                <View style={{ marginTop: 12 }}>
                  <TerritoryMapMobile
                    region={formData.region || 'Selected Territory'}
                    coordinates={computedTerritory}
                  />
                </View>
              </>
            ) : (
              <View style={styles.reviewBox}>
                <Text style={styles.reviewTitle}>REVIEW CONFIDENTIAL TEASER &amp; PUBLISH</Text>
                <Text style={styles.reviewItem}>Title: {formData.publicTitle || 'Untitled'}</Text>
                <Text style={styles.reviewItem}>
                  Region: {formData.region || 'Pending'} ({formData.state}) • {formData.category}
                </Text>
                <Text style={styles.reviewItem}>
                  Asking: {formatCurrency(Number(formData.askingPrice) || 0)} • Cash Flow:{' '}
                  {formatCurrency(Number(formData.cashFlow) || 0)}
                </Text>
                <Text style={styles.reviewItem}>
                  Protected Brand: {formData.brandName || 'Matches Public Title'}
                </Text>
              </View>
            )}

            <View style={styles.wizardFooter}>
              {step > 1 ? (
                <TouchableOpacity onPress={() => setStep(step - 1)} style={styles.prevBtn}>
                  <ArrowLeft size={15} color={COLORS.ink} />
                  <Text style={styles.prevText}>PREVIOUS</Text>
                </TouchableOpacity>
              ) : null}

              {step < 5 ? (
                <TouchableOpacity onPress={() => setStep(step + 1)} style={styles.nextBtn}>
                  <Text style={styles.nextText}>NEXT STEP</Text>
                  <ArrowRight size={15} color="#FFFFFF" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  disabled={submitting}
                  onPress={handlePublish}
                  style={styles.nextBtn}
                >
                  {submitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <CheckCircle2 size={15} color="#FFFFFF" />
                      <Text style={styles.nextText}>PUBLISH TO MARKETPLACE</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </WorkspaceAuthGuardMobile>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  headerActionBtn: {
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerActionText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
  bodyPad: { padding: 16, gap: 12 },
  stepTabs: { gap: 8, paddingBottom: 4 },
  stepPill: {
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  stepPillActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  stepPillText: { fontSize: 11.5, fontWeight: '800', color: COLORS.inkSoft },
  stepPillTextActive: { color: COLORS.gold },
  card: { backgroundColor: COLORS.card, borderRadius: 6, borderWidth: 1, borderColor: COLORS.rule, padding: 16, gap: 8 },
  shieldRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  shieldText: { fontSize: 10.5, fontWeight: '800', color: COLORS.emerald, letterSpacing: 0.6 },
  stepNote: { fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 18 },
  label: { fontSize: 10.5, fontWeight: '800', color: COLORS.ink, letterSpacing: 0.6, marginTop: 8, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.mist,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.ink,
  },
  row2: { flexDirection: 'row', gap: 10 },
  chipRow: { gap: 6, paddingVertical: 4 },
  chipRowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderWidth: 1, borderColor: COLORS.rule, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 7 },
  chipActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  chipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
  chipTextActive: { color: COLORS.gold },
  reviewBox: { gap: 8, paddingVertical: 6 },
  reviewTitle: { fontSize: 12, fontWeight: '800', color: COLORS.emerald, letterSpacing: 0.6 },
  reviewItem: { fontSize: 13.5, color: COLORS.ink, lineHeight: 20, fontWeight: '600' },
  wizardFooter: { flexDirection: 'row', gap: 10, marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: COLORS.ruleMuted },
  prevBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  prevText: { fontSize: 12, fontWeight: '800', color: COLORS.ink },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingVertical: 13,
  },
  nextText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
});
