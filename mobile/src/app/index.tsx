import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import {
  ArrowRight,
  Building,
  CheckCircle2,
  Users,
  ShieldCheck,
  Handshake,
  Lock,
  Layers,
  MapPin,
  FileCheck,
  ChevronDown,
  PlusCircle,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, formatCurrency } from '@/lib/api';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { Listing } from '@/types';
import { COLORS } from '@/theme/theme';
import { SitePage, registerAnchorOffset, ScrollViewRef } from '@/components/SitePage';
import { WebHeroBanner } from '@/components/WebHeroBanner';
import { SearchFiltersMobile, SearchFilterValues } from '@/components/SearchFiltersMobile';
import { ListingTeaserCardMobile } from '@/components/ListingTeaserCardMobile';
import { FaqAccordion, FaqItem } from '@/components/FaqAccordion';

interface MyOfferSummary {
  _id: string;
  listing: string;
  listingTitle: string;
  offerAmount: number;
  status: string;
}

const HOMEPAGE_FAQS: FaqItem[] = [
  {
    q: 'How does ResaleHub protect confidentiality before revealing the store brand or street address?',
    a: 'Every public listing is scrubbed of franchise brand trademarks, store unit numbers, and exact physical addresses. Unauthenticated guests view only general metro regions, industry categories, and operational highlights until they create a verified account, declare liquidity thresholds, and execute a binding 1-click Digital Non-Disclosure Agreement (FORM NDA-2026-FRANCHISE).',
  },
  {
    q: 'Why acquire an operational franchise resale instead of opening a new ground-up unit?',
    a: 'Ground-up openings commonly consume 9 to 18 months in site selection, municipal permitting, buildouts, and local hiring before generating revenue. Operating resales deliver established day-one brand awareness, tenured staff, active commercial leases, and verifiable unit-level EBITDA/SDE.',
  },
  {
    q: 'What documents unlock inside the Virtual Data Room (VDR) after signing the NDA?',
    a: 'Signing the digital NDA unlocks exact brand identity and store street address, a 3-year recast P&L schedule showing Net Seller Discretionary Earnings (SDE), an interactive GeoJSON protected territory polygon map, commercial lease rent/expiration summaries, and downloadable FDD Item 19 & tax return packages.',
  },
  {
    q: 'How does ResaleHub coordinate corporate franchisor transfer approval?',
    a: 'Unlike general classifieds that loop the franchisor in too late, ResaleHub routes qualified buyers directly into a structured franchisor transfer portal covering Initial Screening & Liquidity Verification, FDD Receipt Acknowledgement, Corporate Interviews, and Final Franchise Agreement Sign-off.',
  },
  {
    q: 'What capital benchmarks do corporate franchisors and SBA lenders typically require?',
    a: 'Franchisors commonly require unencumbered liquid capital between $100,000 and $350,000+ alongside audited net worth of $350,000 to $1,500,000 depending on unit price. National SBA 7(a) preferred lenders typically underwrite for a 1.25x+ Debt Service Coverage Ratio and 680+ personal credit scores with 10–15% buyer equity down.',
  },
  {
    q: 'How is an existing franchise valued in the Seller Listing Studio?',
    a: 'Existing operational units are typically priced as a multiple of Seller Discretionary Earnings (SDE) or adjusted EBITDA (commonly 3.2x to 3.8x depending on sector performance, lease remaining options, and Item 19 rankings). Our Valuation Calculator and 5-step Listing Studio help model fair market ranges confidentially.',
  },
  {
    q: 'How can M&A brokers and franchise consultants co-broke deals on ResaleHub?',
    a: 'Certified M&A advisors can register their buyers under 12-month client non-circumvention protection or refer sellers into our Listing Studio. Guaranteed 50/50 commission splits ($25,000 to $250,000+ depending on enterprise value) settle directly via escrow at closing.',
  },
  {
    q: 'How quickly can qualified buyers progress from NDA execution to a definitive LOI and closing?',
    a: 'Verified buyers with pre-uploaded Proof of Funds typically complete Virtual Data Room financial diligence and submit a structured Letter of Intent within 14 days, moving through franchisor corporate approval and lease assignment over an average 60 to 90 day closing cycle.',
  },
];

