import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { router, usePathname } from 'expo-router';
import {
  Menu,
  X,
  LogIn,
  LogOut,
  ChevronDown,
  ChevronRight,
  UserCircle2,
  Building2,
  Briefcase,
  PlusCircle,
  ShieldCheck,
  BookOpen,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { COLORS, RADII } from '@/theme/theme';
import { UserRole } from '@/types';
import { resolveMobileImageSource } from '@/lib/assetsMap';

interface NavMenuEntry {
  id: string;
  label: string;
  href: string;
}

const NAV_MENU: NavMenuEntry[] = [
  { id: 'buyers', label: 'Buyers', href: '/buyers' },
  { id: 'sellers', label: 'Sellers', href: '/sellers' },
  { id: 'franchisors', label: 'Franchisors', href: '/franchisors' },
  { id: 'consultants', label: 'Consultants', href: '/consultants' },
  { id: 'resources', label: 'Resources', href: '/resources' },
];

export function getWorkspaceHomeForRole(role?: UserRole | string): string {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'seller':
      return '/seller/offers';
    case 'franchisor':
      return '/franchisor/dashboard';
    case 'consultant':
      return '/consultant/dashboard';
    default:
      return '/';
  }
}

export function getWorkspaceLabelForRole(role?: UserRole | string): string {
  switch (role) {
    case 'admin':
      return 'Admin Panel';
    case 'seller':
      return 'Seller Offers';
    case 'franchisor':
      return 'Franchisor Queue';
    case 'consultant':
      return 'Advisor Portal';
    default:
      return 'Buyer Marketplace';
  }
}

interface WebNavbarProps {
  onScrollToAnchor?: (anchor: string) => void;
}

