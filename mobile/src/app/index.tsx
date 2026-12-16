import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import {
  ArrowRight,
  Building,
  Check,
  Users,
  Lock,
  FileCheck,
  ChevronDown,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, formatCurrency } from '@/lib/api';
import { resolveMobileImageSource } from '@/lib/assetsMap';
import { Listing } from '@/types';
import { COLORS, RADII } from '@/theme/theme';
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
    a: 'Every public listing is scrubbed of franchise brand trademarks, store unit numbers, and exact street coordinates. Unauthenticated guests view only general metro regions, industry categories, and operational highlights until they create a verified account, declare liquidity thresholds, and execute a binding 1-click Digital Non-Disclosure Agreement.',
  },
  {
    q: 'Why acquire an operational franchise resale instead of opening a new ground-up unit?',
    a: 'Resales deliver day-one cash flow, trained staff, an existing customer base and verifiable historical financials, removing build-out, permitting and ramp-up risk while making SBA financing easier to secure.',
  },
  {
    q: 'What documents unlock inside the Virtual Data Room after signing the NDA?',
    a: 'Asking price, 3-year recast P&Ls, tax returns, commercial lease terms, Item 19 FDD comparables, staffing rosters, equipment schedules and protected GeoJSON territory maps.',
  },
  {
    q: 'How does ResaleHub coordinate corporate franchisor transfer approval?',
    a: 'Franchisors receive vetted buyer dossiers through a 6-stage transfer portal covering liquidity floors, discovery day, training, FIP remodel commitments and transfer fee settlement at escrow.',
  },
  {
    q: 'How is an existing franchise valued in the Seller Listing Studio?',
    a: 'Valuations benchmark seller discretionary earnings against sector-specific multiples, adjusted for lease tenure, territory protection, remaining franchise term and required remodel obligations.',
  },
  {
    q: 'How quickly can qualified buyers progress from NDA execution to a definitive LOI and closing?',
    a: 'On average, buyers reach a definitive LOI and escrow in 64 days, with SBA-financed closings typically completing 45 to 90 days after LOI execution in 2026.',
  },
];

