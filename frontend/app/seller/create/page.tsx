'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { WorkspaceHeader, WorkspaceAuthGuard } from '@/components/workspace/WorkspaceHeader';
import { TerritoryMap } from '@/components/marketplace/TerritoryMap';
import {
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Check,
  Briefcase,
} from 'lucide-react';

const CATEGORIES = [
  'Food & Beverage',
  'Fitness & Wellness',
  'Automotive Services',
  'Commercial & Home Services',
  'Health & Medical',
  'B2B Services',
  'Retail & Specialized',
];

const CATEGORY_IMAGES: Record<string, string> = {
  'Food & Beverage': '/assets/images/hero-buyers-qsr.jpg',
  'Fitness & Wellness': '/assets/images/listing-fitness.jpg',
  'Automotive Services': '/assets/images/listing-automotive.jpg',
  'Commercial & Home Services': '/assets/images/listing-cleaning.jpg',
  'Health & Medical': '/assets/images/listing-senior-care.jpg',
  'B2B Services': '/assets/images/hero-boardroom-default.jpg',
  'Retail & Specialized': '/assets/images/hero-landing.jpg',
};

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
  const safeRadius = Math.max(
    1,
    Math.min(50, Number.isFinite(radiusMiles) ? radiusMiles : 5)
  );
  const latDelta = safeRadius / 69.0;
  const lngDelta =
    safeRadius / (69.0 * Math.max(0.2, Math.cos((safeLat * Math.PI) / 180)));

  const ring: number[][] = [];
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2;
    const lng = Number((safeLng + Math.cos(angle) * lngDelta).toFixed(5));
    const lat = Number((safeLat + Math.sin(angle) * latDelta).toFixed(5));
    ring.push([lng, lat]);
  }
  ring.push([...ring[0]]);
  return [ring];
}

