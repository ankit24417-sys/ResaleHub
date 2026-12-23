'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { TerritoryMap } from '@/components/marketplace/TerritoryMap';
import { FeedbackModal } from '@/components/feedback/FeedbackModal';
import { trackGaEvent } from '@/lib/analytics';
import {
  Lock,
  Unlock,
  FileText,
  Building,
  MapPin,
  CheckCircle2,
  Download,
  AlertTriangle,
  TrendingUp,
  Check,
  ChevronRight,
  Send,
  Upload,
  AlertCircle,
  FileCheck,
  ShieldCheck,
  X,
} from 'lucide-react';

interface ListingDetail {
  _id: string;
  publicTitle: string;
  category: string;
  region: string;
  state: string;
  askingPrice: number | null;
  cashFlow: number | null;
  grossRevenue: number | null;
  inventory?: number;
  establishedYear: number;
  employeeCount: number;
  status: string;
  teaserSummary: string;
  imageUrl: string;
  highlights: string[];
  territory?: {
    type: string;
    coordinates: number[][][];
  };
  privateData?: {
    brandName: string;
    legalEntity: string;
    exactAddress: string;
    city: string;
    zipCode: string;
    pnlBreakdown: {
      annualGrossRevenue: number;
      costOfGoodsSold: number;
      grossProfit: number;
      operatingExpenses: number;
      payroll: number;
      royalties: number;
      marketingFund: number;
      rentAndLease: number;
      ebitda: number;
      netDiscretionaryEarnings: number;
    };
    franchisorApprovalDetails: {
      franchiseFee: number;
      transferFee: number;
      minimumNetWorthRequirement: number;
      minimumLiquidCapitalRequirement: number;
      trainingDurationWeeks: number;
      transferApprovalStages: string[];
    };
    leaseDetails: {
      monthlyRent: number;
      squareFootage: number;
      expirationDate: string;
      renewalOptions: string;
    };
    documents: Array<{
      title: string;
      type: string;
      fileUrl: string;
      fileSize: string;
    }>;
  };
}

type VdrTab = 'overview' | 'financials' | 'transfer' | 'dossiers';

