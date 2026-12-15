import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { router, usePathname } from 'expo-router';
import {
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  LogOut,
  Building2,
  Briefcase,
  Calculator,
  BookOpen,
  PlusCircle,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { COLORS } from '@/theme/theme';
import { resolveMobileImageSource } from '@/lib/assetsMap';

export interface NavSubItem {
  label: string;
  desc: string;
  href: string;
}

export interface NavMenuEntry {
  id: string;
  label: string;
  href: string;
  subItems?: NavSubItem[];
}

export const NAV_MENU: NavMenuEntry[] = [
  {
    id: 'buyers',
    label: 'BUYERS',
    href: '/buyers',
    subItems: [
      {
        label: 'Active Blind Resales',
        desc: 'Browse anonymized, cash-flowing operational units',
        href: '/#listings-grid',
      },
      {
        label: 'Buyer Resale Services',
        desc: 'How turnkey acquisitions work from NDA to closing',
        href: '/buyers',
      },
      {
        label: 'Acquisition ROI Calculator',
        desc: 'Model 10-year SBA 7(a) debt service & DSCR ratios',
        href: '/buyers#acquisition-calculator',
      },
      {
        label: 'Franchisor Pre-Qualification',
        desc: 'Liquid capital, net worth, & FICO readiness floors',
        href: '/buyers#qualification',
      },
    ],
  },
  {
    id: 'sellers',
    label: 'SELLERS',
    href: '/sellers',
    subItems: [
      {
        label: 'Selling a Franchise',
        desc: 'Confidential exit roadmap & 4 privacy shields',
        href: '/sellers',
      },
      {
        label: 'SDE Valuation Calculator',
        desc: 'Estimate asking multiples from gross revenue & SDE',
        href: '/sellers#calculator',
      },
      {
        label: 'Seller Listing Studio',
        desc: 'Create a 5-step blind teaser & GeoJSON territory',
        href: '/seller/create',
      },
      {
        label: 'Purchase Offers (LOIs)',
        desc: 'Compare NDA-cleared buyer LOIs & cash down terms',
        href: '/seller/offers',
      },
    ],
  },
  {
    id: 'franchisors',
    label: 'FRANCHISORS',
    href: '/franchisors',
  },
  {
    id: 'consultants',
    label: 'CONSULTANTS',
    href: '/consultants',
    subItems: [
      {
        label: 'M&A Broker Co-Op Network',
        desc: '12-month non-circumvention & escrow commission split',
        href: '/consultants',
      },
      {
        label: 'Commission Split Structure',
        desc: 'Guaranteed 50/50 split schedule across deal sizes',
        href: '/consultants#splits',
      },
      {
        label: 'Advisor Co-Op Portal',
        desc: 'Manage inbound advisory leads & co-broker mandates',
        href: '/consultant/dashboard',
      },
    ],
  },
  {
    id: 'resources',
    label: 'RESOURCES',
    href: '/resources',
    subItems: [
      {
        label: 'Downloadable Guides & Reports',
        desc: 'Valuation multiples, due diligence & SBA playbooks',
        href: '/resources#resources-guides',
      },
      {
        label: 'Digital NDA v2.4 Spec',
        desc: 'Review FORM NDA-2026-FRANCHISE binding covenants',
        href: '/resources#nda-terms',
      },
      {
        label: 'Legal Transfer Documentation FAQ',
        desc: 'Asset vs. stock sale, commercial lease & FDD Item 19',
        href: '/resources#faq',
      },
    ],
  },
  {
    id: 'contact',
    label: 'CONTACT',
    href: '/#footer-contact',
  },
];

export function getWorkspaceHomeForRole(role?: UserRole | string): string {
  switch (role) {
    case 'seller':
      return '/seller/offers';
    case 'franchisor':
      return '/franchisor/dashboard';
    case 'consultant':
    case 'admin':
      return '/consultant/dashboard';
    case 'buyer':
    default:
      return '/#listings-grid';
  }
}

export function getWorkspaceLabelForRole(role?: UserRole | string): string {
  switch (role) {
    case 'seller':
      return 'Seller Console';
    case 'franchisor':
      return 'Transfer Pipeline';
    case 'consultant':
    case 'admin':
      return 'Advisor Portal';
    case 'buyer':
    default:
      return 'Active Resales';
  }
}

export function navigateWebHref(href: string, onAnchor?: (anchor: string) => void) {
  const [routePart, hashPart] = href.split('#');
  const cleanRoute = routePart || '/';
  if (hashPart && onAnchor) {
    // Allow scrolling to on-page anchor if already on target route
    if (cleanRoute === '/') {
      router.push('/');
      setTimeout(() => onAnchor(hashPart), 250);
      return;
    }
  }
  router.push(href as never);
}

interface WebNavbarProps {
  onScrollToAnchor?: (anchor: string) => void;
}

export function WebNavbar({ onScrollToAnchor }: WebNavbarProps) {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drillId, setDrillId] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);

  const activeGroup = NAV_MENU.find((i) => i.id === drillId);

  const isActive = (href: string) => {
    if (href === '/' || href.startsWith('/#')) return false;
    return pathname.startsWith(href);
  };

  const handleNavTarget = (href: string) => {
    setMenuOpen(false);
    setDrillId(null);
    setAccountOpen(false);

    const [routePart, hashPart] = href.split('#');
    const targetRoute = routePart || '/';
    if (pathname === targetRoute && hashPart && onScrollToAnchor) {
      onScrollToAnchor(hashPart);
      return;
    }
    router.push((targetRoute + (hashPart ? `#${hashPart}` : '')) as never);
  };

  const handleSignOut = async () => {
    setMenuOpen(false);
    setAccountOpen(false);
    await logout();
    router.replace('/');
  };

  return (
    <>
      <View style={styles.headerBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handleNavTarget('/')}
          style={styles.brandRow}
        >
          <Image
            source={resolveMobileImageSource('/assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.brandText}>
            Resale<Text style={styles.brandGold}>Hub</Text>
          </Text>
        </TouchableOpacity>

        <View style={styles.rightGroup}>
          {!isAuthenticated ? (
            <View style={styles.authMiniRow}>
              <TouchableOpacity
                onPress={() => handleNavTarget('/login')}
                style={styles.loginBtn}
              >
                <Text style={styles.loginBtnText}>LOGIN</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleNavTarget('/signup')}
                style={styles.signupBtn}
              >
                <Text style={styles.signupBtnText}>SIGN UP</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => setAccountOpen(true)}
              style={styles.avatarChip}
            >
              <View style={styles.avatarBadge}>
                <Text style={styles.avatarInitial}>
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </Text>
              </View>
              <ChevronDown size={14} color={COLORS.vaultMuted} />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => {
              setDrillId(null);
              setMenuOpen((prev) => !prev);
            }}
            style={styles.menuBtn}
            accessibilityLabel="Toggle Navigation Menu"
          >
            {menuOpen ? (
              <X size={22} color="#FFFFFF" />
            ) : (
              <Menu size={22} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Mobile Navigation Drawer Matching Website Navbar Drill-Down */}
      <Modal
        visible={menuOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerHeaderBar}>
            <TouchableOpacity
              onPress={() => handleNavTarget('/')}
              style={styles.brandRow}
            >
              <Image
                source={resolveMobileImageSource('/assets/images/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={styles.brandText}>
                Resale<Text style={styles.brandGold}>Hub</Text>
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setMenuOpen(false)}
              style={styles.menuBtn}
            >
              <X size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.drawerScroll}>
            {!activeGroup ? (
              <View style={styles.menuList}>
                {NAV_MENU.map((item) => {
                  const active = isActive(item.href);
                  if (item.subItems) {
                    return (
                      <TouchableOpacity
                        key={item.id}
                        onPress={() => setDrillId(item.id)}
                        style={[styles.menuRow, active && styles.menuRowActive]}
                      >
                        <Text style={[styles.menuLabel, active && styles.menuLabelActive]}>
                          {item.label}
                        </Text>
                        <ChevronRight size={17} color={COLORS.gold} />
                      </TouchableOpacity>
                    );
                  }
                  return (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => handleNavTarget(item.href)}
                      style={[styles.menuRow, active && styles.menuRowActive]}
                    >
                      <Text style={[styles.menuLabel, active && styles.menuLabelActive]}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View style={styles.subGroup}>
                <TouchableOpacity
                  onPress={() => setDrillId(null)}
                  style={styles.backBtn}
                >
                  <ChevronLeft size={16} color={COLORS.gold} />
                  <Text style={styles.backBtnText}>BACK TO MAIN MENU</Text>
                </TouchableOpacity>
                <Text style={styles.subGroupTitle}>{activeGroup.label}</Text>
                <View style={styles.subList}>
                  {activeGroup.subItems?.map((sub) => (
                    <TouchableOpacity
                      key={sub.href + sub.label}
                      onPress={() => handleNavTarget(sub.href)}
                      style={styles.subRow}
                    >
                      <Text style={styles.subRowLabel}>{sub.label}</Text>
                      <Text style={styles.subRowDesc}>{sub.desc}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.drawerAuthFooter}>
              {isAuthenticated && user ? (
                <View style={styles.stackGap}>
                  <View style={styles.drawerUserBox}>
                    <Text style={styles.drawerUserName}>{user.name}</Text>
                    <Text style={styles.drawerUserMeta}>
                      {user.email} • {user.role.toUpperCase()}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleNavTarget(getWorkspaceHomeForRole(user.role))}
                    style={styles.drawerCtaBtn}
                  >
                    <Text style={styles.drawerCtaText}>
                      OPEN {getWorkspaceLabelForRole(user.role).toUpperCase()}
                    </Text>
                  </TouchableOpacity>

                  {user.role === 'seller' || user.role === 'consultant' || user.role === 'admin' ? (
                    <TouchableOpacity
                      onPress={() => handleNavTarget('/seller/create')}
                      style={styles.drawerOutlineBtn}
                    >
                      <PlusCircle size={15} color={COLORS.emeraldBright} />
                      <Text style={styles.drawerOutlineText}>CREATE BLIND LISTING</Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
                    <LogOut size={15} color="#FDA4AF" />
                    <Text style={styles.signOutText}>SIGN OUT</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.drawerAuthRow}>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/login')}
                    style={styles.drawerLoginBtn}
                  >
                    <Text style={styles.drawerOutlineText}>LOGIN</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/signup')}
                    style={styles.drawerSignupBtn}
                  >
                    <Text style={styles.drawerCtaText}>SIGN UP</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Signed-In User Account Dropdown Modal */}
      <Modal
        visible={accountOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setAccountOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setAccountOpen(false)}>
          <View style={styles.accountCard}>
            {user ? (
              <>
                <View style={styles.accountHeader}>
                  <Text style={styles.accountName}>{user.name}</Text>
                  <Text style={styles.accountEmail}>{user.email}</Text>
                  <View style={styles.roleTag}>
                    <Text style={styles.roleTagText}>{user.role.toUpperCase()} ACCOUNT</Text>
                  </View>
                </View>

                <View style={styles.accountLinks}>
                  {user.role === 'buyer' && (
                    <TouchableOpacity
                      onPress={() => handleNavTarget('/buyers#acquisition-calculator')}
                      style={styles.accountItem}
                    >
                      <Calculator size={16} color={COLORS.emeraldBright} />
                      <Text style={styles.accountItemText}>Acquisition ROI Calculator</Text>
                    </TouchableOpacity>
                  )}
                  {user.role === 'seller' && (
                    <>
                      <TouchableOpacity
                        onPress={() => handleNavTarget('/seller/offers')}
                        style={styles.accountItem}
                      >
                        <Briefcase size={16} color={COLORS.emeraldBright} />
                        <Text style={styles.accountItemText}>Purchase Offers Console</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleNavTarget('/seller/create')}
                        style={styles.accountItem}
                      >
                        <PlusCircle size={16} color={COLORS.gold} />
                        <Text style={styles.accountItemText}>Seller Listing Studio</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {user.role === 'franchisor' && (
                    <TouchableOpacity
                      onPress={() => handleNavTarget('/franchisor/dashboard')}
                      style={styles.accountItem}
                    >
                      <Briefcase size={16} color={COLORS.emeraldBright} />
                      <Text style={styles.accountItemText}>Corporate Transfer Pipeline</Text>
                    </TouchableOpacity>
                  )}
                  {(user.role === 'consultant' || user.role === 'admin') && (
                    <TouchableOpacity
                      onPress={() => handleNavTarget('/consultant/dashboard')}
                      style={styles.accountItem}
                    >
                      <Briefcase size={16} color={COLORS.emeraldBright} />
                      <Text style={styles.accountItemText}>Advisor Co-Op Portal</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    onPress={() => handleNavTarget('/#listings-grid')}
                    style={styles.accountItem}
                  >
                    <Building2 size={16} color={COLORS.vaultMuted} />
                    <Text style={styles.accountItemText}>Browse Franchise Resales</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/resources')}
                    style={styles.accountItem}
                  >
                    <BookOpen size={16} color={COLORS.vaultMuted} />
                    <Text style={styles.accountItemText}>M&amp;A Guides &amp; NDA Terms</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity onPress={handleSignOut} style={styles.accountSignOut}>
                  <LogOut size={16} color="#FDA4AF" />
                  <Text style={styles.accountSignOutText}>Sign Out</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  headerBar: {
    height: 58,
    backgroundColor: COLORS.vault,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.goldDim,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logo: { width: 25, height: 25 },
  brandText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  brandGold: { color: COLORS.gold },
  rightGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  authMiniRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  loginBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  loginBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 0.7 },
  signupBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 4,
    backgroundColor: COLORS.emerald,
  },
  signupBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 0.7 },
  avatarChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 4,
    paddingRight: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    backgroundColor: COLORS.vaultSurface,
  },
  avatarBadge: {
    width: 26,
    height: 26,
    borderRadius: 3,
    backgroundColor: COLORS.vault,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { color: COLORS.gold, fontSize: 12, fontWeight: '800' },
  menuBtn: { padding: 6, borderRadius: 4 },
  drawerOverlay: { flex: 1, backgroundColor: COLORS.vault, paddingTop: 28 },
  drawerHeaderBar: {
    height: 58,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.vaultRule,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  drawerScroll: { padding: 16, paddingBottom: 40 },
  menuList: { gap: 4 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 4,
  },
  menuRowActive: {
    backgroundColor: COLORS.vaultSurface,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
  },
  menuLabel: {
    color: COLORS.vaultMuted,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  menuLabelActive: { color: COLORS.gold },
  subGroup: { gap: 10 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.vaultRule,
  },
  backBtnText: { color: COLORS.gold, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  subGroupTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 4,
  },
  subList: { gap: 8 },
  subRow: {
    backgroundColor: COLORS.vaultSurface,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    borderRadius: 6,
    padding: 13,
  },
  subRowLabel: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800', letterSpacing: 0.4 },
  subRowDesc: { color: COLORS.vaultMuted, fontSize: 11.5, marginTop: 3 },
  drawerAuthFooter: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.vaultRule,
  },
  stackGap: { gap: 10 },
  drawerUserBox: {
    backgroundColor: COLORS.vaultSurface,
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
  },
  drawerUserName: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  drawerUserMeta: { color: COLORS.emeraldBright, fontSize: 11, fontWeight: '700', marginTop: 2 },
  drawerAuthRow: { flexDirection: 'row', gap: 10 },
  drawerLoginBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
  },
  drawerSignupBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 4,
    backgroundColor: COLORS.emerald,
    alignItems: 'center',
  },
  drawerCtaBtn: {
    backgroundColor: COLORS.emerald,
    paddingVertical: 13,
    borderRadius: 4,
    alignItems: 'center',
  },
  drawerCtaText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  drawerOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.vaultSurface,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    paddingVertical: 12,
    borderRadius: 4,
  },
  drawerOutlineText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  signOutBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, paddingVertical: 10 },
  signOutText: { color: '#FDA4AF', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 20, 44, 0.65)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 84,
    paddingRight: 14,
  },
  accountCard: {
    width: 270,
    backgroundColor: COLORS.vault,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    overflow: 'hidden',
  },
  accountHeader: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.vaultRule,
  },
  accountName: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  accountEmail: { color: COLORS.vaultMuted, fontSize: 11.5, marginTop: 2 },
  roleTag: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 3,
    backgroundColor: 'rgba(4, 120, 87, 0.28)',
    borderWidth: 1,
    borderColor: COLORS.emeraldBright,
  },
  roleTagText: { color: COLORS.emeraldBright, fontSize: 10, fontWeight: '800' },
  accountLinks: { paddingVertical: 6 },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  accountItemText: { color: COLORS.vaultMuted, fontSize: 12.5, fontWeight: '700' },
  accountSignOut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.vaultRule,
  },
  accountSignOutText: { color: '#FDA4AF', fontSize: 12.5, fontWeight: '800' },
});