export default function SellerCreatePage() {
  const router = useRouter();
  const { user, token, isAuthenticated, isLoading } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    publicTitle: '',
    category: 'Food & Beverage',
    region: '',
    state: 'CO',
    teaserSummary: '',
    highlight1: '',
    highlight2: '',
    highlight3: '',
    imageUrl: '/assets/images/hero-buyers-qsr.jpg',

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
    territoryZone: 'Standard 5-Mile Protected Radius',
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

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => {
      if (field === 'category') {
        const isDefaultCategoryImg = Object.values(CATEGORY_IMAGES).includes(
          prev.imageUrl
        );
        return {
          ...prev,
          category: value,
          imageUrl: isDefaultCategoryImg
            ? CATEGORY_IMAGES[value] || prev.imageUrl
            : prev.imageUrl,
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const validateUpToStep = (targetStep: number): boolean => {
    if (targetStep > 1) {
      if (!formData.publicTitle || !formData.region || !formData.teaserSummary) {
        setError('Complete Public Title, Region, and Executive Summary before continuing.');
        return false;
      }
    }
    if (targetStep > 2) {
      if (!formData.askingPrice || !formData.cashFlow) {
        setError('Specify both Asking Price and Annual Cash Flow (SDE).');
        return false;
      }
    }
    if (targetStep > 3) {
      if (!formData.brandName || !formData.exactAddress || !formData.city) {
        setError('Provide Confidential Brand Name, street address, and city.');
        return false;
      }
    }
    return true;
  };

  const handleStepSelect = (targetStep: number) => {
    setError(null);
    if (targetStep <= currentStep || validateUpToStep(targetStep)) {
      setCurrentStep(targetStep);
    }
  };

  const handleNext = () => {
    setError(null);
    const next = Math.min(currentStep + 1, 5);
    if (validateUpToStep(next)) {
      setCurrentStep(next);
    }
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handlePublish = async () => {
    setSubmitting(true);
    setError(null);

    const highlights = [
      formData.highlight1 || 'Turnkey management team in place',
      formData.highlight2 || 'Prime commercial real estate pad site',
      formData.highlight3 || 'High recurring customer volume',
    ].filter(Boolean);

    const payload = {
      publicTitle: formData.publicTitle,
      category: formData.category,
      region: formData.region,
      state: formData.state.toUpperCase(),
      askingPrice: Number(formData.askingPrice),
      cashFlow: Number(formData.cashFlow),
      grossRevenue: Number(formData.grossRevenue),
      inventory: Number(formData.inventory),
      establishedYear: Number(formData.establishedYear),
      employeeCount: Number(formData.employeeCount),
      teaserSummary: formData.teaserSummary,
      imageUrl: formData.imageUrl,
      highlights,
      territoryCoordinates: computedTerritory,
      privateData: {
        brandName: formData.brandName,
        legalEntity: formData.legalEntity || `${formData.brandName} Operating LLC`,
        exactAddress: formData.exactAddress,
        city: formData.city,
        zipCode: formData.zipCode || '80001',
        pnlBreakdown: {
          annualGrossRevenue: Number(formData.grossRevenue),
          costOfGoodsSold: Math.round(Number(formData.grossRevenue) * 0.28),
          grossProfit: Math.round(Number(formData.grossRevenue) * 0.72),
          operatingExpenses: Math.round(Number(formData.cashFlow) * 0.7),
          payroll: Math.round(Number(formData.grossRevenue) * 0.22),
          royalties: Math.round(Number(formData.grossRevenue) * 0.06),
          marketingFund: Math.round(Number(formData.grossRevenue) * 0.02),
          rentAndLease: 72000,
          ebitda: Number(formData.cashFlow),
          netDiscretionaryEarnings: Number(formData.cashFlow),
        },
        franchisorApprovalDetails: {
          franchiseFee: 45000,
          transferFee: Number(formData.transferFee),
          minimumNetWorthRequirement: Number(formData.minimumNetWorthRequirement),
          minimumLiquidCapitalRequirement: Number(
            formData.minimumLiquidCapitalRequirement
          ),
          trainingDurationWeeks: Number(formData.trainingDurationWeeks),
          transferApprovalStages: [
            'Candidate Background & Liquidity Screen',
            'Franchisor Discovery Day Interview',
            'Corporate Transfer Committee Approval',
            'Franchise Agreement & Lease Assignment',
            'Operational Management Training',
            'Escrow Disbursement & Store Cutover',
          ],
        },
        leaseDetails: {
          monthlyRent: 6000,
          squareFootage: 2200,
          expirationDate: '2030-12-31',
          renewalOptions: 'Two 5-Year Extensions',
        },
        documents: [
          {
            title: 'Certified 3-Year Profit & Loss Statements',
            type: 'P&L Statement',
            fileUrl: '/mock-vdr/certified-pl.pdf',
            fileSize: '3.1 MB',
          },
          {
            title: 'Corporate Federal Tax Returns (Past 3 Years)',
            type: 'Tax Return',
            fileUrl: '/mock-vdr/tax-returns.pdf',
            fileSize: '4.5 MB',
          },
          {
            title: 'Franchise Disclosure Document (FDD) Item 19',
            type: 'Franchise Agreement',
            fileUrl: '/mock-vdr/fdd-disclosure.pdf',
            fileSize: '8.4 MB',
          },
        ],
      },
    };

    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to publish listing.');
      }

      router.push('/#listings-grid');
    } catch (err: any) {
      setError(err.message || 'Error publishing listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepsHeader = [
    { num: 1, title: 'Teaser' },
    { num: 2, title: 'Financials' },
    { num: 3, title: 'Confidential' },
    { num: 4, title: 'Territory' },
    { num: 5, title: 'Publish' },
  ];

  const inputClass =
    'w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2';
  const labelClass =
    'block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5';

  const studioTabs =
    user?.role === 'consultant'
      ? [
          { label: 'Advisor Queue', href: '/consultant/dashboard' },
          { label: 'Listing Studio', href: '/seller/create', active: true },
          { label: 'Blind Resales', href: '/#listings-grid' },
        ]
      : [
          { label: 'Offers Pipeline', href: '/seller/offers' },
          { label: 'Listing Studio', href: '/seller/create', active: true },
          { label: 'Blind Resales', href: '/#listings-grid' },
        ];

  return (
    <div className="min-h-screen bg-folio-bone">
      <WorkspaceHeader
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          {
            label: user?.role === 'consultant' ? 'Advisor Portal' : 'Seller Console',
            href: user?.role === 'consultant' ? '/consultant/dashboard' : '/seller/offers',
          },
          { label: 'Listing Studio' },
        ]}
        title="Build Your"
        highlightWord="Blind Resale"
        subtitle="Recast unit financials, configure your protected GeoJSON polygon, and preview both public blind teaser and NDA-unlocked VDR views."
        tabs={studioTabs}
        actions={
          <Link
            href={user?.role === 'consultant' ? '/consultant/dashboard' : '/seller/offers'}
            className="min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm border border-folio-vaultRule bg-folio-vaultSurface hover:border-folio-clearanceInk text-white font-bold text-xs uppercase tracking-wider transition-colors"
          >
            <Briefcase className="w-3.5 h-3.5 text-folio-clearanceInk shrink-0" />
            <span>{user?.role === 'consultant' ? 'Back to Co-Op Queue' : 'View Received Offers'}</span>
          </Link>
        }
      />

      <WorkspaceAuthGuard
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['seller', 'consultant', 'admin']}
        loginRedirect="/seller/create"
        portalName="Seller Listing Studio"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          {/* Interactive Step Bar */}
          <nav aria-label="Listing Studio Steps" className="bg-folio-sheet rounded-md border border-folio-rule p-1.5 grid grid-cols-2 sm:grid-cols-5 gap-1.5 shadow-sm">
            {stepsHeader.map((s) => {
              const isCurrent = currentStep === s.num;
              const isPast = currentStep > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => handleStepSelect(s.num)}
                  className={`min-h-[40px] px-3 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border transition-colors ${
                    isCurrent
                      ? 'bg-folio-vault text-folio-goldInk border-folio-goldBorder/40'
                      : isPast
                      ? 'bg-folio-clearanceSoft text-folio-clearance border-folio-clearance/30 hover:bg-folio-clearanceSoft/80'
                      : 'border-transparent text-folio-inkMuted hover:bg-folio-stone'
                  }`}
                >
                  {isPast && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />}
                  <span className="truncate tabular-nums">
                    {s.num}. {s.title}
                  </span>
                </button>
              );
            })}
          </nav>

          {error && (
            <div className="p-3.5 rounded-sm bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Clean Single-Level Studio Sheet */}
          <div className="bg-folio-sheet rounded-md p-6 sm:p-8 lg:p-10 border border-folio-rule shadow-sm">
            {/* Step 1: Blind Teaser Identity */}
            {currentStep === 1 && (
              <div className="space-y-5 panel-reveal">
                <div className="pb-4 border-b border-folio-ruleMuted">
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-folio-ink uppercase tracking-tight">
                    Step 1 — Public Blind Teaser Identity
                  </h2>
                  <p className="text-sm text-folio-inkSoft mt-1">
                    Keep this strictly blind. Do not include your franchise brand name or exact street address.
                  </p>
                </div>

                <div>
                  <label htmlFor="studio-title" className={labelClass}>
                    Public Listing Title (Blind Headline)
                  </label>
                  <input
                    id="studio-title"
                    type="text"
                    required
                    placeholder="e.g. High-Volume Fast Casual QSR Franchise - North Denver"
                    value={formData.publicTitle}
                    onChange={(e) => handleChange('publicTitle', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="studio-category" className={labelClass}>
                      Industry Category
                    </label>
                    <select
                      id="studio-category"
                      value={formData.category}
                      onChange={(e) => handleChange('category', e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="studio-region" className={labelClass}>
                      Metro Region &amp; State
                    </label>
                    <input
                      id="studio-region"
                      type="text"
                      required
                      placeholder="e.g. Denver Metro, CO"
                      value={formData.region}
                      onChange={(e) => handleChange('region', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="studio-summary" className={labelClass}>
                    Blind Executive Summary
                  </label>
                  <textarea
                    id="studio-summary"
                    rows={4}
                    required
                    placeholder="Describe the opportunity without exposing brand identity..."
                    value={formData.teaserSummary}
                    onChange={(e) => handleChange('teaserSummary', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-3">
                  <label htmlFor="studio-hl1" className={labelClass}>
                    Key Strengths &amp; Highlights
                  </label>
                  <input
                    id="studio-hl1"
                    type="text"
                    placeholder="Highlight 1: e.g. Fully remodeled store meeting latest 2026 franchisor specs"
                    value={formData.highlight1}
                    onChange={(e) => handleChange('highlight1', e.target.value)}
                    className={inputClass}
                  />
                  <input
                    id="studio-hl2"
                    type="text"
                    placeholder="Highlight 2: e.g. Prime anchor center pad site with double-lane drive-thru"
                    value={formData.highlight2}
                    onChange={(e) => handleChange('highlight2', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Financial Metrics */}
            {currentStep === 2 && (
              <div className="space-y-5 panel-reveal">
                <div className="pb-4 border-b border-folio-ruleMuted">
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-folio-ink uppercase tracking-tight">
                    Step 2 — Financial Performance &amp; Recasting
                  </h2>
                  <p className="text-sm text-folio-inkSoft mt-1">
                    Financial figures are hidden from unauthenticated guests and revealed only inside signed NDA deal rooms.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 tabular-nums">
                  <div>
                    <label htmlFor="studio-asking" className={labelClass}>
                      Asking Price ($ USD)
                    </label>
                    <input
                      id="studio-asking"
                      type="number"
                      required
                      value={formData.askingPrice}
                      onChange={(e) => handleChange('askingPrice', e.target.value)}
                      className={`${inputClass} font-mono font-bold`}
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-sde" className={labelClass}>
                      Seller Discretionary Earnings (SDE / Cash Flow)
                    </label>
                    <input
                      id="studio-sde"
                      type="number"
                      required
                      value={formData.cashFlow}
                      onChange={(e) => handleChange('cashFlow', e.target.value)}
                      className={`${inputClass} font-mono font-bold text-folio-clearance`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 tabular-nums">
                  <div>
                    <label htmlFor="studio-rev" className={labelClass}>
                      Annual Gross Revenue ($ USD)
                    </label>
                    <input
                      id="studio-rev"
                      type="number"
                      required
                      value={formData.grossRevenue}
                      onChange={(e) => handleChange('grossRevenue', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-inv" className={labelClass}>
                      Included Inventory Value ($ USD)
                    </label>
                    <input
                      id="studio-inv"
                      type="number"
                      value={formData.inventory}
                      onChange={(e) => handleChange('inventory', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 tabular-nums">
                  <div>
                    <label htmlFor="studio-est" className={labelClass}>
                      Year Established
                    </label>
                    <input
                      id="studio-est"
                      type="number"
                      value={formData.establishedYear}
                      onChange={(e) => handleChange('establishedYear', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-staff" className={labelClass}>
                      Staff &amp; Employee Count
                    </label>
                    <input
                      id="studio-staff"
                      type="number"
                      value={formData.employeeCount}
                      onChange={(e) => handleChange('employeeCount', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Confidential Brand & Physical Address */}
            {currentStep === 3 && (
              <div className="space-y-5 panel-reveal">
                <div className="pb-4 border-b border-folio-ruleMuted">
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-folio-ink uppercase tracking-tight">
                    Step 3 — Confidential Brand &amp; Location
                  </h2>
                  <p className="text-sm text-folio-inkSoft mt-1">
                    Locked behind the 1-click Digital NDA gate until verified buyer clearance.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="studio-brand" className={labelClass}>
                      Actual Brand Name &amp; Store Unit #
                    </label>
                    <input
                      id="studio-brand"
                      type="text"
                      required
                      placeholder="e.g. Jersey Mike's Subs #14022"
                      value={formData.brandName}
                      onChange={(e) => handleChange('brandName', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-entity" className={labelClass}>
                      Legal Operating Entity
                    </label>
                    <input
                      id="studio-entity"
                      type="text"
                      placeholder="e.g. Mile High Subs LLC"
                      value={formData.legalEntity}
                      onChange={(e) => handleChange('legalEntity', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="studio-address" className={labelClass}>
                    Exact Physical Street Address
                  </label>
                  <input
                    id="studio-address"
                    type="text"
                    required
                    placeholder="e.g. 10440 Federal Blvd, Suite A"
                    value={formData.exactAddress}
                    onChange={(e) => handleChange('exactAddress', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="studio-city" className={labelClass}>
                      City
                    </label>
                    <input
                      id="studio-city"
                      type="text"
                      required
                      placeholder="Westminster"
                      value={formData.city}
                      onChange={(e) => handleChange('city', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-zip" className={labelClass}>
                      Zip Code
                    </label>
                    <input
                      id="studio-zip"
                      type="text"
                      placeholder="80031"
                      value={formData.zipCode}
                      onChange={(e) => handleChange('zipCode', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Franchisor & Territory Requirements */}
            {currentStep === 4 && (
              <div className="space-y-6 panel-reveal">
                <div className="pb-4 border-b border-folio-ruleMuted">
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-folio-ink uppercase tracking-tight">
                    Step 4 — Franchisor &amp; Territory Criteria
                  </h2>
                  <p className="text-sm text-folio-inkSoft mt-1">
                    Define transfer thresholds and protected GeoJSON spatial boundaries.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 tabular-nums">
                  <div>
                    <label htmlFor="studio-fee" className={labelClass}>
                      Franchisor Transfer Fee ($)
                    </label>
                    <input
                      id="studio-fee"
                      type="number"
                      value={formData.transferFee}
                      onChange={(e) => handleChange('transferFee', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-liq" className={labelClass}>
                      Buyer Min Liquid Capital ($)
                    </label>
                    <input
                      id="studio-liq"
                      type="number"
                      value={formData.minimumLiquidCapitalRequirement}
                      onChange={(e) =>
                        handleChange('minimumLiquidCapitalRequirement', e.target.value)
                      }
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-nw" className={labelClass}>
                      Buyer Min Net Worth ($)
                    </label>
                    <input
                      id="studio-nw"
                      type="number"
                      value={formData.minimumNetWorthRequirement}
                      onChange={(e) =>
                        handleChange('minimumNetWorthRequirement', e.target.value)
                      }
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-train" className={labelClass}>
                      Corporate Training Duration
                    </label>
                    <select
                      id="studio-train"
                      value={formData.trainingDurationWeeks}
                      onChange={(e) =>
                        handleChange('trainingDurationWeeks', e.target.value)
                      }
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="2">2 Weeks Training</option>
                      <option value="3">3 Weeks Training</option>
                      <option value="4">4 Weeks Training</option>
                      <option value="6">6 Weeks Training</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-folio-ruleMuted space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-folio-ink">
                      Protected GeoJSON Polygon Presets
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {METRO_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              centerLat: preset.lat,
                              centerLng: preset.lng,
                              state: preset.state,
                              region: prev.region || preset.label,
                            }))
                          }
                          className="px-2.5 py-1 rounded-sm bg-folio-bone hover:bg-folio-sealSoft hover:text-folio-seal text-xs font-bold text-folio-inkSoft border border-folio-rule transition-colors"
                        >
                          {preset.label.split(',')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                    <div>
                      <label htmlFor="studio-lat" className={labelClass}>
                        Center Latitude
                      </label>
                      <input
                        id="studio-lat"
                        type="number"
                        step="0.001"
                        value={formData.centerLat}
                        onChange={(e) => handleChange('centerLat', e.target.value)}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="studio-lng" className={labelClass}>
                        Center Longitude
                      </label>
                      <input
                        id="studio-lng"
                        type="number"
                        step="0.001"
                        value={formData.centerLng}
                        onChange={(e) => handleChange('centerLng', e.target.value)}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="studio-rad" className={labelClass}>
                        Protected Radius (Miles)
                      </label>
                      <input
                        id="studio-rad"
                        type="number"
                        min="1"
                        max="50"
                        value={formData.radiusMiles}
                        onChange={(e) => handleChange('radiusMiles', e.target.value)}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                  </div>

                  <TerritoryMap
                    embedded
                    region={
                      formData.region || `${formData.centerLat}, ${formData.centerLng}`
                    }
                    brandName={formData.brandName || 'Confidential Territory Preview'}
                    coordinates={computedTerritory}
                  />
                </div>
              </div>
            )}

            {/* Step 5: Review & Publish */}
            {currentStep === 5 && (
              <div className="space-y-6 panel-reveal">
                <div className="pb-4 border-b border-folio-ruleMuted">
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-folio-ink uppercase tracking-tight">
                    Step 5 — Review &amp; Publish Blind Listing
                  </h2>
                  <p className="text-sm text-folio-inkSoft mt-1">
                    Compare how unauthenticated guests see your blind teaser versus NDA-cleared buyers.
                  </p>
                </div>

                <div className="border border-folio-rule rounded-md grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-folio-rule overflow-hidden">
                  <div className="p-6 bg-folio-bone space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
                        Public Guest View
                      </span>
                      <span className="px-2 py-0.5 rounded-sm font-mono text-xs font-bold uppercase bg-folio-vault text-folio-goldInk border border-folio-goldBorder/35">
                        Blind
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-folio-ink uppercase">
                        {formData.publicTitle}
                      </h3>
                      <p className="text-xs text-folio-inkMuted mt-0.5">
                        {formData.category} · {formData.region}
                      </p>
                    </div>
                    <div className="p-4 rounded-sm bg-folio-vault text-center text-xs font-bold text-folio-goldInk border border-folio-goldBorder/35 uppercase flex items-center justify-center gap-2">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>Financials Redacted Behind NDA</span>
                    </div>
                  </div>

                  <div className="p-6 bg-folio-clearanceSoft/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-folio-clearance">
                        Verified NDA View
                      </span>
                      <span className="px-2 py-0.5 rounded-sm font-mono text-xs font-bold uppercase bg-atrium-cta text-white">
                        Unlocked
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-folio-ink uppercase">
                        {formData.brandName}
                      </h3>
                      <p className="text-xs text-folio-inkSoft mt-0.5">
                        {formData.exactAddress}, {formData.city}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-folio-rule border border-folio-rule rounded-sm bg-white tabular-nums">
                      <div className="p-3">
                        <span className="text-[11px] font-bold uppercase text-folio-inkMuted block">
                          Asking Price
                        </span>
                        <span className="font-mono font-bold text-sm text-folio-ink">
                          ${Number(formData.askingPrice).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-3">
                        <span className="text-[11px] font-bold uppercase text-folio-inkMuted block">
                          Cash Flow (SDE)
                        </span>
                        <span className="font-mono font-bold text-sm text-folio-clearance">
                          ${Number(formData.cashFlow).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-sm bg-folio-bone border border-folio-rule flex items-start sm:items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-folio-clearance shrink-0 mt-0.5 sm:mt-0" />
                  <p className="text-xs text-folio-inkSoft leading-relaxed">
                    By publishing, you certify that financial figures are accurate and that your listing complies with franchisor disclosure guidelines.
                  </p>
                </div>
              </div>
            )}

            {/* Studio Footer Controls */}
            <div className="mt-8 pt-6 border-t border-folio-rule flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm border border-folio-rule bg-white hover:bg-folio-stone text-folio-ink font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              {currentStep < 5 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm bg-atrium-twilight hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4 text-folio-clearanceInk" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePublish}
                  className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] transition-colors shadow-sm disabled:opacity-50"
                >
                  {submitting ? (
                    <span>Publishing Listing...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Publish Confidential Resale</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </WorkspaceAuthGuard>
    </div>
  );
}