export default function HomePage() {
  const { user, isAuthenticated, token } = useAuth();
  const scrollRef = useRef<ScrollViewRef>(null);
  const anchorOffsets = useRef<Record<string, number>>({});

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [myOffers, setMyOffers] = useState<MyOfferSummary[]>([]);
  const [offersExpanded, setOffersExpanded] = useState(false);

  const [filters, setFilters] = useState<SearchFilterValues>({
    search: '',
    category: 'All Categories',
    brand: 'All Brands',
    state: 'All States',
    priceRange: 'All Prices',
  });

  const loadListings = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setFetchError(null);

        const params = new URLSearchParams();
        if (filters.brand !== 'All Brands') {
          params.set('brand', filters.brand);
        }
        const qs = params.toString();
        const data = await apiFetch<{ success: boolean; listings: Listing[] }>(
          `/listings${qs ? `?${qs}` : ''}`
        );
        setListings(Array.isArray(data.listings) ? data.listings : []);
      } catch (err) {
        setFetchError(err instanceof Error ? err.message : 'Unable to load listings.');
        setListings([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filters.brand, token, isAuthenticated]
  );

  useEffect(() => {
    loadListings(false);
  }, [loadListings]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setMyOffers([]);
      setOffersExpanded(false);
      return;
    }
    apiFetch<{ success: boolean; offers: MyOfferSummary[] }>('/offers/my')
      .then((res) => setMyOffers(res.offers || []))
      .catch(() => {});
  }, [isAuthenticated, token]);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (filters.category !== 'All Categories' && item.category !== filters.category) return false;
      if (filters.state !== 'All States' && item.state !== filters.state) return false;
      if (filters.search.trim()) {
        const q = filters.search.trim().toLowerCase();
        const matches =
          item.publicTitle.toLowerCase().includes(q) ||
          item.region.toLowerCase().includes(q) ||
          item.teaserSummary.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (isAuthenticated && filters.priceRange !== 'All Prices') {
        if (item.askingPrice === null) return false;
        const p = item.askingPrice;
        if (filters.priceRange === 'under-1m' && p >= 1_000_000) return false;
        if (filters.priceRange === '1m-1.5m' && (p < 1_000_000 || p > 1_500_000)) return false;
        if (filters.priceRange === 'over-1.5m' && p <= 1_500_000) return false;
      }
      return true;
    });
  }, [listings, filters, isAuthenticated]);

  const scrollToListings = () => {
    const y = anchorOffsets.current['listings-grid'];
    if (typeof y === 'number') {
      scrollRef.current?.scrollTo({ y, animated: true });
    }
  };

  return (
    <SitePage
      scrollRef={scrollRef}
      anchorOffsets={anchorOffsets}
      refreshing={refreshing}
      onRefresh={() => loadListings(true)}
    >
      {/* 1. Architectural Landing Hero + 4-KPI Authority Strip */}
      <WebHeroBanner onBrowseListings={scrollToListings} />

      {/* Signed-In Role Quick Dock */}
      {isAuthenticated && user ? (
        <View style={styles.workspaceDock}>
          <View style={styles.dockTopRow}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>{user.role.toUpperCase()} WORKSPACE</Text>
            </View>
            <Text style={styles.dockUser}>Signed in as {user.name}</Text>
            {user.role === 'buyer' && typeof user.liquidCapital === 'number' ? (
              <Text style={styles.dockLiq}>
                · Verified Liquidity: {formatCurrency(user.liquidCapital)}
              </Text>
            ) : null}
          </View>

          <View style={styles.dockBtnRow}>
            {user.role === 'seller' && (
              <>
                <TouchableOpacity
                  onPress={() => router.push('/seller/offers' as never)}
                  style={styles.dockPrimaryBtn}
                >
                  <Text style={styles.dockBtnText}>PURCHASE OFFERS</Text>
                  <ArrowRight size={13} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/seller/create' as never)}
                  style={styles.dockSecondaryBtn}
                >
                  <PlusCircle size={13} color={COLORS.emeraldBright} />
                  <Text style={styles.dockBtnText}>LISTING STUDIO</Text>
                </TouchableOpacity>
              </>
            )}
            {user.role === 'franchisor' && (
              <TouchableOpacity
                onPress={() => router.push('/franchisor/dashboard' as never)}
                style={styles.dockPrimaryBtn}
              >
                <Text style={styles.dockBtnText}>OPEN TRANSFER QUEUE</Text>
                <ArrowRight size={13} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            {(user.role === 'consultant' || user.role === 'admin') && (
              <TouchableOpacity
                onPress={() => router.push('/consultant/dashboard' as never)}
                style={styles.dockPrimaryBtn}
              >
                <Text style={styles.dockBtnText}>OPEN ADVISOR PORTAL</Text>
                <ArrowRight size={13} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            {myOffers.length > 0 && (
              <TouchableOpacity
                onPress={() => setOffersExpanded((p) => !p)}
                style={styles.dockSecondaryBtn}
              >
                <FileCheck size={13} color={COLORS.emeraldBright} />
                <Text style={styles.dockOffersText}>MY SUBMITTED LOIS ({myOffers.length})</Text>
                <ChevronDown
                  size={14}
                  color={COLORS.emeraldBright}
                  style={offersExpanded ? { transform: [{ rotate: '180deg' }] } : undefined}
                />
              </TouchableOpacity>
            )}
          </View>

          {offersExpanded && myOffers.length > 0 ? (
            <View style={styles.offersDrawer}>
              {myOffers.map((off) => (
                <TouchableOpacity
                  key={off._id}
                  onPress={() => router.push(`/listings/${off.listing}` as never)}
                  style={styles.offerRow}
                >
                  <Text style={styles.offerTitle} numberOfLines={1}>
                    {off.listingTitle}
                  </Text>
                  <View style={styles.offerMetaRow}>
                    <Text style={styles.offerAmt}>{formatCurrency(off.offerAmount)}</Text>
                    <Text style={styles.offerStatus}>{off.status.replace('_', ' ')}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {/* 2. "What Is ResaleHub?" */}
      <View style={styles.bandWhite}>
        <Text style={styles.h2}>
          WHAT IS <Text style={styles.h2Seal}>RESALEHUB?</Text>
        </Text>
        <Text style={styles.sectionSub}>
          North America&apos;s institutional franchise resale infrastructure replacing fragmented brokers and public boards with strict 2-tier confidentiality.
        </Text>

        <View style={styles.stackGap12}>
          <Text style={styles.bodyText}>
            Selling or acquiring an operating franchise requires more than a generic classifieds listing. Exposing store locations too early disrupts staff, alarms vendors, and slows down corporate brand sign-off.
          </Text>
          <Text style={styles.bodyText}>
            ResaleHub replaces unencrypted PDF emails and unqualified tire-kickers with a gated 2-tier ecosystem: unauthenticated visitors inspect blind regional teasers, while vetted buyers unlock audited P&amp;Ls, commercial leases, and GeoJSON boundaries inside an encrypted Virtual Data Room after executing a binding Digital NDA.
          </Text>
          <Text style={styles.bodyText}>
            By uniting Buyers, Exiting Sellers, Corporate Franchisors, and Co-Op M&amp;A Advisors inside one structured approval pipeline, transfers move cleanly from screening to escrow settlement.
          </Text>

          <TouchableOpacity
            onPress={() => router.push('/resources#nda-terms' as never)}
            style={styles.emeraldCta}
          >
            <Text style={styles.ctaBtnText}>READ SECURITY &amp; NDA SPECIFICATION</Text>
            <ArrowRight size={15} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.towersCard}>
          <Image
            source={resolveMobileImageSource('/assets/images/hero-corporate-towers.jpg')}
            style={styles.cardBgImg}
            resizeMode="cover"
          />
          <View style={styles.towersScrim} />
          <View style={styles.towersBody}>
            {[
              {
                num: '01',
                title: 'BLIND TEASER SCREENING',
                desc: 'Listings strip brand marks, unit numbers, and exact street addresses from public views to protect staff and goodwill.',
              },
              {
                num: '02',
                title: 'DIGITAL NDA EXECUTION',
                desc: 'Verified corporate buyers declare liquid capital and sign FORM NDA-2026-FRANCHISE with cryptographic IP binding.',
              },
              {
                num: '03',
                title: 'VIRTUAL DATA ROOM & APPROVALS',
                desc: 'Unlock recast P&Ls, lease assignments, GeoJSON maps, and sequential corporate franchisor sign-offs in one workspace.',
              },
            ].map((item, idx) => (
              <View key={item.num} style={[styles.towersStep, idx > 0 && styles.towersStepBorder]}>
                <Text style={styles.stepNum}>{item.num}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>{item.title}</Text>
                  <Text style={styles.stepDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* 3. "Help For Every Side of a Franchise Resale" — 4 Stakeholder Cards */}
      <View style={styles.bandMist}>
        <Text style={styles.h2}>
          HELP FOR EVERY SIDE OF A <Text style={styles.h2Seal}>FRANCHISE RESALE</Text>
        </Text>
        <Text style={styles.sectionSub}>
          Whether you are acquiring an operating store, exiting confidentially, governing corporate brand transfers, or co-brokering mandates across U.S. markets, ResaleHub has a purpose-built portal.
        </Text>

        <View style={styles.stackGap14}>
          <StakeholderCard
            icon={<Building size={20} color={COLORS.seal} />}
            iconTone="seal"
            title="FRANCHISE SELLERS"
            summary="Exit at institutional multiples without alerting employees, landlords, vendors, or local competitors before closing."
            bullets={[
              'Instant SDE multiple valuation calculator',
              '5-step confidential Seller Listing Studio',
              '4 non-negotiable blind teaser privacy shields',
              'Structured LOI review & buyer liquidity verification',
            ]}
            linkLabel="Explore Seller Services"
            href="/sellers"
          />
          <StakeholderCard
            icon={<Users size={20} color={COLORS.emerald} />}
            iconTone="emerald"
            title="FRANCHISE BUYERS"
            summary="Bypass ground-up permitting delays and acquire cash-flowing units with tenured teams and established customer books."
            bullets={[
              'SBA 7(a) debt service & 1.25x+ DSCR simulator',
              '1-click Digital NDA & encrypted Virtual Data Rooms',
              'Recast 3-year P&Ls & lease assignment audits',
              'Interactive GeoJSON protected territory polygons',
            ]}
            linkLabel="Explore Buyer Services"
            href="/buyers"
          />
          <StakeholderCard
            icon={<ShieldCheck size={20} color={COLORS.sapphire} />}
            iconTone="sapphire"
            title="FRANCHISORS"
            summary="Protect system-wide brand standards and unit royalty continuity by approving qualified multi-unit operators early."
            bullets={[
              'Enforce brand liquidity, FICO, & net worth floors',
              'Audit buyer dossiers before discovery interviews',
              'Sequential 6-stage corporate sign-off workflow',
              'PIP remodel & escrow transfer fee enforcement',
            ]}
            linkLabel="Franchisor Resale Services"
            href="/franchisors"
          />
          <StakeholderCard
            icon={<Handshake size={20} color={COLORS.seal} />}
            iconTone="seal"
            title="FRANCHISE CONSULTANTS"
            summary="Co-broker qualified acquirers or refer confidential listings while locking legally protected 50/50 escrow commission splits."
            bullets={[
              'Guaranteed 50/50 escrow commission schedule',
              '12-month protected buyer non-circumvention',
              'Bank-ready VDR dossiers built for SBA lending',
              'Real-time Co-Op Portal for inbound leads & referrals',
            ]}
            linkLabel="Join Co-Op Network"
            href="/consultants"
          />
        </View>
      </View>

      {/* 4. "One Platform, Three Ways to Close Confidential Deals" */}
      <View style={styles.bandWhite}>
        <Text style={styles.h2}>
          ONE PLATFORM, THREE WAYS TO{' '}
          <Text style={styles.h2Seal}>CLOSE CONFIDENTIAL DEALS</Text>
        </Text>
        <Text style={styles.sectionSub}>
          Every resale opportunity connects seamlessly across blind discovery, encrypted financial underwriting, and corporate franchisor approval without exposing sensitive store data.
        </Text>

        <View style={styles.stackGap14}>
          {[
            {
              icon: <Lock size={20} color={COLORS.gold} />,
              title: 'THE BLIND RESALE MARKETPLACE',
              body: 'Existing operational stores publish anonymized regional teasers highlighting verified revenue tier, tenure, staffing count, and investment merits while redacting brand marks and street coordinates from public search.',
              cta: 'Browse Blind Listings',
              onPress: scrollToListings,
            },
            {
              icon: <Layers size={20} color={COLORS.emeraldBright} />,
              title: '2-TIER NDA VIRTUAL DATA ROOM',
              body: 'Once buyers verify capital liquidity and sign FORM NDA-2026-FRANCHISE, exact asking prices, 3-year P&Ls, Item 19 FDD comparables, commercial leases, and protected GeoJSON maps unlock inside an audited workspace.',
              cta: 'Inspect NDA v2.4 Spec',
              onPress: () => router.push('/resources#nda-terms' as never),
            },
            {
              icon: <MapPin size={20} color={COLORS.gold} />,
              title: 'CORPORATE & BROKER PIPELINE',
              body: 'Certified M&A brokers earn protected 50/50 escrow commission splits ($25k–$250k+ per deal) while franchisors review buyer credentials across a 6-stage transfer sequence built for compliance.',
              cta: 'View Commission Split Schedule',
              onPress: () => router.push('/consultants#splits' as never),
            },
          ].map((pillar) => (
            <View key={pillar.title} style={styles.pillarCard}>
              <View style={styles.pillarIconBox}>{pillar.icon}</View>
              <Text style={styles.pillarTitle}>{pillar.title}</Text>
              <Text style={styles.bodyText}>{pillar.body}</Text>
              <TouchableOpacity onPress={pillar.onPress} style={styles.linkRow}>
                <Text style={styles.linkText}>{pillar.cta}</Text>
                <ArrowRight size={14} color={COLORS.seal} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      {/* 5. "Personalized Tools for Buyers & Sellers" */}
      <View style={styles.bandMist}>
        <Text style={styles.h2}>
          PERSONALIZED TOOLS FOR <Text style={styles.h2Seal}>BUYERS &amp; SELLERS</Text>
        </Text>
        <Text style={styles.sectionSub}>
          Interactive calculators, blind listing authoring, legal transfer documentation, and structured diligence workflows tailored to your transaction side.
        </Text>

        <View style={styles.stackGap16}>
          <View style={styles.photoCard}>
            <Image
              source={resolveMobileImageSource('/assets/images/hero-sellers-analytics.jpg')}
              style={styles.photoHeader}
              resizeMode="cover"
            />
            <View style={styles.photoBody}>
              <Text style={styles.cardHeading}>SELLER SERVICES &amp; STUDIO</Text>
              {[
                { label: 'SDE Resale Valuation Estimator', href: '/sellers#calculator', desc: 'Instantly benchmark expected exit prices across QSR, fitness, and service multiples' },
                { label: '5-Step Seller Listing Studio', href: '/seller/create', desc: 'Author blind teasers, financial recasts, and protected GeoJSON boundaries' },
                { label: '4 Non-Negotiable Privacy Shields', href: '/sellers#privacy', desc: 'Protect employee retention, vendor terms, and landlord notifications' },
                { label: '60-Day Structured Exit Roadmap', href: '/sellers#timeline', desc: 'Track progression from teaser launch to franchisor escrow disbursement' },
                { label: 'Purchase Offers (LOI) Console', href: '/seller/offers', desc: 'Review NDA-cleared buyer down payments, SBA financing, and closing timelines' },
              ].map((item) => (
                <TouchableOpacity
                  key={item.label}
                  onPress={() => router.push(item.href as never)}
                  style={styles.toolLinkItem}
                >
                  <Text style={styles.toolLinkLabel}>{item.label}</Text>
                  <Text style={styles.toolLinkDesc}> — {item.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              onPress={() => router.push('/sellers')}
              style={styles.photoFooter}
            >
              <Text style={styles.linkText}>SEE ALL SELLER SERVICES</Text>
              <ArrowRight size={14} color={COLORS.seal} />
            </TouchableOpacity>
          </View>

          <View style={styles.photoCard}>
            <Image
              source={resolveMobileImageSource('/assets/images/hero-buyers-qsr.jpg')}
              style={styles.photoHeader}
              resizeMode="cover"
            />
            <View style={styles.photoBody}>
              <Text style={styles.cardHeading}>BUYER SERVICES &amp; DILIGENCE</Text>
              {[
                { label: 'Acquisition ROI & DSCR Calculator', onPress: () => router.push('/buyers#acquisition-calculator' as never), desc: 'Model buyer equity down, SBA 7(a) debt service, and Year-1 Cash-on-Cash returns' },
                { label: 'Franchisor Buyer Pre-Qualification', onPress: () => router.push('/buyers#qualification' as never), desc: 'Align proof of liquidity, audited net worth, and FICO standards up front' },
                { label: '4-Step Buyer Onboarding Guide', onPress: () => router.push('/buyers#buyer-guide' as never), desc: 'Progress cleanly from confidential screening to binding LOI submission' },
                { label: 'Gated Virtual Data Rooms', onPress: scrollToListings, desc: 'Execute 1-click Digital NDAs to unlock 3-year P&Ls, lease terms, and FDD packages' },
                { label: 'Downloadable Guides & Multiples Reports', onPress: () => router.push('/resources#resources-guides' as never), desc: 'Access Asset vs. Stock Sale legal checklists and SBA underwriting briefs' },
              ].map((item) => (
                <TouchableOpacity
                  key={item.label}
                  onPress={item.onPress}
                  style={styles.toolLinkItem}
                >
                  <Text style={styles.toolLinkLabel}>{item.label}</Text>
                  <Text style={styles.toolLinkDesc}> — {item.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              onPress={() => router.push('/buyers')}
              style={styles.photoFooter}
            >
              <Text style={styles.linkText}>SEE ALL BUYER SERVICES</Text>
              <ArrowRight size={14} color={COLORS.seal} />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.disclaimerNote}>
          ResaleHub facilitates confidential blind teaser discovery, NDA-gated document rooms, and franchisor transfer workflow coordination. Franchisees and prospective buyers should conduct independent CPA, legal, and lender due diligence prior to closing.
        </Text>
      </View>

      {/* 6. "Franchise Resale Services for Franchisors" */}
      <View style={styles.bandWhite}>
        <Text style={styles.h2}>
          FRANCHISE RESALE SERVICES FOR <Text style={styles.h2Seal}>FRANCHISORS</Text>
        </Text>
        <Text style={styles.sectionSub}>
          Keep royalties performing, enforce operator qualification standards, and centralize multi-stage corporate approvals in one system.
        </Text>

        <View style={styles.stackGap14}>
          <View style={styles.quoteCard}>
            <Text style={styles.quoteEyebrow}>AUTOMATED BUYER QUALIFICATION</Text>
            <Text style={styles.quoteTitle}>
              &ldquo;We don&apos;t have time to screen unqualified prospects.&rdquo;
            </Text>
            <Text style={styles.bodyText}>
              Every prospective candidate must clear your brand&apos;s liquid capital, audited net worth, credit score, and background standards before ever reaching your franchise development team for discovery interviews.
            </Text>
          </View>

          <View style={styles.quoteCard}>
            <Text style={[styles.quoteEyebrow, { color: COLORS.emerald }]}>
              STRUCTURED 6-STAGE TRANSFER PORTAL
            </Text>
            <Text style={styles.quoteTitle}>
              &ldquo;We manage corporate transfer approvals internally.&rdquo;
            </Text>
            <Text style={styles.bodyText}>
              Track FDD receipt acknowledgement, score corporate discovery interviews, enforce mandatory remodel &amp; PIP escrow reserves, and collect $10,000–$20,000 transfer fees in one compliance audit trail.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/franchisors')}
            style={styles.emeraldCta}
          >
            <Text style={styles.ctaBtnText}>EXPLORE FRANCHISOR TRANSFER PORTAL</Text>
            <ArrowRight size={15} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.franchisorPhotoBox}>
            <Image
              source={resolveMobileImageSource('/assets/images/hero-franchisors-enterprise.jpg')}
              style={styles.cardBgImg}
              resizeMode="cover"
            />
            <View style={styles.franchisorScrim} />
            <View style={styles.franchisorPhotoOverlay}>
              <Text style={styles.goldTag}>CORPORATE BRAND PROTECTION</Text>
              <Text style={styles.photoOverlayCopy}>
                Royalty continuity preservation and zero dark-store risk across single and multi-unit transfers.
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* 7. Live Search Filters & Current Blind Listings Grid */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'listings-grid')}
        style={styles.bandMist}
      >
        <SearchFiltersMobile
          filters={filters}
          isAuthenticated={isAuthenticated}
          totalCount={filteredListings.length}
          onChange={setFilters}
          onReset={() =>
            setFilters({
              search: '',
              category: 'All Categories',
              brand: 'All Brands',
              state: 'All States',
              priceRange: 'All Prices',
            })
          }
        />

        <View style={styles.listingsHead}>
          <View>
            <Text style={styles.listingsH2}>
              CURRENT BLIND <Text style={styles.h2Emerald}>RESALE LISTINGS</Text>
            </Text>
            <Text style={styles.listingsSub}>
              Blind teasers maintain brand and staff confidentiality until a digital NDA is completed.
            </Text>
          </View>
          {!isAuthenticated ? (
            <TouchableOpacity
              onPress={() => router.push('/login')}
              style={styles.unlockBannerBtn}
            >
              <Lock size={14} color={COLORS.gold} />
              <Text style={styles.unlockBannerText}>LOGIN TO UNLOCK FINANCIALS</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={COLORS.emerald} />
            <Text style={styles.stateLabel}>Loading verified blind listings...</Text>
          </View>
        ) : fetchError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Database Connection Unavailable</Text>
            <Text style={styles.errorMsg}>{fetchError}</Text>
            <TouchableOpacity onPress={() => loadListings(false)} style={styles.emeraldCta}>
              <Text style={styles.ctaBtnText}>RETRY CONNECTION</Text>
            </TouchableOpacity>
          </View>
        ) : filteredListings.length === 0 ? (
          <View style={styles.emptyCard}>
            <Building size={28} color={COLORS.inkMuted} />
            <Text style={styles.emptyTitle}>No matching franchise resales found</Text>
            <Text style={styles.emptySub}>Try adjusting your category or state filters.</Text>
            <TouchableOpacity
              onPress={() =>
                setFilters({
                  search: '',
                  category: 'All Categories',
                  brand: 'All Brands',
                  state: 'All States',
                  priceRange: 'All Prices',
                })
              }
              style={styles.emeraldCta}
            >
              <Text style={styles.ctaBtnText}>RESET ALL FILTERS</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredListings.map((l) => <ListingTeaserCardMobile key={l._id} listing={l} />)
        )}
      </View>

      {/* 8. "Franchise Resale Questions, Answered" FAQ Accordion */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'homepage-faq')}
        style={styles.bandWhite}
      >
        <Text style={styles.h2}>
          FRANCHISE RESALE <Text style={styles.h2Seal}>QUESTIONS, ANSWERED</Text>
        </Text>
        <View style={{ marginTop: 14 }}>
          <FaqAccordion items={HOMEPAGE_FAQS} />
        </View>
      </View>
    </SitePage>
  );
}

function StakeholderCard({
  icon,
  iconTone,
  title,
  summary,
  bullets,
  linkLabel,
  href,
}: {
  icon: React.ReactNode;
  iconTone: 'seal' | 'emerald' | 'sapphire';
  title: string;
  summary: string;
  bullets: string[];
  linkLabel: string;
  href: string;
}) {
  const boxStyle =
    iconTone === 'emerald'
      ? { backgroundColor: COLORS.emeraldSoft, borderColor: 'rgba(4,120,87,0.3)' }
      : iconTone === 'sapphire'
      ? { backgroundColor: COLORS.sapphireSoft, borderColor: 'rgba(29,78,216,0.25)' }
      : { backgroundColor: COLORS.sealSoft, borderColor: COLORS.goldDim };

  const bulletColor = iconTone === 'sapphire' ? COLORS.sapphire : COLORS.emerald;

  return (
    <View style={styles.stakeCard}>
      <View style={styles.stakeHead}>
        <View style={[styles.stakeIcon, boxStyle]}>{icon}</View>
        <Text style={styles.stakeTitle}>{title}</Text>
      </View>
      <Text style={styles.bodyText}>{summary}</Text>
      <View style={styles.bulletList}>
        {bullets.map((b) => (
          <View key={b} style={styles.bulletRow}>
            <CheckCircle2 size={15} color={bulletColor} />
            <Text style={styles.bulletText}>{b}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity onPress={() => router.push(href as never)} style={styles.linkRow}>
        <Text style={styles.linkText}>{linkLabel.toUpperCase()}</Text>
        <ArrowRight size={14} color={COLORS.seal} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  workspaceDock: {
    backgroundColor: COLORS.vault,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.goldDim,
    gap: 10,
  },
  dockTopRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 3,
    backgroundColor: 'rgba(251, 191, 36, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  roleBadgeText: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  dockUser: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  dockLiq: { color: COLORS.emeraldBright, fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  dockBtnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dockPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.emerald,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
  },
  dockSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.vaultSurface,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
  },
  dockBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  dockOffersText: { color: COLORS.emeraldBright, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  offersDrawer: { borderTopWidth: 1, borderTopColor: COLORS.vaultRule, paddingTop: 8, gap: 6 },
  offerRow: { paddingVertical: 6 },
  offerTitle: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  offerMetaRow: { flexDirection: 'row', gap: 10, marginTop: 2 },
  offerAmt: { color: COLORS.emeraldBright, fontSize: 12, fontWeight: '800' },
  offerStatus: { color: COLORS.vaultMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  bandWhite: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 28,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.rule,
  },
  bandMist: {
    backgroundColor: COLORS.mist,
    paddingHorizontal: 16,
    paddingVertical: 28,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.rule,
  },
  h2: { fontSize: 22, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase', letterSpacing: -0.3 },
  h2Seal: { color: COLORS.seal },
  h2Emerald: { color: COLORS.emerald },
  sectionSub: { fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 20, marginTop: 8, marginBottom: 18 },
  stackGap12: { gap: 12 },
  stackGap14: { gap: 14 },
  stackGap16: { gap: 16 },
  bodyText: { fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 20 },
  emeraldCta: {
    marginTop: 4,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    paddingHorizontal: 18,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaBtnText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.8 },
  towersCard: {
    marginTop: 22,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: COLORS.vault,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
    position: 'relative',
  },
  cardBgImg: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  towersScrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(7, 17, 42, 0.85)' },
  towersBody: { position: 'relative', zIndex: 2, padding: 18 },
  towersStep: { flexDirection: 'row', gap: 12, paddingVertical: 12 },
  towersStepBorder: { borderTopWidth: 1, borderTopColor: COLORS.vaultRule },
  stepNum: { fontSize: 16, fontWeight: '800', color: COLORS.gold, fontVariant: ['tabular-nums'] },
  stepTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  stepDesc: { color: COLORS.vaultMuted, fontSize: 12.5, lineHeight: 18, marginTop: 3 },
  stakeCard: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 16,
  },
  stakeHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  stakeIcon: { width: 38, height: 38, borderRadius: 4, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stakeTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink, flex: 1 },
  bulletList: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.ruleMuted, gap: 7 },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bulletText: { fontSize: 13, color: COLORS.inkSoft, flex: 1 },
  linkRow: { marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { fontSize: 11.5, fontWeight: '800', color: COLORS.seal, letterSpacing: 0.7 },
  pillarCard: {
    backgroundColor: COLORS.mist,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 16,
    gap: 10,
  },
  pillarIconBox: {
    width: 38,
    height: 38,
    borderRadius: 4,
    backgroundColor: COLORS.vault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  photoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  photoHeader: { width: '100%', height: 155, backgroundColor: COLORS.vaultSurface },
  photoBody: { padding: 16, gap: 10 },
  cardHeading: { fontSize: 17, fontWeight: '800', color: COLORS.ink, marginBottom: 4 },
  toolLinkItem: { flexDirection: 'row', flexWrap: 'wrap' },
  toolLinkLabel: { fontSize: 13, fontWeight: '800', color: COLORS.seal },
  toolLinkDesc: { fontSize: 13, color: COLORS.inkSoft, lineHeight: 19 },
  photoFooter: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    backgroundColor: COLORS.mist,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  disclaimerNote: {
    marginTop: 18,
    fontSize: 11.5,
    color: COLORS.inkMuted,
    textAlign: 'center',
    lineHeight: 17,
  },
  quoteCard: {
    backgroundColor: COLORS.mist,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 16,
    gap: 8,
  },
  quoteEyebrow: { fontSize: 11, fontWeight: '800', color: COLORS.seal, letterSpacing: 0.6 },
  quoteTitle: { fontSize: 16.5, fontWeight: '800', color: COLORS.ink },
  franchisorPhotoBox: {
    height: 220,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.rule,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  franchisorScrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(8, 20, 44, 0.52)' },
  franchisorPhotoOverlay: { position: 'relative', zIndex: 2, padding: 16, gap: 4 },
  goldTag: { color: COLORS.gold, fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  photoOverlayCopy: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '600', lineHeight: 19 },
  listingsHead: { marginTop: 22, marginBottom: 14, gap: 10 },
  listingsH2: { fontSize: 22, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase' },
  listingsSub: { fontSize: 13, color: COLORS.inkSoft, marginTop: 3 },
  unlockBannerBtn: {
    backgroundColor: COLORS.vault,
    borderRadius: 4,
    paddingVertical: 11,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  unlockBannerText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
  centerState: { paddingVertical: 36, alignItems: 'center', gap: 10 },
  stateLabel: { fontSize: 13, color: COLORS.inkMuted },
  errorCard: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  errorTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  errorMsg: { fontSize: 12.5, color: COLORS.inkSoft, textAlign: 'center' },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 22,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.ink },
  emptySub: { fontSize: 12.5, color: COLORS.inkMuted, textAlign: 'center' },
});
