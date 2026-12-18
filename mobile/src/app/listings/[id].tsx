import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  Lock,
  ShieldCheck,
  FileText,
  Download,
  Fingerprint,
  CheckCircle2,
  Send,
  X,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, downloadAndOpenPdf, formatCurrency } from '@/lib/api';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { promptBiometricVerification } from '@/lib/biometrics';
import { Listing, NdaAgreementInfo, QualificationCheck } from '@/types';
import { COLORS } from '@/theme/theme';
import { SitePage } from '@/components/SitePage';
import { WorkspaceHeaderMobile } from '@/components/WorkspaceHeaderMobile';
import { TerritoryMapMobile } from '@/components/TerritoryMapMobile';
import { StatusPill } from '@/components/StatusPill';

type RoomTab = 'overview' | 'financials' | 'vdr';

interface ListingDetailResponse {
  success: boolean;
  isAuthenticated: boolean;
  ndaSigned: boolean;
  qualification: QualificationCheck;
  ndaAgreement?: NdaAgreementInfo | null;
  listing: Listing;
}

export default function ListingDealRoomPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, isAuthenticated, updateLiquidity } = useAuth();

  const [detail, setDetail] = useState<ListingDetailResponse | null>(null);
  const [ndaAccessToken, setNdaAccessToken] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<RoomTab>('overview');

  const [showNdaModal, setShowNdaModal] = useState(false);
  const [legalName, setLegalName] = useState(user?.name || '');
  const [ndaCompany, setNdaCompany] = useState(user?.company || '');
  const [signature, setSignature] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [requirePasswordConfirm, setRequirePasswordConfirm] = useState(false);
  const [signingNda, setSigningNda] = useState(false);

  const [liquidityInput, setLiquidityInput] = useState('');
  const [updatingLiquidity, setUpdatingLiquidity] = useState(false);

  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [cashDown, setCashDown] = useState('');
  const [financingType, setFinancingType] = useState('SBA 7(a) Loan');
  const [closingDays, setClosingDays] = useState('60');
  const [offerNotes, setOfferNotes] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);

  useEffect(() => {
    if (user?.name && !legalName) setLegalName(user.name);
    if (user?.company && !ndaCompany) setNdaCompany(user.company);
  }, [user]);

  const loadDealRoom = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await apiFetch<ListingDetailResponse>(`/listings/${id}`, { ndaAccessToken });
      setDetail(data);
      if (data.listing.askingPrice) {
        setOfferAmount(String(data.listing.askingPrice));
        setCashDown(String(Math.round(data.listing.askingPrice * 0.2)));
      }
      if (data.ndaAgreement?.accessToken) {
        setNdaAccessToken(data.ndaAgreement.accessToken);
      }
    } catch (err) {
      Alert.alert(
        'Deal Room Unavailable',
        err instanceof Error ? err.message : 'Unable to fetch listing details.'
      );
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated, ndaAccessToken]);

  useEffect(() => {
    loadDealRoom();
  }, [loadDealRoom]);

  const handleSignNda = async () => {
    if (!legalName.trim() || !signature.trim()) {
      Alert.alert('Required Fields', 'Enter your full legal name and typed signature.');
      return;
    }

    let confirmedPasswordPayload: { confirmPassword: string } | Record<string, never> = {};
    if (requirePasswordConfirm) {
      if (!confirmPassword.trim()) {
        Alert.alert(
          'Password Required',
          'Biometric verification is unavailable on this device. Enter your account password to execute the NDA.'
        );
        return;
      }
      confirmedPasswordPayload = { confirmPassword };
    } else {
      const biometric = await promptBiometricVerification(
        'Authenticate with FaceID / Fingerprint to bind NDA-2026-FRANCHISE'
      );
      if (!biometric.verified) {
        if (biometric.hardwareUnavailable) {
          setRequirePasswordConfirm(true);
          Alert.alert(
            'Password Confirmation Required',
            biometric.message ||
              'Biometric verification is not configured on this device. Enter your account password below to sign.'
          );
          return;
        }
        Alert.alert('Verification Canceled', biometric.message || 'Biometric check canceled.');
        return;
      }
    }

    setSigningNda(true);
    try {
      const res = await apiFetch<{ success: boolean; accessToken: string; message: string }>(
        '/nda/sign',
        {
          method: 'POST',
          body: JSON.stringify({
            listingId: id,
            fullName: legalName.trim(),
            company: ndaCompany.trim(),
            phone: user?.phone || '',
            signature: signature.trim(),
            ...confirmedPasswordPayload,
          }),
        }
      );
      setNdaAccessToken(res.accessToken);
      setConfirmPassword('');
      setRequirePasswordConfirm(false);
      setShowNdaModal(false);
      await loadDealRoom();
      Alert.alert('Data Room Unlocked', res.message || 'NDA executed cleanly.');
    } catch (err) {
      Alert.alert('NDA Error', err instanceof Error ? err.message : 'Could not execute NDA.');
    } finally {
      setSigningNda(false);
    }
  };

  const handleSubmitOffer = async () => {
    if (!offerAmount || !cashDown) {
      Alert.alert('Missing Amounts', 'Offer price and cash down payment are required.');
      return;
    }
    setSubmittingOffer(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>('/offers', {
        method: 'POST',
        body: JSON.stringify({
          listingId: id,
          offerAmount: Number(offerAmount),
          cashDownPayment: Number(cashDown),
          financingType,
          closingTimelineDays: Number(closingDays) || 60,
          notes: offerNotes.trim(),
        }),
      });
      setShowOfferModal(false);
      Alert.alert('LOI Submitted', res.message || 'Offer delivered to Seller LOI Console.');
    } catch (err) {
      Alert.alert('Submission Failed', err instanceof Error ? err.message : 'Unable to submit LOI.');
    } finally {
      setSubmittingOffer(false);
    }
  };

  const handleSaveLiquidity = async () => {
    const val = Number(liquidityInput);
    if (!Number.isFinite(val) || val < 0) {
      Alert.alert('Invalid Amount', 'Enter a valid numeric dollar amount.');
      return;
    }
    setUpdatingLiquidity(true);
    const res = await updateLiquidity(val);
    setUpdatingLiquidity(false);
    if (!res.success) {
      Alert.alert('Update Failed', res.message || 'Could not update liquid capital.');
      return;
    }
    setLiquidityInput('');
    await loadDealRoom();
  };

  const handleOpenPdf = async (apiPath: string, filename: string) => {
    try {
      await downloadAndOpenPdf(apiPath, filename);
    } catch (err) {
      Alert.alert('Download Error', err instanceof Error ? err.message : 'Unable to open PDF.');
    }
  };

  const listing = detail?.listing;
  const ndaSigned = Boolean(detail?.ndaSigned);
  const qualification = detail?.qualification;
  const pnl = listing?.privateData?.pnlBreakdown;
  const lease = listing?.privateData?.leaseDetails;
  const approval = listing?.privateData?.franchisorApprovalDetails;

  return (
    <SitePage onRefresh={loadDealRoom} refreshing={loading}>
      <WorkspaceHeaderMobile
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          { label: listing ? listing.category : 'Deal Room' },
        ]}
        title={ndaSigned && listing?.privateData?.brandName ? listing.privateData.brandName : 'Confidential'}
        highlightWord={listing ? `(${listing.state})` : 'Deal Room'}
        subtitle={
          listing
            ? ndaSigned && listing.privateData?.exactAddress
              ? `${listing.publicTitle} • ${listing.privateData.exactAddress}, ${listing.privateData.city}`
              : `${listing.publicTitle} • ${listing.region}`
            : 'Verifying confidentiality tier...'
        }
      />

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.emerald} />
          <Text style={styles.loadingLabel}>Verifying NDA clearance...</Text>
        </View>
      ) : !listing || !qualification ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>Listing could not be loaded.</Text>
        </View>
      ) : (
        <View style={styles.bodyPad}>
          {/* Hero Photo & Metrics Overview */}
          <View style={styles.overviewCard}>
            <Image
              source={resolveMobileImageSource(listing.imageUrl, listing.category)}
              style={styles.heroImg}
              resizeMode="cover"
            />
            <View style={styles.headerBlock}>
              <View style={styles.pillRow}>
                <StatusPill label={listing.category} tone="emerald" />
                <StatusPill
                  label={ndaSigned ? 'VDR UNLOCKED' : 'NDA REQUIRED'}
                  tone={ndaSigned ? 'emerald' : 'navy'}
                />
              </View>
              <Text style={styles.teaserDesc}>{listing.teaserSummary}</Text>

              <View style={styles.metricsRow}>
                <View style={styles.metricCell}>
                  <Text style={styles.metricCap}>ASKING PRICE</Text>
                  <Text style={styles.metricVal}>{formatCurrency(listing.askingPrice)}</Text>
                </View>
                <View style={styles.metricCell}>
                  <Text style={styles.metricCap}>CASH FLOW / SDE</Text>
                  <Text style={[styles.metricVal, { color: COLORS.emerald }]}>
                    {formatCurrency(listing.cashFlow)}
                  </Text>
                </View>
                <View style={styles.metricCell}>
                  <Text style={styles.metricCap}>GROSS REV.</Text>
                  <Text style={styles.metricVal}>{formatCurrency(listing.grossRevenue)}</Text>
                </View>
              </View>
            </View>
          </View>

          {!isAuthenticated ? (
            <View style={styles.gateCard}>
              <Lock size={24} color={COLORS.gold} />
              <Text style={styles.gateTitle}>Sign In Required for Tier 2 &amp; NDA</Text>
              <Text style={styles.gateBody}>
                Unauthenticated guests view blind teasers only. Sign in with your Buyer account to unlock asking financials and execute the digital NDA.
              </Text>
              <TouchableOpacity
                onPress={() => router.push(`/login?redirect=/listings/${listing._id}` as never)}
                style={styles.gateBtn}
              >
                <Text style={styles.gateBtnText}>SIGN IN TO CONTINUE</Text>
              </TouchableOpacity>
            </View>
          ) : !ndaSigned ? (
            <View style={styles.gateCard}>
              <Fingerprint size={26} color={COLORS.gold} />
              <Text style={styles.gateTitle}>2-Tier Virtual Data Room Locked</Text>
              <Text style={styles.gateBody}>
                Execute Form NDA-2026-FRANCHISE with biometric verification to reveal exact brand identity, street address, GeoJSON territory map, P&amp;Ls, and FDD dossiers.
              </Text>

              <View style={styles.qualCard}>
                <Text style={styles.qualLabel}>LIQUIDITY &amp; VERIFICATION CHECK</Text>
                <Text style={styles.qualStats}>
                  {qualification.requiredLiquidCapital != null
                    ? `Required: ${formatCurrency(qualification.requiredLiquidCapital)} • Declared: ${formatCurrency(qualification.userLiquidCapital)}`
                    : `Threshold: ${qualification.thresholdPercentage ?? 30}% Liquid Capital • Declared: ${formatCurrency(qualification.userLiquidCapital)}`}
                </Text>
                <Text style={[styles.qualStats, { marginTop: 4 }]}>
                  Account Status:{' '}
                  {qualification.isAccountVerified
                    ? 'Verified by Admin'
                    : 'Pending Admin Verification (Required for LOI)'}
                </Text>
                {!qualification.isAccountVerified || qualification.requiredLiquidCapital == null || !qualification.isQualifiedBuyer ? (
                  <View style={styles.liqUpdateRow}>
                    <TextInput
                      value={liquidityInput}
                      onChangeText={setLiquidityInput}
                      placeholder="Self-reported liquid capital $"
                      placeholderTextColor={COLORS.inkMuted}
                      keyboardType="numeric"
                      style={styles.liqInput}
                    />
                    <TouchableOpacity
                      disabled={updatingLiquidity}
                      onPress={handleSaveLiquidity}
                      style={styles.liqSaveBtn}
                    >
                      <Text style={styles.liqSaveText}>
                        {updatingLiquidity ? '...' : 'Update'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.qualPassRow}>
                    <CheckCircle2 size={14} color={COLORS.emeraldBright} />
                    <Text style={styles.qualPassText}>Liquidity &amp; Account Verified</Text>
                  </View>
                )}
              </View>

              <TouchableOpacity
                onPress={() => setShowNdaModal(true)}
                style={styles.gateBtn}
              >
                <Text style={styles.gateBtnText}>EXECUTE 1-CLICK DIGITAL NDA</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.tabBar}>
                {(['overview', 'financials', 'vdr'] as RoomTab[]).map((t) => {
                  const active = activeTab === t;
                  return (
                    <TouchableOpacity
                      key={t}
                      onPress={() => setActiveTab(t)}
                      style={[styles.tabBtn, active && styles.tabBtnActive]}
                    >
                      <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>
                        {t === 'overview' ? 'Territory' : t === 'financials' ? 'P&L & LOI' : 'Data Room'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {activeTab === 'overview' ? (
                <View style={styles.sectionStack}>
                  <TerritoryMapMobile
                    region={listing.region}
                    brandName={listing.privateData?.brandName}
                    coordinates={listing.territory?.coordinates}
                  />

                  {lease ? (
                    <View style={styles.infoCard}>
                      <Text style={styles.cardHeading}>COMMERCIAL LEASE &amp; APPROVAL TERMS</Text>
                      <DetailRow label="Legal Entity" value={listing.privateData?.legalEntity || '—'} />
                      <DetailRow label="Monthly Base Rent" value={`${formatCurrency(lease.monthlyRent)} / mo`} />
                      <DetailRow label="Facility Size" value={`${lease.squareFootage} sq ft`} />
                      <DetailRow label="Lease Expiration" value={lease.expirationDate} />
                      <DetailRow label="Renewal Options" value={lease.renewalOptions} />
                      {approval ? (
                        <>
                          <DetailRow label="Franchisor Transfer Fee" value={formatCurrency(approval.transferFee)} />
                          <DetailRow label="Required Net Worth" value={formatCurrency(approval.minimumNetWorthRequirement)} />
                          <DetailRow label="Training Duration" value={`${approval.trainingDurationWeeks} weeks`} />
                        </>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              ) : null}

              {activeTab === 'financials' ? (
                <View style={styles.sectionStack}>
                  {pnl ? (
                    <View style={styles.infoCard}>
                      <Text style={styles.cardHeading}>CERTIFIED P&amp;L BREAKDOWN</Text>
                      <DetailRow label="Annual Gross Revenue" value={formatCurrency(pnl.annualGrossRevenue)} />
                      <DetailRow label="Cost of Goods Sold" value={formatCurrency(pnl.costOfGoodsSold)} />
                      <DetailRow label="Gross Profit" value={formatCurrency(pnl.grossProfit)} />
                      <DetailRow label="Payroll & Store Labor" value={formatCurrency(pnl.payroll)} />
                      <DetailRow label="Royalties + Marketing" value={formatCurrency(pnl.royalties + pnl.marketingFund)} />
                      <DetailRow label="Annual Rent & Lease" value={formatCurrency(pnl.rentAndLease)} />
                      <DetailRow label="Adjusted EBITDA / SDE" value={formatCurrency(pnl.netDiscretionaryEarnings)} bold />
                    </View>
                  ) : null}

                  <TouchableOpacity
                    onPress={() => setShowOfferModal(true)}
                    style={styles.submitLoiBtn}
                  >
                    <Send size={16} color="#FFFFFF" />
                    <Text style={styles.submitLoiText}>SUBMIT FORMAL LOI OFFER</Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              {activeTab === 'vdr' ? (
                <View style={styles.infoCard}>
                  <Text style={styles.cardHeading}>VIRTUAL DATA ROOM PDF DOSSIERS</Text>
                  <TouchableOpacity
                    onPress={() =>
                      handleOpenPdf(`/api/nda/download/${listing._id}`, `ResaleHub-NDA-${listing._id.slice(-6)}.pdf`)
                    }
                    style={styles.docRow}
                  >
                    <View style={styles.docMeta}>
                      <ShieldCheck size={18} color={COLORS.emerald} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.docTitle}>Executed Confidentiality NDA Certificate</Text>
                        <Text style={styles.docSub}>Signed &amp; timestamped PDF record</Text>
                      </View>
                    </View>
                    <Download size={16} color={COLORS.sapphire} />
                  </TouchableOpacity>

                  {(listing.privateData?.documents || []).map((doc, idx) => (
                    <TouchableOpacity
                      key={`${doc.title}-${idx}`}
                      onPress={() =>
                        handleOpenPdf(
                          `/api/listings/${listing._id}/documents/${idx}/download`,
                          `ResaleHub-VDR-${idx + 1}-${listing._id.slice(-6)}.pdf`
                        )
                      }
                      style={styles.docRow}
                    >
                      <View style={styles.docMeta}>
                        <FileText size={18} color={COLORS.seal} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.docTitle}>{doc.title}</Text>
                          <Text style={styles.docSub}>
                            {doc.type} {doc.fileSize ? `• ${doc.fileSize}` : ''}
                          </Text>
                        </View>
                      </View>
                      <Download size={16} color={COLORS.sapphire} />
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}
            </>
          )}
        </View>
      )}

      {/* Biometric / Digital NDA Modal */}
      <Modal visible={showNdaModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Execute Digital NDA</Text>
              <TouchableOpacity onPress={() => setShowNdaModal(false)}>
                <X size={20} color={COLORS.ink} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSub}>
              Form NDA-2026-FRANCHISE prohibits unauthorized disclosure of franchise identity, store staff, or vendor relationships.
            </Text>

            <Text style={styles.inputLabel}>FULL LEGAL NAME</Text>
            <TextInput
              value={legalName}
              onChangeText={setLegalName}
              placeholder="David Reynolds"
              style={styles.input}
            />

            <Text style={styles.inputLabel}>ACQUIRING ENTITY (OPTIONAL)</Text>
            <TextInput
              value={ndaCompany}
              onChangeText={setNdaCompany}
              placeholder="Apex Franchise Partners LLC"
              style={styles.input}
            />

            <Text style={styles.inputLabel}>TYPED DIGITAL SIGNATURE</Text>
            <TextInput
              value={signature}
              onChangeText={setSignature}
              placeholder="/s/ Full Legal Signature"
              style={styles.input}
            />

            {requirePasswordConfirm && (
              <>
                <Text style={styles.inputLabel}>CONFIRM ACCOUNT PASSWORD</Text>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Enter your account password"
                  secureTextEntry
                  style={styles.input}
                />
              </>
            )}

            <TouchableOpacity
              disabled={signingNda}
              onPress={handleSignNda}
              style={styles.gateBtn}
            >
              {signingNda ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.gateBtnText}>VERIFY &amp; SIGN DIGITAL NDA</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Formal LOI Submission Modal */}
      <Modal visible={showOfferModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit Non-Binding LOI</Text>
              <TouchableOpacity onPress={() => setShowOfferModal(false)}>
                <X size={20} color={COLORS.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>OFFER AMOUNT ($)</Text>
            <TextInput
              value={offerAmount}
              onChangeText={setOfferAmount}
              keyboardType="numeric"
              style={styles.input}
            />

            <Text style={styles.inputLabel}>LIQUID CASH DOWN ($)</Text>
            <TextInput
              value={cashDown}
              onChangeText={setCashDown}
              keyboardType="numeric"
              style={styles.input}
            />

            <Text style={styles.inputLabel}>TARGET CLOSING DAYS</Text>
            <TextInput
              value={closingDays}
              onChangeText={setClosingDays}
              keyboardType="numeric"
              style={styles.input}
            />

            <View style={styles.chipChoiceRow}>
              {['SBA 7(a) Loan', 'All Cash', 'Seller Financing'].map((fin) => (
                <TouchableOpacity
                  key={fin}
                  onPress={() => setFinancingType(fin)}
                  style={[styles.finChip, financingType === fin && styles.finChipActive]}
                >
                  <Text style={[styles.finChipText, financingType === fin && styles.finChipTextActive]}>
                    {fin}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>DEAL NOTES</Text>
            <TextInput
              value={offerNotes}
              onChangeText={setOfferNotes}
              placeholder="Pre-approved SBA lender term sheet available..."
              multiline
              style={[styles.input, { minHeight: 68 }]}
            />

            <TouchableOpacity
              disabled={submittingOffer}
              onPress={handleSubmitOffer}
              style={styles.submitLoiBtn}
            >
              {submittingOffer ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitLoiText}>SEND FORMAL OFFER</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SitePage>
  );
}

function DetailRow({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, bold && styles.detailValueBold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centerBox: { paddingVertical: 80, alignItems: 'center', gap: 10 },
  loadingLabel: { color: COLORS.inkMuted, fontSize: 13 },
  errorText: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
  bodyPad: { padding: 16, gap: 16 },
  overviewCard: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  heroImg: { width: '100%', height: 190, backgroundColor: COLORS.vaultSurface },
  headerBlock: { padding: 16, gap: 10 },
  pillRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  teaserDesc: { fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 20 },
  metricsRow: {
    flexDirection: 'row',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    gap: 8,
  },
  metricCell: { flex: 1 },
  metricCap: { fontSize: 9.5, fontWeight: '800', color: COLORS.inkMuted, letterSpacing: 0.6 },
  metricVal: { fontSize: 14, fontWeight: '800', color: COLORS.ink, fontVariant: ['tabular-nums'], marginTop: 2 },
  gateCard: {
    backgroundColor: COLORS.vault,
    borderRadius: 6,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
    alignItems: 'center',
  },
  gateTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', textAlign: 'center', marginTop: 10 },
  gateBody: { color: COLORS.vaultMuted, fontSize: 12.5, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  qualCard: {
    width: '100%',
    backgroundColor: COLORS.vaultSurface,
    borderRadius: 6,
    padding: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
  },
  qualLabel: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  qualStats: { color: '#FFFFFF', fontSize: 12, fontWeight: '600', marginTop: 4, fontVariant: ['tabular-nums'] },
  liqUpdateRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  liqInput: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  liqSaveBtn: { backgroundColor: COLORS.gold, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 999 },
  liqSaveText: { color: COLORS.vault, fontSize: 12, fontWeight: '700' },
  qualPassRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  qualPassText: { color: COLORS.emeraldBright, fontSize: 12, fontWeight: '700' },
  gateBtn: {
    marginTop: 16,
    width: '100%',
    backgroundColor: COLORS.emerald,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
  },
  gateBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700', letterSpacing: 0.5 },
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.stone, borderRadius: 16, padding: 4, gap: 4 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  tabBtnActive: { backgroundColor: COLORS.vault },
  tabBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.inkSoft },
  tabBtnTextActive: { color: COLORS.goldInk },
  sectionStack: { gap: 14 },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 16,
  },
  cardHeading: { fontSize: 11.5, fontWeight: '700', color: COLORS.ink, letterSpacing: 0.7, marginBottom: 10 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    gap: 12,
  },
  detailLabel: { fontSize: 12.5, color: COLORS.inkMuted, flex: 1 },
  detailValue: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink, fontVariant: ['tabular-nums'] },
  detailValueBold: { color: COLORS.emerald, fontSize: 14, fontWeight: '700' },
  submitLoiBtn: {
    backgroundColor: COLORS.emerald,
    borderRadius: 999,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitLoiText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    gap: 10,
  },
  docMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  docTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.ink },
  docSub: { fontSize: 11.5, color: COLORS.inkMuted, marginTop: 2 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.72)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: COLORS.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22, paddingBottom: 32 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  modalSub: { fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 18, marginBottom: 10 },
  inputLabel: { fontSize: 10.5, fontWeight: '700', color: COLORS.ink, letterSpacing: 0.6, marginTop: 10, marginBottom: 5 },
  input: {
    backgroundColor: COLORS.mist,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.ink,
  },
  chipChoiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 12 },
  finChip: { borderWidth: 1, borderColor: COLORS.rule, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  finChipActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  finChipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
  finChipTextActive: { color: COLORS.goldInk },
});