export default function ListingDetailPage() {
  const params = useParams();
  const { user, isAuthenticated, isLoading, updateUser } = useAuth();
  const listingId = params?.id as string;

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [ndaSigned, setNdaSigned] = useState(false);
  const [qualificationInfo, setQualificationInfo] = useState<{
    isAccountVerified?: boolean;
    isEmailVerified?: boolean;
    canExecuteNda?: boolean;
    qualificationCode?: string | null;
    qualificationMessage?: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<VdrTab>('overview');

  // Digital NDA Form State
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [signature, setSignature] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreedLiquidity, setAgreedLiquidity] = useState(false);
  const [signingNda, setSigningNda] = useState(false);
  const [ndaError, setNdaError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [clientHost, setClientHost] = useState('client-verified');

  // Proof of Funds Update Modal State
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [userLiquidOverride, setUserLiquidOverride] = useState<number | null>(null);
  const [proofAmountInput, setProofAmountInput] = useState('');
  const [proofError, setProofError] = useState<string | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [proofFileName, setProofFileName] = useState('');

  // Purchase Offer (LOI) Modal State
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [cashDownPayment, setCashDownPayment] = useState('');
  const [financingType, setFinancingType] = useState('SBA 7(a) Loan');
  const [closingTimelineDays, setClosingTimelineDays] = useState('60');
  const [offerNotes, setOfferNotes] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);
  const [offerSuccess, setOfferSuccess] = useState(false);
  const [offerError, setOfferError] = useState<string | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const fetchListingData = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(`/api/listings/${listingId}`, {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error('Listing not found or server error.');
      }
      const data = await res.json();
      setListing(data.listing);
      setNdaSigned(Boolean(data.isAuthenticated && data.ndaSigned));
      setQualificationInfo(data.qualification || null);

      if (data.listing?.askingPrice) {
        setOfferAmount((prev) => prev || String(data.listing.askingPrice));
        setCashDownPayment((prev) => prev || String(Math.round(data.listing.askingPrice * 0.3)));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load listing.');
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name || '');
      setCompany((prev) => prev || user.company || '');
      setPhone((prev) => prev || user.phone || '');
      setSignature((prev) => prev || user.name || '');
    }
  }, [user]);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        setNdaSigned(false);
      }
      fetchListingData();
    }
  }, [isLoading, isAuthenticated, fetchListingData]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname) {
      setClientHost(window.location.hostname);
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProofModalOpen(false);
        setOfferModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const showToast = (msg: string, ms = 5000) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), ms);
  };

  const handleSignNda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms || !agreedLiquidity) {
      setNdaError('Please check both verification boxes to execute the legal NDA.');
      return;
    }
    if (!signature.trim()) {
      setNdaError('Please provide your legal electronic signature.');
      return;
    }
    if (!confirmPassword) {
      setNdaError('Enter your account password to complete NDA step-up authentication.');
      return;
    }

    setSigningNda(true);
    setNdaError(null);

    try {
      const res = await fetch('/api/nda/sign', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId,
          signature,
          fullName,
          company,
          phone,
          confirmPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to execute NDA.');
      }

      setConfirmPassword('');
      trackGaEvent('nda_executed', {
        listing_id: listingId,
        category: listing?.category || 'franchise',
      });
      showToast('Non-Disclosure Agreement executed. Virtual Data Room unlocked.');
      await fetchListingData();
    } catch (err: any) {
      setNdaError(err.message || 'Error processing digital signature.');
    } finally {
      setSigningNda(false);
    }
  };

  const handleDownloadNda = async () => {
    try {
      const res = await fetch(`/api/nda/download/${listingId}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Unable to download executed NDA PDF.');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ResaleHub-Executed-NDA-${listingId.slice(-6)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast('Downloaded signed NDA agreement PDF.', 4000);
    } catch (err: any) {
      showToast(err.message || 'Failed to download NDA agreement.', 4000);
    }
  };

  const handleUpdateProofOfFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = Number(proofAmountInput);
    if (!Number.isFinite(numericVal) || numericVal < 0) {
      setProofError('Please enter a valid liquid capital amount in USD.');
      return;
    }
    setUploadingProof(true);
    setProofError(null);
    try {
      const res = await fetch('/api/auth/liquidity', {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ liquidCapital: numericVal }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update liquid capital.');
      }
      const nextLiquid = data?.user?.liquidCapital ?? numericVal;
      const nextVerified = Boolean(data?.user?.isVerified);
      setUserLiquidOverride(nextLiquid);
      updateUser({ liquidCapital: nextLiquid, isVerified: nextVerified });
      setProofModalOpen(false);
      showToast(
        nextVerified
          ? `Proof of funds updated and verified at $${nextLiquid.toLocaleString()}.`
          : `Declared liquid capital updated to $${nextLiquid.toLocaleString()} (pending admin verification).`
      );
    } catch (err: any) {
      setProofError(err.message || 'Error updating proof of funds.');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingOffer(true);
    setOfferError(null);

    try {
      const res = await fetch('/api/offers', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId,
          offerAmount: Number(offerAmount),
          cashDownPayment: Number(cashDownPayment),
          financingType,
          closingTimelineDays: Number(closingTimelineDays),
          notes: offerNotes,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit offer.');
      }

      setOfferSuccess(true);
      trackGaEvent('loi_submitted', {
        listing_id: listingId,
        category: listing?.category || 'franchise',
      });
      setTimeout(() => {
        setOfferSuccess(false);
        setOfferModalOpen(false);
        showToast('Purchase Offer (LOI) delivered to seller and advisory desk.');
      }, 1500);
    } catch (err: any) {
      setOfferError(err.message || 'Failed to submit offer.');
    } finally {
      setSubmittingOffer(false);
    }
  };

  const handleDownloadDoc = async (docIndex: number, docTitle: string) => {
    try {
      const res = await fetch(`/api/listings/${listingId}/documents/${docIndex}/download`, {
        credentials: 'include',
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Unable to download VDR dossier.');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ResaleHub-VDR-Dossier-${docIndex + 1}-${listingId.slice(-6)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      trackGaEvent('vdr_dossier_downloaded', { listing_id: listingId });
      showToast(`Downloaded "${docTitle}" from encrypted VDR vault.`, 4000);
    } catch (err: any) {
      showToast(err.message || `Failed to download "${docTitle}".`, 4000);
    }
  };

  const formatCurrency = (val: number | null | undefined) => {
    if (val === null || val === undefined) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const askingPrice = listing?.askingPrice ?? 0;
  const requiredLiquidCapital = listing?.askingPrice ? Math.round(0.3 * listing.askingPrice) : 0;
  const activeLiquidCapital =
    userLiquidOverride !== null ? userLiquidOverride : user?.liquidCapital ?? 0;
  const isAccountVerified = Boolean(user?.isVerified);
  const isQualifiedBuyer =
    requiredLiquidCapital > 0 && activeLiquidCapital >= requiredLiquidCapital;
  const sdeMultiple =
    listing?.askingPrice && listing?.cashFlow && listing.cashFlow > 0
      ? (listing.askingPrice / listing.cashFlow).toFixed(2)
      : null;

  if (isLoading || loading) {
    return (
      <div className="min-h-[70vh] bg-folio-bone flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-folio-clearance border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
            Loading Deal Room...
          </p>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-[70vh] bg-folio-bone flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-folio-sheet rounded-md p-6 sm:p-8 border border-folio-rule text-center shadow-sm space-y-4">
          <AlertTriangle className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="font-display font-extrabold text-xl text-folio-ink uppercase tracking-tight">
            Opportunity Not Found
          </h2>
          <p className="text-sm text-folio-inkSoft leading-relaxed">
            The requested confidential listing may have been placed under definitive contract or withdrawn.
          </p>
          <div className="pt-2">
            <Link
              href="/#listings-grid"
              className="inline-flex items-center justify-center min-h-[42px] px-5 py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
            >
              Return to Active Listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    'w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2';

  const labelClass =
    'block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5';

  return (
    <div className="min-h-screen bg-folio-bone">
      {/* 1. Deal Header */}
      <section className="relative bg-folio-vault text-white py-7 sm:py-9 border-b border-folio-vaultRule overflow-hidden">
        <img
          src={listing.imageUrl || '/assets/images/hero-boardroom-default.jpg'}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-atrium-hero-scrim pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Listing Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-folio-vaultMuted mb-3">
            <Link href="/" className="hover:text-folio-goldInk transition-colors">
              Resales
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-folio-vaultMuted/60 shrink-0" />
            <span className="text-folio-goldInk">{listing.category}</span>
            <ChevronRight className="w-3.5 h-3.5 text-folio-vaultMuted/60 shrink-0" />
            <span className="truncate max-w-[200px] sm:max-w-[300px] text-folio-vaultMuted">
              {ndaSigned && listing.privateData
                ? listing.privateData.brandName
                : listing.publicTitle}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="px-2.5 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider bg-atrium-cta text-white">
                  {listing.category}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-xs font-semibold uppercase tracking-wider bg-folio-vaultSurface text-folio-vaultMuted border border-folio-vaultRule">
                  <MapPin className="w-3.5 h-3.5 text-folio-clearanceInk shrink-0" />
                  <span>{listing.region}</span>
                </span>
                {ndaSigned ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider bg-folio-clearance/25 text-folio-clearanceInk border border-folio-clearanceInk/40">
                    <Unlock className="w-3.5 h-3.5 shrink-0" />
                    <span>VDR Unlocked</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider bg-folio-sealSoft text-folio-seal border border-folio-goldBorder/45">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>NDA Required</span>
                  </span>
                )}
              </div>

              <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[-0.02em] text-white leading-tight break-words">
                {ndaSigned && listing.privateData ? (
                  <>
                    {listing.privateData.brandName}{' '}
                    <span className="text-folio-goldInk">({listing.state})</span>
                  </>
                ) : (
                  listing.publicTitle
                )}
              </h1>

              {ndaSigned && listing.privateData && (
                <p className="mt-2 text-xs text-folio-vaultMuted font-semibold flex items-center gap-2">
                  <Building className="w-4 h-4 text-folio-clearanceInk shrink-0" />
                  <span>
                    {listing.privateData.exactAddress}, {listing.privateData.city}, {listing.state}{' '}
                    {listing.privateData.zipCode}
                  </span>
                </p>
              )}
            </div>

            {/* Financial Summary Box (cleanly spaced with tabular-nums to prevent overlap) */}
            <div className="rounded-md bg-folio-vaultSurface/95 border border-folio-goldBorder/40 grid grid-cols-2 divide-x divide-folio-vaultRule w-full lg:w-auto lg:min-w-[350px] shrink-0 shadow-sm tabular-nums">
              <div className="px-4 sm:px-5 py-3.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-folio-vaultMuted whitespace-nowrap">
                  Asking Price
                </span>
                <span className="block font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5 whitespace-nowrap">
                  {ndaSigned ? formatCurrency(listing.askingPrice) : 'NDA Gated'}
                </span>
              </div>
              <div className="px-4 sm:px-5 py-3.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-folio-vaultMuted whitespace-nowrap">
                  Annual SDE
                </span>
                <span className="block font-display font-extrabold text-xl sm:text-2xl text-folio-clearanceInk mt-0.5 whitespace-nowrap">
                  {ndaSigned ? formatCurrency(listing.cashFlow) : 'NDA Gated'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Notification Toast */}
      {notification && (
        <div className="sticky top-20 z-40 max-w-xl mx-4 sm:mx-auto mt-4 p-3.5 rounded-sm bg-folio-vault text-white border border-folio-clearanceInk text-xs font-bold shadow-lg flex items-center justify-between gap-3">
          <span>{notification}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification(null)}
            className="text-folio-clearanceInk hover:text-white transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Buyer Qualification Liquidity Strip */}
      {isAuthenticated && askingPrice > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="rounded-md bg-folio-sheet border border-folio-rule p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-start sm:items-center gap-3">
              <div
                className={`w-9 h-9 rounded-sm flex items-center justify-center shrink-0 ${
                  isQualifiedBuyer
                    ? 'bg-folio-clearanceSoft text-folio-clearance border border-folio-clearance/25'
                    : 'bg-folio-sealSoft text-folio-seal border border-folio-seal/25'
                }`}
              >
                {isQualifiedBuyer ? (
                  <Check className="w-4 h-4 stroke-[2.5]" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
              </div>
              <div className="tabular-nums">
                <h2 className="text-xs font-bold uppercase tracking-wider text-folio-ink">
                  {isQualifiedBuyer && isAccountVerified
                    ? 'Verified Buyer Liquidity Status'
                    : isQualifiedBuyer
                    ? 'Declared Liquidity Meets 30% Rule (Pending Admin Verification)'
                    : 'Franchisor Liquidity Threshold Notice (30% Equity Rule)'}
                </h2>
                <p className="text-xs text-folio-inkSoft mt-0.5">
                  {isQualifiedBuyer
                    ? `Your ${isAccountVerified ? 'verified' : 'self-reported'} liquid capital (${formatCurrency(
                        activeLiquidCapital
                      )}) meets the franchisor's 30% equity requirement (${formatCurrency(
                        requiredLiquidCapital
                      )}).${!isAccountVerified ? ' Admin verification is required prior to submitting a binding LOI.' : ''}`
                    : `Minimum 30% liquid capital required is ${formatCurrency(
                        requiredLiquidCapital
                      )}. Your current ${isAccountVerified ? 'verified' : 'self-reported'} capital is ${formatCurrency(activeLiquidCapital)}.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setProofAmountInput(String(activeLiquidCapital));
                setProofError(null);
                setProofModalOpen(true);
              }}
              className="w-full sm:w-auto min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-atrium-twilight hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider transition-all shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-folio-goldInk shrink-0" />
              <span>{isQualifiedBuyer ? 'Update Proof of Funds' : 'Upload Proof of Funds'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Structured Deal Room Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Workspace Column */}
          <div className="lg:col-span-7 space-y-6">
            {ndaSigned && listing.privateData ? (
              <>
                {/* Tabbed VDR Progressive Disclosure Controls */}
                <div
                  role="tablist"
                  aria-label="Virtual Data Room Sections"
                  className="bg-folio-sheet rounded-md border border-folio-rule p-1.5 grid grid-cols-2 sm:grid-cols-4 gap-1 shadow-sm"
                >
                  {[
                    { id: 'overview', label: 'Overview & Map' },
                    { id: 'financials', label: 'P&L Financials' },
                    { id: 'transfer', label: 'Transfer & Lease' },
                    {
                      id: 'dossiers',
                      label: `Dossiers (${listing.privateData.documents.length})`,
                    },
                  ].map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={isActive}
                        type="button"
                        onClick={() => setActiveTab(tab.id as VdrTab)}
                        className={`min-h-[38px] px-3 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-colors truncate border ${
                          isActive
                            ? 'bg-folio-vault text-folio-goldInk border-folio-goldBorder/40'
                            : 'border-transparent text-folio-inkSoft hover:bg-folio-stone hover:text-folio-ink'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab 1: Overview & Territory */}
                {activeTab === 'overview' && (
                  <div className="space-y-6 panel-reveal">
                    <div className="bg-folio-sheet rounded-md p-6 border border-folio-rule shadow-sm space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b border-folio-ruleMuted">
                        <h2 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                          Executive Business Summary
                        </h2>
                        <span className="text-xs font-mono text-folio-inkMuted tabular-nums">
                          Est. {listing.establishedYear} · {listing.employeeCount} Staff
                        </span>
                      </div>

                      <p className="text-sm text-folio-inkSoft leading-relaxed max-w-[68ch]">
                        {listing.teaserSummary}
                      </p>

                      {listing.highlights && listing.highlights.length > 0 && (
                        <div className="pt-4 border-t border-folio-ruleMuted">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-folio-ink mb-3">
                            Investment Highlights
                          </h3>
                          <ul className="space-y-2.5">
                            {listing.highlights.map((h, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-sm text-folio-inkSoft">
                                <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <TerritoryMap
                      region={listing.region}
                      brandName={listing.privateData.brandName}
                      coordinates={listing.territory?.coordinates}
                    />
                  </div>
                )}

                {/* Tab 2: Audited P&L Financials */}
                {activeTab === 'financials' && (
                  <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm overflow-hidden panel-reveal">
                    <div className="p-6 pb-4 border-b border-folio-rule flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                          Annual Profit &amp; Loss Breakdown
                        </h2>
                        <p className="text-xs text-folio-inkMuted mt-0.5 tabular-nums">
                          Recast Seller Discretionary Earnings{sdeMultiple ? ` · ${sdeMultiple}x Asking Multiple` : ''}
                        </p>
                      </div>
                      <span className="self-start sm:self-auto px-2.5 py-1 rounded-sm bg-folio-clearanceSoft text-folio-clearance text-xs font-bold uppercase tracking-wider border border-folio-clearance/25">
                        SDE Reconciled
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left tabular-nums">
                        <tbody className="divide-y divide-folio-ruleMuted">
                          <tr className="bg-folio-bone font-bold text-folio-ink">
                            <td className="py-3.5 px-6">Gross Annual Revenue</td>
                            <td className="py-3.5 px-6 text-right font-mono">
                              {formatCurrency(listing.privateData.pnlBreakdown.annualGrossRevenue)}
                            </td>
                          </tr>
                          <tr className="text-folio-inkSoft">
                            <td className="py-3 px-6 pl-9">Cost of Goods Sold (COGS)</td>
                            <td className="py-3 px-6 text-right font-mono text-rose-700">
                              - {formatCurrency(listing.privateData.pnlBreakdown.costOfGoodsSold)}
                            </td>
                          </tr>
                          <tr className="font-bold text-folio-ink bg-folio-bone">
                            <td className="py-3.5 px-6">Gross Profit</td>
                            <td className="py-3.5 px-6 text-right font-mono">
                              {formatCurrency(listing.privateData.pnlBreakdown.grossProfit)}
                            </td>
                          </tr>
                          <tr className="text-folio-inkSoft">
                            <td className="py-3 px-6 pl-9">Store Payroll &amp; Management</td>
                            <td className="py-3 px-6 text-right font-mono text-rose-700">
                              - {formatCurrency(listing.privateData.pnlBreakdown.payroll)}
                            </td>
                          </tr>
                          <tr className="text-folio-inkSoft">
                            <td className="py-3 px-6 pl-9">Franchisor Royalty Fee</td>
                            <td className="py-3 px-6 text-right font-mono text-rose-700">
                              - {formatCurrency(listing.privateData.pnlBreakdown.royalties)}
                            </td>
                          </tr>
                          <tr className="text-folio-inkSoft">
                            <td className="py-3 px-6 pl-9">Brand Marketing &amp; Advertising Fund</td>
                            <td className="py-3 px-6 text-right font-mono text-rose-700">
                              - {formatCurrency(listing.privateData.pnlBreakdown.marketingFund)}
                            </td>
                          </tr>
                          <tr className="text-folio-inkSoft">
                            <td className="py-3 px-6 pl-9">Commercial Base Rent &amp; Triple Net</td>
                            <td className="py-3 px-6 text-right font-mono text-rose-700">
                              - {formatCurrency(listing.privateData.pnlBreakdown.rentAndLease)}
                            </td>
                          </tr>
                          <tr className="font-bold bg-folio-clearanceSoft text-folio-ink border-t border-folio-clearance/30">
                            <td className="py-4 px-6">
                              Net Seller&apos;s Discretionary Earnings (SDE)
                            </td>
                            <td className="py-4 px-6 text-right font-mono text-base text-folio-clearance">
                              {formatCurrency(listing.privateData.pnlBreakdown.netDiscretionaryEarnings)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Tab 3: Franchisor Transfer & Commercial Lease (Flattened Single Matrix) */}
                {activeTab === 'transfer' && (
                  <div className="space-y-6 panel-reveal">
                    <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm overflow-hidden">
                      <div className="p-6 pb-4 border-b border-folio-rule">
                        <h2 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                          Franchisor Transfer Protocol
                        </h2>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-folio-rule border-b border-folio-rule tabular-nums">
                        <div className="p-4 bg-folio-bone">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                            Transfer Fee
                          </span>
                          <span className="font-display font-bold text-base text-folio-ink mt-1 block">
                            {formatCurrency(listing.privateData.franchisorApprovalDetails.transferFee)}
                          </span>
                        </div>
                        <div className="p-4 bg-folio-bone">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                            Min Liquidity
                          </span>
                          <span className="font-display font-bold text-base text-folio-ink mt-1 block">
                            {formatCurrency(
                              listing.privateData.franchisorApprovalDetails.minimumLiquidCapitalRequirement
                            )}
                          </span>
                        </div>
                        <div className="p-4 bg-folio-bone">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                            Min Net Worth
                          </span>
                          <span className="font-display font-bold text-base text-folio-ink mt-1 block">
                            {formatCurrency(
                              listing.privateData.franchisorApprovalDetails.minimumNetWorthRequirement
                            )}
                          </span>
                        </div>
                        <div className="p-4 bg-folio-bone">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-folio-inkMuted block">
                            Training
                          </span>
                          <span className="font-display font-bold text-base text-folio-ink mt-1 block">
                            {listing.privateData.franchisorApprovalDetails.trainingDurationWeeks} Weeks
                          </span>
                        </div>
                      </div>

                      <div className="p-6">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-3">
                          4-Stage Corporate Approval Sequence
                        </h3>
                        <ol className="divide-y divide-folio-ruleMuted border border-folio-rule rounded-sm">
                          {[
                            'Initial Screening & Background Liquidity Review',
                            'FDD Receipt Acknowledgement & Disclosure Period',
                            'Corporate Interview & Brand Standards Evaluation',
                            'Final Franchise Agreement Sign-off & Escrow Settlement',
                          ].map((st, i) => (
                            <li key={i} className="flex items-center gap-3 px-4 py-3 text-sm text-folio-ink">
                              <span className="font-mono text-xs font-bold text-folio-seal tabular-nums">
                                0{i + 1}
                              </span>
                              <span>{st}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm overflow-hidden">
                      <div className="p-6 pb-4 border-b border-folio-rule">
                        <h2 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                          Commercial Lease Terms
                        </h2>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-folio-rule tabular-nums">
                        <div className="divide-y divide-folio-rule">
                          <div className="p-5">
                            <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                              Monthly Rent (NNN)
                            </span>
                            <p className="font-display font-bold text-lg text-folio-ink mt-1">
                              {formatCurrency(listing.privateData.leaseDetails.monthlyRent)} / mo
                            </p>
                          </div>
                          <div className="p-5">
                            <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                              Current Lease Expiration
                            </span>
                            <p className="font-display font-bold text-lg text-folio-ink mt-1">
                              {listing.privateData.leaseDetails.expirationDate}
                            </p>
                          </div>
                        </div>
                        <div className="divide-y divide-folio-rule">
                          <div className="p-5">
                            <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                              Facility Square Footage
                            </span>
                            <p className="font-display font-bold text-lg text-folio-ink mt-1">
                              {listing.privateData.leaseDetails.squareFootage.toLocaleString()} Sq. Ft.
                            </p>
                          </div>
                          <div className="p-5">
                            <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                              Renewal Options
                            </span>
                            <p className="font-display font-bold text-lg text-folio-ink mt-1">
                              {listing.privateData.leaseDetails.renewalOptions}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 4: Downloadable VDR Dossiers */}
                {activeTab === 'dossiers' && (
                  <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm overflow-hidden panel-reveal">
                    <div className="p-6 pb-4 border-b border-folio-rule">
                      <h2 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                        Due Diligence Dossiers
                      </h2>
                      <p className="text-xs text-folio-inkMuted mt-0.5">
                        Certified schedules watermarked with your executed NDA identity.
                      </p>
                    </div>

                    <div className="divide-y divide-folio-rule">
                      {listing.privateData.documents.map((doc, idx) => (
                        <div
                          key={idx}
                          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-folio-bone transition-colors"
                        >
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                            <div className="w-10 h-10 shrink-0 rounded-sm bg-folio-vault text-folio-goldInk border border-folio-goldBorder/35 flex items-center justify-center">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-folio-ink break-words">
                                {doc.title}
                              </p>
                              <span className="text-xs font-mono text-folio-inkMuted">
                                {doc.type} · {doc.fileSize}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDownloadDoc(idx, doc.title)}
                            className="w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm bg-atrium-twilight hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider transition-all shrink-0"
                          >
                            <Download className="w-3.5 h-3.5 text-folio-goldInk shrink-0" />
                            <span>Download PDF</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Locked View before Digital NDA Execution */
              <div className="space-y-6">
                <div className="bg-folio-sheet rounded-md p-6 border border-folio-rule shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b border-folio-ruleMuted">
                    <h2 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                      Executive Business Summary
                    </h2>
                    <span className="text-xs font-mono text-folio-inkMuted tabular-nums">
                      Est. {listing.establishedYear} · {listing.employeeCount} Staff
                    </span>
                  </div>

                  <p className="text-sm text-folio-inkSoft leading-relaxed max-w-[68ch]">
                    {listing.teaserSummary}
                  </p>

                  {listing.highlights && listing.highlights.length > 0 && (
                    <div className="pt-4 border-t border-folio-ruleMuted">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-folio-ink mb-3">
                        Investment Highlights
                      </h3>
                      <ul className="space-y-2.5">
                        {listing.highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-folio-inkSoft">
                            <CheckCircle2 className="w-4 h-4 text-folio-clearance shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Locked VDR Preview */}
                <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-folio-goldBorder/30 flex items-center justify-between gap-3 bg-folio-sealSoft/35">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-folio-ink">
                      <Lock className="w-4 h-4 text-folio-seal shrink-0" />
                      <span>Included Inside Encrypted Data Room</span>
                    </span>
                    <span className="text-xs font-mono text-folio-inkMuted uppercase">
                      Unlocks on NDA Sign-Off
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-folio-rule">
                    <div className="divide-y divide-folio-rule">
                      <div className="p-4 flex items-center gap-3 text-sm text-folio-inkSoft">
                        <TrendingUp className="w-4 h-4 text-folio-clearance shrink-0" />
                        <span>3-Year Certified P&amp;L &amp; SDE Add-Backs</span>
                      </div>
                      <div className="p-4 flex items-center gap-3 text-sm text-folio-inkSoft">
                        <MapPin className="w-4 h-4 text-folio-clearance shrink-0" />
                        <span>Exact Store Street Address &amp; GeoJSON Map</span>
                      </div>
                    </div>
                    <div className="divide-y divide-folio-rule">
                      <div className="p-4 flex items-center gap-3 text-sm text-folio-inkSoft">
                        <ShieldCheck className="w-4 h-4 text-folio-clearance shrink-0" />
                        <span>Franchisor Transfer Criteria &amp; Lease Terms</span>
                      </div>
                      <div className="p-4 flex items-center gap-3 text-sm text-folio-inkSoft">
                        <FileText className="w-4 h-4 text-folio-clearance shrink-0" />
                        <span>Downloadable FDD &amp; Tax Return Packages</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Digital NDA Pad OR Unlocked Deal Actions */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            {!ndaSigned ? (
              <div className="bg-folio-sheet rounded-md p-6 border border-folio-rule shadow-sm space-y-5">
                <div className="pb-4 border-b border-folio-ruleMuted">
                  <h2 className="font-display font-extrabold text-lg text-folio-ink uppercase tracking-[0.015em] leading-snug">
                    Execute NDA to Unlock{' '}
                    <span className="text-folio-clearance">Data Room</span>
                  </h2>
                  <p className="text-xs text-folio-inkSoft mt-1.5 leading-relaxed">
                    Generate a cryptographically bound agreement to unlock brand identity, street address, and certified 3-year P&amp;Ls.
                  </p>
                </div>

                {qualificationInfo && qualificationInfo.canExecuteNda === false && (
                  <div className="p-3.5 rounded-sm bg-amber-50 border border-amber-300 text-amber-900 text-xs space-y-2">
                    <p className="font-bold uppercase tracking-wider">
                      Qualification Gate Pending
                    </p>
                    <p className="leading-relaxed">
                      {qualificationInfo.qualificationMessage ||
                        'Verified email, admin proof-of-funds approval, and 30% minimum liquid capital are required before executing an NDA.'}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {!qualificationInfo.isEmailVerified && (
                        <Link
                          href="/verify-email"
                          className="inline-flex items-center px-3 py-1.5 rounded-sm bg-amber-900 text-white font-semibold hover:bg-amber-800"
                        >
                          Verify Email
                        </Link>
                      )}
                      {qualificationInfo.qualificationCode === 'INSUFFICIENT_LIQUIDITY' ||
                      !qualificationInfo.isAccountVerified ? (
                        <button
                          type="button"
                          onClick={() => {
                            setProofAmountInput(String(activeLiquidCapital));
                            setProofError(null);
                            setProofModalOpen(true);
                          }}
                          className="inline-flex items-center px-3 py-1.5 rounded-sm border border-amber-700 text-amber-900 font-semibold hover:bg-amber-100"
                        >
                          Update Declared Liquidity
                        </button>
                      ) : null}
                    </div>
                  </div>
                )}

                {ndaError && (
                  <div className="p-3 rounded-sm bg-rose-50 border border-rose-300 text-rose-700 text-xs font-medium">
                    {ndaError}
                  </div>
                )}

                <form onSubmit={handleSignNda} className="space-y-4">
                  <div>
                    <label htmlFor="nda-fullname" className={labelClass}>
                      Legal Signer Name
                    </label>
                    <input
                      id="nda-fullname"
                      type="text"
                      required
                      placeholder="e.g. David Reynolds"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="nda-company" className={labelClass}>
                        Corporate Entity
                      </label>
                      <input
                        id="nda-company"
                        type="text"
                        placeholder="Apex Capital LLC"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="nda-phone" className={labelClass}>
                        Phone Number
                      </label>
                      <input
                        id="nda-phone"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="nda-signature" className={labelClass}>
                      Electronic Signature
                    </label>
                    <input
                      id="nda-signature"
                      type="text"
                      required
                      placeholder="/s/ Full Legal Signature"
                      value={signature}
                      onChange={(e) => setSignature(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-sm border-2 border-folio-clearance/45 bg-folio-bone font-serif italic text-base text-folio-ink focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
                    />
                    <span className="text-[11px] font-mono text-folio-inkMuted mt-1 block">
                      Timestamp &amp; host binding enabled ({clientHost})
                    </span>
                  </div>

                  <div>
                    <label htmlFor="nda-confirm-password" className={labelClass}>
                      Step-Up Re-Authentication (Account Password)
                    </label>
                    <input
                      id="nda-confirm-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      suppressHydrationWarning
                      placeholder="Re-enter your account password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                        className="mt-0.5 rounded-sm border-folio-rule text-folio-clearance focus:ring-folio-clearance"
                      />
                      <span className="text-xs text-folio-inkSoft leading-snug">
                        I agree to strict 24-month confidentiality and will not contact store staff, managers, or landlords directly.
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedLiquidity}
                        onChange={(e) => setAgreedLiquidity(e.target.checked)}
                        className="mt-0.5 rounded-sm border-folio-rule text-folio-clearance focus:ring-folio-clearance"
                      />
                      <span className="text-xs text-folio-inkSoft leading-snug tabular-nums">
                        {requiredLiquidCapital > 0
                          ? `I certify that I meet the minimum liquidity threshold of ${formatCurrency(
                              requiredLiquidCapital
                            )}.`
                          : 'I certify that I meet the franchisor’s 30% liquid capital qualification threshold.'}
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={signingNda}
                    className="w-full min-h-[46px] py-3 px-5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {signingNda ? (
                      <span>Executing NDA &amp; Unlocking...</span>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Execute NDA &amp; Unlock Data Room</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-folio-sheet rounded-md p-6 border border-folio-rule shadow-sm space-y-5">
                <div className="p-4 rounded-sm bg-folio-clearanceSoft border border-folio-clearance/25 flex items-center gap-3">
                  <div className="w-9 h-9 shrink-0 rounded-sm bg-atrium-cta text-white flex items-center justify-center">
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-xs text-folio-ink uppercase tracking-wider">
                      NDA Executed &amp; Bound
                    </h2>
                    <p className="text-xs font-mono text-folio-clearance truncate tabular-nums">
                      Audit Token: {listingId.slice(-6).toUpperCase()}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadNda}
                  className="w-full min-h-[42px] py-2.5 px-4 rounded-sm bg-atrium-twilight hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                >
                  <Download className="w-4 h-4 text-folio-clearanceInk shrink-0" />
                  <span>Download Executed NDA (PDF)</span>
                </button>

                <div className="pt-4 border-t border-folio-ruleMuted space-y-4">
                  <div>
                    <h3 className="font-display font-bold text-base text-folio-ink uppercase tracking-tight">
                      Purchase Offer &amp; Acquisition
                    </h3>
                    <p className="text-xs text-folio-inkSoft mt-1 leading-relaxed">
                      Submit a binding Letter of Intent (LOI) directly to the seller and franchise transfer director.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setOfferModalOpen(true)}
                      className="w-full min-h-[46px] py-3 px-4 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                      <FileCheck className="w-4 h-4 shrink-0" />
                      <span>Submit Purchase Offer (LOI)</span>
                    </button>

                    <a
                      href="mailto:advisory@resalehub.com?subject=Schedule%20Private%20Store%20Tour"
                      className="w-full min-h-[42px] py-2.5 px-4 rounded-sm border border-folio-ink bg-white hover:bg-folio-stone text-folio-ink font-bold text-xs uppercase tracking-wider flex items-center justify-center transition-colors"
                    >
                      Schedule Private Store Tour
                    </a>
                  </div>
                </div>

                <div className="pt-4 border-t border-folio-ruleMuted text-center space-y-2">
                  <p className="text-xs text-folio-inkMuted">
                    Lead Broker: Arthur Pendelton, CBI · +1 (800) 840-7372
                  </p>
                  <button
                    type="button"
                    onClick={() => setFeedbackOpen(true)}
                    className="text-xs font-semibold text-folio-clearance hover:underline"
                  >
                    Share Deal Room &amp; VDR Feedback
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        defaultCategory="deal_room"
        pagePath={`/listings/${listingId}`}
      />

      {/* Proof of Funds Modal */}
      {proofModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proof-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-folio-vault/80 backdrop-blur-sm"
        >
          <div className="bg-folio-sheet rounded-md p-6 max-w-md w-full my-auto border border-folio-rule shadow-xl space-y-5 panel-reveal">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-folio-ruleMuted">
              <h3 id="proof-modal-title" className="font-display font-bold text-lg text-folio-ink uppercase">
                Submit Proof of Funds
              </h3>
              <button
                type="button"
                aria-label="Close proof of funds dialog"
                onClick={() => setProofModalOpen(false)}
                className="p-1 text-folio-inkMuted hover:text-folio-ink rounded-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-folio-inkSoft leading-relaxed">
              Provide verified bank balance or CPA liquidity certification to meet franchisor transfer criteria (&gt;30% asking price).
            </p>

            <form onSubmit={handleUpdateProofOfFunds} className="space-y-4">
              {proofError && (
                <div className="p-3 rounded-sm bg-rose-50 border border-rose-300 text-rose-700 text-xs font-medium">
                  {proofError}
                </div>
              )}
              <div>
                <label htmlFor="proof-amount-input" className={labelClass}>
                  Self-Reported Liquid Capital ($ USD)
                </label>
                <input
                  id="proof-amount-input"
                  type="number"
                  required
                  min="0"
                  value={proofAmountInput}
                  onChange={(e) => setProofAmountInput(e.target.value)}
                  className={`${inputClass} font-mono font-bold tabular-nums`}
                />
                <p className="text-[11px] text-folio-inkMuted mt-1">
                  Updating this amount resets account verification until reviewed by a platform administrator.
                </p>
              </div>

              <div>
                <span className={labelClass}>Supporting Document (PDF / Image)</span>
                <label
                  htmlFor="file-upload"
                  className="block border border-dashed border-folio-rule hover:border-folio-clearance rounded-sm p-4 text-center cursor-pointer transition-colors bg-folio-bone"
                >
                  <Upload className="w-5 h-5 text-folio-inkMuted mx-auto mb-1.5" />
                  <span className="text-xs text-folio-ink font-semibold block">
                    {proofFileName || 'Select Bank Statement or CPA Letter'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => setProofFileName(e.target.files?.[0]?.name || '')}
                    className="hidden"
                    id="file-upload"
                  />
                </label>
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setProofModalOpen(false)}
                  className="flex-1 min-h-[42px] py-2.5 rounded-sm border border-folio-rule bg-white hover:bg-folio-stone text-folio-inkSoft font-bold text-xs uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingProof}
                  className="flex-1 min-h-[42px] py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
                >
                  {uploadingProof ? 'Submitting...' : 'Save Declaration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Purchase Offer (LOI) Submission Modal */}
      {offerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-folio-vault/80 backdrop-blur-sm"
        >
          <div className="bg-folio-sheet rounded-md p-6 max-w-lg w-full my-auto border border-folio-rule shadow-xl space-y-5 panel-reveal">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-folio-ruleMuted">
              <h3 id="offer-modal-title" className="font-display font-bold text-lg text-folio-ink uppercase">
                Submit Purchase Offer (LOI)
              </h3>
              <button
                type="button"
                aria-label="Close offer dialog"
                onClick={() => setOfferModalOpen(false)}
                className="p-1 text-folio-inkMuted hover:text-folio-ink rounded-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {offerSuccess ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-12 h-12 rounded-sm bg-folio-clearanceSoft text-folio-clearance flex items-center justify-center mx-auto border border-folio-clearance/25">
                  <Check className="w-6 h-6 stroke-[2.5]" />
                </div>
                <h4 className="font-display font-bold text-lg text-folio-ink uppercase">
                  Offer Successfully Delivered
                </h4>
                <p className="text-xs text-folio-inkSoft">
                  The seller has been notified and will review your terms.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitOffer} className="space-y-4">
                {offerError && (
                  <div className="p-3 rounded-sm bg-rose-50 border border-rose-300 text-rose-700 text-xs font-medium">
                    {offerError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="loi-amount" className={labelClass}>
                      Offer Purchase Price ($ USD)
                    </label>
                    <input
                      id="loi-amount"
                      type="number"
                      required
                      value={offerAmount}
                      onChange={(e) => setOfferAmount(e.target.value)}
                      className={`${inputClass} font-mono font-bold tabular-nums`}
                    />
                  </div>

                  <div>
                    <label htmlFor="loi-down" className={labelClass}>
                      Cash Down Payment ($ USD)
                    </label>
                    <input
                      id="loi-down"
                      type="number"
                      required
                      value={cashDownPayment}
                      onChange={(e) => setCashDownPayment(e.target.value)}
                      className={`${inputClass} font-mono font-bold text-folio-clearance tabular-nums`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="loi-financing" className={labelClass}>
                      Financing Structure
                    </label>
                    <select
                      id="loi-financing"
                      value={financingType}
                      onChange={(e) => setFinancingType(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="SBA 7(a) Loan">SBA 7(a) Loan (70-80%)</option>
                      <option value="All Cash">All Cash / Equity</option>
                      <option value="Seller Financing">Seller Financing (20%)</option>
                      <option value="Conventional Bank">Conventional Commercial Loan</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="loi-timeline" className={labelClass}>
                      Target Closing Timeline
                    </label>
                    <select
                      id="loi-timeline"
                      value={closingTimelineDays}
                      onChange={(e) => setClosingTimelineDays(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="45">45 Days Expedited</option>
                      <option value="60">60 Days Standard</option>
                      <option value="90">90 Days Extended</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className={labelClass}>Standard Closing Contingencies</span>
                  <div className="p-3 rounded-sm bg-folio-bone border border-folio-rule space-y-1.5 text-xs text-folio-inkSoft">
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-folio-clearance shrink-0" />
                      <span>Franchisor Corporate Transfer Approval</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-folio-clearance shrink-0" />
                      <span>Commercial Landlord Lease Assignment Consent</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-folio-clearance shrink-0" />
                      <span>CPA Final Financial &amp; Asset Audit Verification</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="loi-notes" className={labelClass}>
                    Offer Notes or Transition Terms
                  </label>
                  <textarea
                    id="loi-notes"
                    rows={2}
                    placeholder="Specify requests e.g. 4 weeks owner transition assistance..."
                    value={offerNotes}
                    onChange={(e) => setOfferNotes(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setOfferModalOpen(false)}
                    className="flex-1 min-h-[42px] py-2.5 rounded-sm border border-folio-rule bg-white hover:bg-folio-stone text-folio-inkSoft font-bold text-xs uppercase tracking-wider"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingOffer}
                    className="flex-1 min-h-[42px] py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {submittingOffer ? (
                      <span>Delivering Offer...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit LOI</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