const PLATFORM_STEPS = [
  {
    num: '01',
    eyebrow: 'Blind teaser screening',
    title: 'The Blind Resale Marketplace',
    desc: 'Existing operational stores publish anonymized regional teasers highlighting verified revenue tier, tenure, staffing count and investment metrics, while redacting brand marks and street coordinates from public search.',
    linkText: 'Browse blind listings',
    target: 'listings-grid' as const,
  },
  {
    num: '02',
    eyebrow: 'Digital NDA execution',
    title: '2-Tier NDA Virtual Data Room',
    desc: 'Once buyers verify capital liquidity and sign FDD-aligned NDAs, sellers release asking prices, 3-year P&Ls, Item 19 FDD comparables, commercial leases and protected GeoJSON maps inside a locked workspace.',
    linkText: 'Inspect NDA VDR specs',
    href: '/buyers',
  },
  {
    num: '03',
    eyebrow: 'Data room and approvals',
    title: 'Corporate and Broker Pipeline',
    desc: 'Certified M&A brokers earn protected 50/50 escrow commission splits on per-deal white-labeled buyer credentials, while corporate franchisors track a 6-stage transfer sequence built for compliance.',
    linkText: 'View commission split schedule',
    href: '/consultants',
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
          item.category.toLowerCase().includes(q) ||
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
      {/* 1. Hero + VDR Card + 4-KPI Grid */}
      <WebHeroBanner onBrowseListings={scrollToListings} />

      {/* Authenticated Session Workspace Bar */}
      {isAuthenticated && user ? (
        <View style={styles.workspaceBar}>
          <View style={styles.workspaceTop}>
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText}>{user.role} Workspace</Text>
            </View>
            <Text style={styles.workspaceUser}>Signed in as {user.name}</Text>
            {user.role === 'buyer' && typeof user.liquidCapital === 'number' ? (
              <Text style={styles.workspaceLiq}>
                · Verified Liquidity: {formatCurrency(user.liquidCapital)}
              </Text>
            ) : null}
          </View>

          <View style={styles.workspaceActions}>
            {user.role === 'admin' && (
              <TouchableOpacity
                onPress={() => router.push('/admin' as never)}
                style={styles.amberPillBtn}
              >
                <ShieldCheck size={14} color={COLORS.vault} />
                <Text style={styles.amberPillBtnText}>Open Admin Panel</Text>
                <ArrowRight size={14} color={COLORS.vault} />
              </TouchableOpacity>
            )}

            {user.role === 'seller' && (
              <>
                <TouchableOpacity
                  onPress={() => router.push('/seller/offers' as never)}
                  style={styles.amberPillBtn}
                >
                  <Text style={styles.amberPillBtnText}>Purchase Offers</Text>
                  <ArrowRight size={14} color={COLORS.vault} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/seller/create' as never)}
                  style={styles.glassPillBtn}
                >
                  <PlusCircle size={14} color={COLORS.goldInk} />
                  <Text style={styles.glassPillBtnText}>Listing Studio</Text>
                </TouchableOpacity>
              </>
            )}

            {user.role === 'franchisor' && (
              <TouchableOpacity
                onPress={() => router.push('/franchisor/dashboard' as never)}
                style={styles.amberPillBtn}
              >
                <Text style={styles.amberPillBtnText}>Open Transfer Queue</Text>
                <ArrowRight size={14} color={COLORS.vault} />
              </TouchableOpacity>
            )}

            {user.role === 'consultant' && (
              <TouchableOpacity
                onPress={() => router.push('/consultant/dashboard' as never)}
                style={styles.amberPillBtn}
              >
                <Text style={styles.amberPillBtnText}>Open Advisor Portal</Text>
                <ArrowRight size={14} color={COLORS.vault} />
              </TouchableOpacity>
            )}

            {myOffers.length > 0 ? (
              <TouchableOpacity
                onPress={() => setOffersExpanded((p) => !p)}
                style={styles.emeraldOutlinePill}
              >
                <FileCheck size={14} color="#6EE7B7" />
                <Text style={styles.emeraldOutlineText}>
                  My Submitted LOIs ({myOffers.length})
                </Text>
                <ChevronDown
                  size={14}
                  color="#6EE7B7"
                  style={offersExpanded ? { transform: [{ rotate: '180deg' }] } : undefined}
                />
              </TouchableOpacity>
            ) : null}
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

      {/* 2. What is ResaleHub */}
      <View style={styles.bandStone}>
        <Text style={styles.eyebrow}>What is ResaleHub</Text>
        <Text style={styles.h2}>
          One platform, three ways to{' '}
          <Text style={styles.h2Amber}>close confidential deals</Text>
        </Text>
        <Text style={styles.leadDark}>
          North America&apos;s institutional franchise resale infrastructure, replacing fragmented
          brokers and public boards with strict 2-tier confidentiality. Selling an operating
          franchise requires more than a generic classifieds listing: exposing store locations too
          early disrupts staff, alarms vendors, and slows down corporate brand sign-off.
        </Text>

        <View style={styles.towersCard}>
          <Image
            source={resolveMobileImageSource('/assets/images/hero-corporate-towers.jpg')}
            style={styles.towersImage}
            resizeMode="cover"
          />
          <View style={styles.towersOverlay}>
            <Text style={styles.towersEyebrow}>Corporate brand protection</Text>
            <Text style={styles.towersText}>
              Royalty continuity preservation and zero dark-store risk across single and
              multi-unit transfers.
            </Text>
          </View>
        </View>

        <View style={styles.stack14}>
          {PLATFORM_STEPS.map((step) => (
            <View key={step.num} style={styles.stepCard}>
              <View style={styles.stepHeader}>
                <Text style={styles.stepNum}>{step.num}</Text>
                <View style={styles.stepRule} />
                <Text style={styles.stepTag}>{step.eyebrow}</Text>
              </View>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDesc}>{step.desc}</Text>
              <TouchableOpacity
                onPress={() =>
                  step.target ? scrollToListings() : router.push(step.href as never)
                }
                style={styles.stepLinkRow}
              >
                <Text style={styles.stepLinkText}>{step.linkText}</Text>
                <ArrowRight size={15} color={COLORS.seal} />
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.darkCallout}>
            <Text style={styles.darkCalloutText}>
              By uniting buyers, existing sellers, corporate franchisors and co-op M&amp;A advisors
              inside one structured approval pipeline, franchise resales move cleanly from screening
              to escrow settlement.
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/resources' as never)}
              style={styles.amberPillBtn}
            >
              <Text style={styles.amberPillBtnText}>Read Security and NDA Specification</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 3. Help for every side of a franchise resale */}
      <View style={styles.bandWhite}>
        <Text style={styles.eyebrow}>Built for every side of the table</Text>
        <Text style={styles.h2}>
          Help for every side of a{' '}
          <Text style={styles.h2Amber}>franchise resale</Text>
        </Text>
        <Text style={styles.leadDark}>
          Whether you are acquiring an operating store, exiting confidentially, governing corporate
          brand transfers, or co-brokering mandates across U.S. markets, ResaleHub is a purpose-built
          portal.
        </Text>

        <View style={styles.stack16}>
          {/* Franchise Sellers — Dark Slate Card */}
          <View style={styles.darkStakeholderCard}>
            <View style={styles.iconRow}>
              <View style={styles.amberIconBadgeDark}>
                <Building size={20} color={COLORS.goldInk} />
              </View>
              <Text style={styles.darkCardTitle}>Franchise Sellers</Text>
            </View>
            <Text style={styles.darkCardDesc}>
              Exit at institutional multiples without alerting employees, landlords, vendors, or
              local competitors before closing.
            </Text>

            <View style={styles.bulletList}>
              {[
                'Instant SDE multiple valuation calculator',
                '5-step confidential Seller Listing Studio',
                '4 non-negotiable blind teaser privacy shields',
                'Structured LOI review and buyer liquidity verification',
              ].map((b) => (
                <View key={b} style={styles.bulletItem}>
                  <Check size={15} color={COLORS.goldBright} />
                  <Text style={styles.darkBulletText}>{b}</Text>
                </View>
              ))}
            </View>

            <View style={styles.sellerKpiBox}>
              <View style={styles.sellerKpiCell}>
                <Text style={styles.sellerKpiLabel}>Disclosure</Text>
                <Text style={styles.sellerKpiWhite}>NDA Gated</Text>
              </View>
              <View style={styles.sellerKpiCell}>
                <Text style={styles.sellerKpiLabel}>Timeline</Text>
                <Text style={styles.sellerKpiGold}>90-Day Exit</Text>
              </View>
              <View style={styles.sellerKpiCell}>
                <Text style={styles.sellerKpiLabel}>Valuation</Text>
                <Text style={styles.sellerKpiWhite}>SDE Lens</Text>
              </View>
            </View>

            <View style={styles.stakeholderBtnRow}>
              <TouchableOpacity
                onPress={() => router.push('/sellers' as never)}
                style={styles.textArrowRow}
              >
                <Text style={styles.amberLinkText}>Explore seller services</Text>
                <ArrowRight size={15} color={COLORS.goldInk} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push('/seller/create' as never)}
                style={styles.glassPillBtn}
              >
                <Text style={styles.glassPillBtnText}>Launch Listing Studio</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Franchise Buyers — Light Card */}
          <View style={styles.lightStakeholderCard}>
            <Image
              source={resolveMobileImageSource('/assets/images/hero-buyers-qsr.jpg')}
              style={styles.buyerThumb}
              resizeMode="cover"
            />
            <View style={styles.lightCardBody}>
              <Text style={styles.lightCardTitle}>Franchise Buyers</Text>
              <Text style={styles.lightCardDesc}>
                Bypass ground-up permitting delays and acquire cash-flowing units with seasoned teams
                and established customer books.
              </Text>
              <View style={styles.bulletList}>
                {[
                  'SBA 7(a) debt service and 1.25x+ DSCR simulator',
                  '1-click digital NDA and encrypted Virtual Data Rooms',
                  'Recast 3-year P&Ls and lease assignment audits',
                ].map((b) => (
                  <View key={b} style={styles.bulletItem}>
                    <View style={styles.amberDot} />
                    <Text style={styles.lightBulletText}>{b}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity
                onPress={() => router.push('/buyers' as never)}
                style={styles.stepLinkRow}
              >
                <Text style={styles.stepLinkText}>Explore buyer services</Text>
                <ArrowRight size={15} color={COLORS.seal} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Franchisors — Image Dark Overlay Card */}
          <View style={styles.franchisorCard}>
            <Image
              source={resolveMobileImageSource('/assets/images/hero-franchisors-enterprise.jpg')}
              style={styles.cardBgImg}
              resizeMode="cover"
            />
            <View style={styles.franchisorScrim} />
            <View style={styles.franchisorBody}>
              <Text style={styles.towersEyebrow}>Structured 6-stage transfer portal</Text>
              <Text style={styles.darkCardTitle}>Franchisors</Text>
              <Text style={styles.darkCardDesc}>
                Protect system-wide brand standards and unit royalty continuity by approving
                qualified multi-unit operators early.
              </Text>
              <View style={styles.bulletList}>
                <Text style={styles.darkBulletText}>Enforce brand liquidity, FICO and net worth floors</Text>
                <Text style={styles.darkBulletText}>Audit buyer dossiers before discovery interviews</Text>
                <Text style={styles.darkBulletText}>FIP remodel and escrow transfer fee enforcement</Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/franchisors' as never)}
                style={styles.textArrowRow}
              >
                <Text style={styles.amberLinkText}>Explore franchise transfer portal</Text>
                <ArrowRight size={15} color={COLORS.goldInk} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Franchise Consultants — Warm Amber Tinted Card */}
          <View style={styles.consultantCard}>
            <View style={styles.iconRow}>
              <View style={styles.amberSolidIcon}>
                <Users size={20} color={COLORS.vault} />
              </View>
              <Text style={styles.lightCardTitle}>Franchise Consultants</Text>
            </View>
            <Text style={styles.consultantDesc}>
              Co-broker qualified acquirers or refer confidential listings while locking legally
              protected 50/50 escrow commission splits.
            </Text>

            <View style={styles.consultantStats}>
              <View style={styles.consultantStatCell}>
                <Text style={styles.consultantMetric}>50/50</Text>
                <Text style={styles.consultantLabel}>Guaranteed escrow commission schedule</Text>
              </View>
              <View style={styles.consultantStatCell}>
                <Text style={styles.consultantMetric}>12 mo</Text>
                <Text style={styles.consultantLabel}>Referral protection against circumvention</Text>
              </View>
              <View style={styles.consultantStatCell}>
                <Text style={styles.consultantMetric}>Live</Text>
                <Text style={styles.consultantLabel}>Co-Op portal for inbound leads and referrals</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/consultants' as never)}
              style={styles.darkPillBtn}
            >
              <Text style={styles.darkPillBtnText}>Join Co-Op Network</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 4. Live Opportunities / Blind Listings */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'listings-grid')}
        style={styles.bandStone}
      >
        <Text style={styles.eyebrow}>Live opportunities</Text>
        <Text style={styles.h2}>
          Current blind{' '}
          <Text style={styles.h2Amber}>resale listings</Text>
        </Text>
        <Text style={styles.leadDark}>
          Blind teasers maintain brand and staff confidentiality until a digital NDA is completed.
        </Text>

        {!isAuthenticated ? (
          <TouchableOpacity
            onPress={() => router.push('/login' as never)}
            style={styles.darkPillBtn}
          >
            <Lock size={14} color="#FFFFFF" />
            <Text style={styles.darkPillBtnText}>Login to Unlock Financials</Text>
          </TouchableOpacity>
        ) : null}

        <View style={{ marginTop: 18 }}>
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
        </View>

        <Text style={styles.countLine}>
          <Text style={styles.countStrong}>{filteredListings.length}</Text> verified blind listings
        </Text>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={COLORS.gold} />
            <Text style={styles.loadingText}>Loading verified blind listings...</Text>
          </View>
        ) : fetchError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Unable to load listings</Text>
            <Text style={styles.errorText}>{fetchError}</Text>
            <TouchableOpacity onPress={() => loadListings(false)} style={styles.amberPillBtn}>
              <Text style={styles.amberPillBtnText}>Retry Connection</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.listingsStack}>
            {filteredListings.map((item) => (
              <ListingTeaserCardMobile
                key={item._id}
                listing={item}
                isAuthenticated={isAuthenticated}
              />
            ))}

            {filteredListings.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>
                  No blind listings match these filters yet. Adjust your search or register a buyer
                  mandate.
                </Text>
              </View>
            ) : null}

            {/* Off-Market Mandate Card */}
            <View style={styles.darkCallout}>
              <View style={styles.mandateTop}>
                <Text style={styles.towersEyebrow}>Off-market sourcing</Text>
                <View style={styles.mandateTag}>
                  <Text style={styles.mandateTagText}>Mandate Desk</Text>
                </View>
              </View>
              <Text style={styles.mandateTitle}>
                Looking for a specific market or unit brand?
              </Text>
              <Text style={styles.darkCalloutText}>
                Many franchise transfers close quietly among vetted buyers before ever hitting
                public blind feeds. Register your acquisition criteria or confidentially onboard a
                unit for qualified review.
              </Text>
              <View style={styles.stack10}>
                <TouchableOpacity
                  onPress={() => router.push((isAuthenticated ? '/buyers' : '/signup') as never)}
                  style={styles.amberPillBtn}
                >
                  <Text style={styles.amberPillBtnText}>
                    {isAuthenticated ? 'Review Buyer Readiness' : 'Register Buyer Mandate'}
                  </Text>
                  <ArrowRight size={15} color={COLORS.vault} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/sellers' as never)}
                  style={styles.glassPillBtn}
                >
                  <Text style={styles.glassPillBtnText}>List Your Franchise</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* 5. FAQ Section */}
      <View
        onLayout={registerAnchorOffset(anchorOffsets, 'resources-faq')}
        style={styles.bandWhite}
      >
        <Text style={styles.eyebrow}>Resources</Text>
        <Text style={styles.h2}>
          Franchise resale{' '}
          <Text style={styles.h2Amber}>questions, answered</Text>
        </Text>
        <Text style={styles.leadDark}>
          Confidentiality, valuation, SBA financing and franchisor approvals explained by our M&amp;A
          desk.
        </Text>
        <TouchableOpacity
          onPress={() => scrollRef.current?.scrollToEnd({ animated: true })}
          style={styles.outlinePillBtn}
        >
          <Text style={styles.outlinePillText}>Talk to an advisor</Text>
        </TouchableOpacity>

        <View style={{ marginTop: 22 }}>
          <FaqAccordion items={HOMEPAGE_FAQS} />
        </View>
      </View>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  workspaceBar: {
    backgroundColor: COLORS.vaultSurface,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  workspaceTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  rolePill: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  rolePillText: {
    color: COLORS.goldInk,
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  workspaceUser: {
    color: '#E2E8F0',
    fontSize: 12.5,
    fontWeight: '600',
  },
  workspaceLiq: {
    color: '#6EE7B7',
    fontSize: 12,
    fontWeight: '700',
  },
  workspaceActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  amberPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.gold,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  amberPillBtnText: {
    color: COLORS.vault,
    fontSize: 13,
    fontWeight: '700',
  },
  glassPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  glassPillBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  darkPillBtn: {
    marginTop: 14,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.vault,
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  darkPillBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  outlinePillBtn: {
    marginTop: 14,
    alignSelf: 'flex-start',
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.rule,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  outlinePillText: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  emeraldOutlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  emeraldOutlineText: {
    color: '#6EE7B7',
    fontSize: 12.5,
    fontWeight: '700',
  },
  offersDrawer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 10,
    gap: 8,
  },
  offerRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  offerTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  offerMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 3,
  },
  offerAmt: {
    color: '#6EE7B7',
    fontSize: 12.5,
    fontWeight: '700',
  },
  offerStatus: {
    color: COLORS.goldInk,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  bandStone: {
    backgroundColor: COLORS.mist,
    paddingHorizontal: 18,
    paddingVertical: 32,
  },
  bandWhite: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.rule,
    paddingHorizontal: 18,
    paddingVertical: 32,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: COLORS.seal,
  },
  h2: {
    marginTop: 10,
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.ink,
    lineHeight: 33,
    letterSpacing: -0.6,
  },
  h2Amber: {
    color: '#D97706',
  },
  leadDark: {
    marginTop: 12,
    fontSize: 14.5,
    color: COLORS.inkSoft,
    lineHeight: 22,
  },
  towersCard: {
    marginTop: 22,
    borderRadius: RADII.card,
    overflow: 'hidden',
    height: 230,
    position: 'relative',
    marginBottom: 18,
  },
  towersImage: {
    width: '100%',
    height: '100%',
  },
  towersOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
    padding: 14,
  },
  towersEyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: COLORS.goldInk,
  },
  towersText: {
    marginTop: 4,
    fontSize: 12.5,
    color: '#E2E8F0',
    lineHeight: 18,
  },
  stack14: {
    gap: 14,
  },
  stack16: {
    marginTop: 22,
    gap: 16,
  },
  stack10: {
    gap: 10,
    marginTop: 14,
  },
  stepCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 22,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepNum: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D97706',
  },
  stepRule: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.rule,
  },
  stepTag: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#94A3B8',
  },
  stepTitle: {
    marginTop: 14,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink,
  },
  stepDesc: {
    marginTop: 8,
    fontSize: 14,
    color: COLORS.inkSoft,
    lineHeight: 21,
  },
  stepLinkRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepLinkText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.seal,
  },
  darkCallout: {
    backgroundColor: COLORS.vault,
    borderRadius: RADII.card,
    padding: 22,
    gap: 14,
  },
  darkCalloutText: {
    fontSize: 14,
    color: '#CBD5E1',
    lineHeight: 22,
  },
  darkStakeholderCard: {
    backgroundColor: COLORS.vault,
    borderRadius: RADII.card,
    padding: 22,
    gap: 14,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  amberIconBadgeDark: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkCardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  darkCardDesc: {
    fontSize: 14,
    color: '#CBD5E1',
    lineHeight: 21,
  },
  bulletList: {
    gap: 9,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  darkBulletText: {
    flex: 1,
    fontSize: 13.5,
    color: '#E2E8F0',
    lineHeight: 19,
  },
  sellerKpiBox: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    padding: 14,
    gap: 8,
  },
  sellerKpiCell: {
    flex: 1,
  },
  sellerKpiLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#94A3B8',
  },
  sellerKpiWhite: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sellerKpiGold: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.goldInk,
  },
  stakeholderBtnRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    gap: 12,
  },
  textArrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  amberLinkText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.goldInk,
  },
  lightStakeholderCard: {
    backgroundColor: COLORS.mist,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  buyerThumb: {
    width: '100%',
    height: 170,
  },
  lightCardBody: {
    padding: 22,
    gap: 10,
  },
  lightCardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.ink,
  },
  lightCardDesc: {
    fontSize: 14,
    color: COLORS.inkSoft,
    lineHeight: 21,
  },
  amberDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: COLORS.gold,
    marginTop: 7,
  },
  lightBulletText: {
    flex: 1,
    fontSize: 13.5,
    color: '#334155',
    lineHeight: 20,
  },
  franchisorCard: {
    position: 'relative',
    borderRadius: RADII.card,
    overflow: 'hidden',
    minHeight: 330,
    justifyContent: 'flex-end',
  },
  cardBgImg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  franchisorScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
  },
  franchisorBody: {
    position: 'relative',
    zIndex: 2,
    padding: 22,
    gap: 10,
  },
  consultantCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 22,
    gap: 14,
  },
  amberSolidIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  consultantDesc: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 21,
  },
  consultantStats: {
    gap: 12,
  },
  consultantStatCell: {
    borderTopWidth: 1,
    borderTopColor: '#FCD34D',
    paddingTop: 10,
  },
  consultantMetric: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.ink,
  },
  consultantLabel: {
    marginTop: 2,
    fontSize: 13,
    color: COLORS.inkSoft,
  },
  countLine: {
    marginTop: 14,
    fontSize: 13.5,
    color: COLORS.inkMuted,
  },
  countStrong: {
    fontWeight: '700',
    color: COLORS.ink,
  },
  loadingBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.inkMuted,
  },
  errorBox: {
    marginTop: 14,
    backgroundColor: COLORS.dangerSoft,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 20,
    gap: 10,
    alignItems: 'flex-start',
  },
  errorTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.danger,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.inkSoft,
  },
  listingsStack: {
    marginTop: 16,
    gap: 16,
  },
  emptyBox: {
    borderRadius: RADII.card,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    padding: 26,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 13.5,
    color: COLORS.inkMuted,
    lineHeight: 20,
  },
  mandateTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mandateTag: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  mandateTagText: {
    fontSize: 10.5,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  mandateTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 28,
  },
});