export function WebNavbar({ onScrollToAnchor }: WebNavbarProps) {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const handleNavTarget = (href: string) => {
    setDrawerOpen(false);
    setAccountOpen(false);

    if (href === '/#listings-grid' && pathname === '/' && onScrollToAnchor) {
      onScrollToAnchor('listings-grid');
      return;
    }
    if (href === '/#contact' && onScrollToAnchor) {
      onScrollToAnchor('footer-contact');
      return;
    }

    router.push(href as never);
  };

  const handleSignOut = async () => {
    setAccountOpen(false);
    setDrawerOpen(false);
    await logout();
    if (
      pathname.startsWith('/seller') ||
      pathname.startsWith('/franchisor/') ||
      pathname.startsWith('/consultant') ||
      pathname.startsWith('/listings/') ||
      pathname === '/admin' ||
      pathname.startsWith('/admin/')
    ) {
      router.replace('/');
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'Account';

  return (
    <View style={styles.bar}>
      <View style={styles.barInner}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handleNavTarget('/')}
          style={styles.brandBtn}
        >
          <Image
            source={resolveMobileImageSource('/assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.brandWordmark}>
            Resale<Text style={styles.brandHub}>Hub</Text>
          </Text>
        </TouchableOpacity>

        <View style={styles.rightControls}>
          {isAuthenticated && user ? (
            <>
              {user.role === 'admin' ? (
                <TouchableOpacity
                  onPress={() => handleNavTarget('/admin')}
                  style={styles.adminPillBtn}
                >
                  <ShieldCheck size={13} color={COLORS.goldInk} />
                  <Text style={styles.adminPillText}>Admin Panel</Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                onPress={() => setAccountOpen(true)}
                style={styles.accountPill}
              >
                <UserCircle2 size={15} color={COLORS.goldBright} />
                <Text style={styles.accountName} numberOfLines={1}>
                  {firstName}
                </Text>
                <ChevronDown size={13} color={COLORS.vaultMuted} />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={() => handleNavTarget('/login')}
              style={[
                styles.loginPillBtn,
                pathname === '/login' && styles.loginPillBtnActive,
              ]}
            >
              <LogIn size={13} color={COLORS.goldInk} />
              <Text
                style={[
                  styles.loginPillText,
                  pathname === '/login' && styles.loginPillTextActive,
                ]}
              >
                Login
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => setDrawerOpen(true)}
            style={styles.menuBtn}
            accessibilityLabel="Open navigation menu"
          >
            <Menu size={19} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Direct Navigation Drawer — no nested dropdowns */}
      <Modal
        visible={drawerOpen}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View style={styles.drawerSafe}>
          <View style={styles.drawerHeaderBar}>
            <TouchableOpacity
              onPress={() => handleNavTarget('/')}
              style={styles.brandBtn}
            >
              <Image
                source={resolveMobileImageSource('/assets/images/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={styles.brandWordmark}>
                Resale<Text style={styles.brandHub}>Hub</Text>
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDrawerOpen(false)} style={styles.menuBtn}>
              <X size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.drawerScroll}>
            <Text style={styles.drawerSectionLabel}>Platform Navigation</Text>
            <View style={styles.menuList}>
              {NAV_MENU.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => handleNavTarget(item.href)}
                    style={[styles.menuRow, active && styles.menuRowActive]}
                  >
                    <Text style={[styles.menuLabel, active && styles.menuLabelActive]}>
                      {item.label}
                    </Text>
                    <ChevronRight
                      size={16}
                      color={active ? COLORS.goldBright : 'rgba(255,255,255,0.4)'}
                    />
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                onPress={() => handleNavTarget('/#contact')}
                style={styles.menuRow}
              >
                <Text style={styles.menuLabel}>Contact Advisor</Text>
                <ChevronRight size={16} color="rgba(255,255,255,0.4)" />
              </TouchableOpacity>
            </View>

            <View style={styles.drawerAuthFooter}>
              {isAuthenticated && user ? (
                <View style={styles.stackGap}>
                  <View style={styles.drawerUserBox}>
                    <Text style={styles.drawerUserName}>{user.name}</Text>
                    <Text style={styles.drawerUserMeta}>
                      {user.role.toUpperCase()} ACCOUNT · {user.email}
                    </Text>
                  </View>

                  {user.role === 'admin' ? (
                    <TouchableOpacity
                      onPress={() => handleNavTarget('/admin')}
                      style={styles.drawerAdminBtn}
                    >
                      <ShieldCheck size={16} color={COLORS.goldInk} />
                      <Text style={styles.drawerAdminText}>Open Admin Panel</Text>
                    </TouchableOpacity>
                  ) : (
                    user.role !== 'buyer' && (
                      <TouchableOpacity
                        onPress={() => handleNavTarget(getWorkspaceHomeForRole(user.role))}
                        style={styles.drawerPrimaryBtn}
                      >
                        <Text style={styles.drawerPrimaryText}>
                          {getWorkspaceLabelForRole(user.role)}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}

                  {(user.role === 'seller' || user.role === 'consultant' || user.role === 'admin') && (
                    <TouchableOpacity
                      onPress={() => handleNavTarget('/seller/create')}
                      style={styles.drawerOutlineBtn}
                    >
                      <PlusCircle size={15} color={COLORS.goldBright} />
                      <Text style={styles.drawerOutlineText}>Create Blind Listing</Text>
                    </TouchableOpacity>
                  )}

                  {user.role === 'admin' && (
                    <>
                      <TouchableOpacity
                        onPress={() => handleNavTarget('/franchisor/dashboard')}
                        style={styles.drawerOutlineBtn}
                      >
                        <ShieldCheck size={15} color={COLORS.vaultMuted} />
                        <Text style={styles.drawerOutlineText}>Franchisor Transfer Queue</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleNavTarget('/consultant/dashboard')}
                        style={styles.drawerOutlineBtn}
                      >
                        <Briefcase size={15} color={COLORS.vaultMuted} />
                        <Text style={styles.drawerOutlineText}>Advisor Co-Op Portal</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  <TouchableOpacity
                    onPress={() => handleNavTarget('/#listings-grid')}
                    style={styles.drawerOutlineBtn}
                  >
                    <Building2 size={15} color={COLORS.vaultMuted} />
                    <Text style={styles.drawerOutlineText}>Browse Active Resales</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
                    <LogOut size={15} color="#FDA4AF" />
                    <Text style={styles.signOutText}>Sign Out</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.stackGap}>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/login')}
                    style={styles.drawerPrimaryBtn}
                  >
                    <LogIn size={15} color={COLORS.vault} />
                    <Text style={styles.drawerPrimaryText}>Login to Deal Room</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/#listings-grid')}
                    style={styles.drawerOutlineBtn}
                  >
                    <Building2 size={15} color={COLORS.vaultMuted} />
                    <Text style={styles.drawerOutlineText}>Browse Active Resales</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Account Switcher Modal */}
      <Modal
        visible={accountOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAccountOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setAccountOpen(false)}>
          <Pressable style={styles.accountCard} onPress={() => {}}>
            <View style={styles.accountHeader}>
              <Text style={styles.accountNameHeader}>{user?.name}</Text>
              <Text style={styles.accountEmail}>{user?.email}</Text>
              <View style={styles.roleTag}>
                <Text style={styles.roleTagText}>{user?.role?.toUpperCase()} ACCOUNT</Text>
              </View>
            </View>

            <View style={styles.accountLinks}>
              {user?.role === 'admin' && (
                <>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/admin')}
                    style={styles.accountItem}
                  >
                    <ShieldCheck size={16} color={COLORS.goldBright} />
                    <Text style={[styles.accountItemText, { color: COLORS.goldInk }]}>
                      Admin Panel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/franchisor/dashboard')}
                    style={styles.accountItem}
                  >
                    <ShieldCheck size={16} color={COLORS.vaultMuted} />
                    <Text style={styles.accountItemText}>Franchisor Transfer Queue</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/consultant/dashboard')}
                    style={styles.accountItem}
                  >
                    <Briefcase size={16} color={COLORS.vaultMuted} />
                    <Text style={styles.accountItemText}>Advisor Co-Op Portal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/seller/create')}
                    style={styles.accountItem}
                  >
                    <PlusCircle size={16} color={COLORS.vaultMuted} />
                    <Text style={styles.accountItemText}>Create Blind Listing</Text>
                  </TouchableOpacity>
                </>
              )}

              {user?.role === 'seller' && (
                <>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/seller/offers')}
                    style={styles.accountItem}
                  >
                    <Building2 size={16} color={COLORS.goldBright} />
                    <Text style={styles.accountItemText}>Incoming LOIs &amp; Offers</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/seller/create')}
                    style={styles.accountItem}
                  >
                    <PlusCircle size={16} color={COLORS.goldBright} />
                    <Text style={styles.accountItemText}>Seller Listing Studio</Text>
                  </TouchableOpacity>
                </>
              )}

              {user?.role === 'franchisor' && (
                <TouchableOpacity
                  onPress={() => handleNavTarget('/franchisor/dashboard')}
                  style={styles.accountItem}
                >
                  <ShieldCheck size={16} color={COLORS.goldBright} />
                  <Text style={styles.accountItemText}>Franchisor Transfer Queue</Text>
                </TouchableOpacity>
              )}

              {user?.role === 'consultant' && (
                <>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/consultant/dashboard')}
                    style={styles.accountItem}
                  >
                    <Briefcase size={16} color={COLORS.goldBright} />
                    <Text style={styles.accountItemText}>Advisor Co-Op Portal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleNavTarget('/seller/create')}
                    style={styles.accountItem}
                  >
                    <PlusCircle size={16} color={COLORS.goldBright} />
                    <Text style={styles.accountItemText}>Refer Blind Listing</Text>
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity
                onPress={() => handleNavTarget('/#listings-grid')}
                style={styles.accountItem}
              >
                <Building2 size={16} color={COLORS.vaultMuted} />
                <Text style={styles.accountItemText}>Browse Blind Resales</Text>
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
              <LogOut size={15} color="#FDA4AF" />
              <Text style={styles.accountSignOutText}>Sign Out</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: COLORS.vault,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  barInner: {
    height: 60,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  brandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  logo: {
    width: 34,
    height: 34,
  },
  brandWordmark: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  brandHub: {
    color: COLORS.goldBright,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loginPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 13,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  loginPillBtnActive: {
    borderColor: COLORS.goldBright,
    backgroundColor: 'rgba(251, 191, 36, 0.16)',
  },
  loginPillText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  loginPillTextActive: {
    color: COLORS.goldInk,
  },
  adminPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.5)',
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
  },
  adminPillText: {
    color: COLORS.goldInk,
    fontSize: 11.5,
    fontWeight: '700',
  },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.vaultSurface,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
    maxWidth: 120,
  },
  accountName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerSafe: {
    flex: 1,
    backgroundColor: COLORS.vault,
    paddingTop: 42,
  },
  drawerHeaderBar: {
    height: 60,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  drawerScroll: {
    padding: 18,
    paddingBottom: 42,
  },
  drawerSectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.goldInk,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  menuList: {
    gap: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
  },
  menuRowActive: {
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    borderBottomColor: 'rgba(251, 191, 36, 0.25)',
  },
  menuLabel: {
    color: '#E2E8F0',
    fontSize: 16,
    fontWeight: '600',
  },
  menuLabelActive: {
    color: COLORS.goldInk,
  },
  drawerAuthFooter: {
    marginTop: 26,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  stackGap: {
    gap: 10,
  },
  drawerUserBox: {
    backgroundColor: COLORS.vaultSurface,
    padding: 14,
    borderRadius: RADII.panel,
    borderWidth: 1,
    borderColor: COLORS.vaultRule,
  },
  drawerUserName: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  drawerUserMeta: {
    color: COLORS.goldInk,
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 3,
  },
  drawerAdminBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.5)',
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
  },
  drawerAdminText: {
    color: COLORS.goldInk,
    fontSize: 13.5,
    fontWeight: '700',
  },
  drawerPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.gold,
    paddingVertical: 14,
    borderRadius: RADII.pill,
  },
  drawerPrimaryText: {
    color: COLORS.vault,
    fontSize: 13.5,
    fontWeight: '700',
  },
  drawerOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    paddingVertical: 13,
    borderRadius: RADII.pill,
  },
  drawerOutlineText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  signOutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  signOutText: {
    color: '#FDA4AF',
    fontSize: 13,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.65)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 84,
    paddingRight: 14,
  },
  accountCard: {
    width: 276,
    backgroundColor: COLORS.vault,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
  },
  accountHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  accountNameHeader: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  accountEmail: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  roleTag: {
    marginTop: 9,
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
  },
  roleTagText: {
    color: COLORS.goldInk,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  accountLinks: {
    paddingVertical: 6,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  accountItemText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
  },
  accountSignOut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  accountSignOutText: {
    color: '#FDA4AF',
    fontSize: 13,
    fontWeight: '700',
  },
});
