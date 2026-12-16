import React, { ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { ChevronRight, Lock, ShieldAlert, ArrowRight } from 'lucide-react-native';
import { User, UserRole } from '@/types';
import { COLORS, RADII } from '@/theme/theme';
import { getWorkspaceHomeForRole, getWorkspaceLabelForRole } from './WebNavbar';

export interface WorkspaceBreadcrumb {
  label: string;
  href?: string;
}

export interface WorkspaceTab {
  label: string;
  href: string;
  active?: boolean;
  badge?: string | number;
}

interface WorkspaceHeaderMobileProps {
  breadcrumbs: WorkspaceBreadcrumb[];
  title: string;
  highlightWord?: string;
  subtitle: string;
  tabs?: WorkspaceTab[];
  actions?: ReactNode;
}

export function WorkspaceHeaderMobile({
  breadcrumbs,
  title,
  highlightWord,
  subtitle,
  tabs,
  actions,
}: WorkspaceHeaderMobileProps) {
  return (
    <View style={styles.header}>
      <View style={styles.topBody}>
        <View style={styles.crumbRow}>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              {idx > 0 ? <ChevronRight size={13} color="rgba(203,213,225,0.55)" /> : null}
              {crumb.href ? (
                <TouchableOpacity onPress={() => router.push(crumb.href as never)}>
                  <Text style={styles.crumbLink}>{crumb.label}</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.crumbActive} numberOfLines={1}>
                  {crumb.label}
                </Text>
              )}
            </React.Fragment>
          ))}
        </View>

        <Text style={styles.title}>
          {title}{' '}
          {highlightWord ? <Text style={styles.highlight}>{highlightWord}</Text> : null}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        {actions ? <View style={styles.actions}>{actions}</View> : null}
      </View>

      {tabs && tabs.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsBar}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.href + tab.label}
              onPress={() => router.push(tab.href as never)}
              style={[styles.tabItem, tab.active && styles.tabItemActive]}
            >
              <Text style={[styles.tabText, tab.active && styles.tabTextActive]}>
                {tab.label}
              </Text>
              {tab.badge !== undefined ? (
                <View style={[styles.badge, tab.active && styles.badgeActive]}>
                  <Text style={[styles.badgeText, tab.active && styles.badgeTextActive]}>
                    {tab.badge}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

interface WorkspaceAuthGuardMobileProps {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: User | null;
  allowedRoles: UserRole[];
  loginRedirect: string;
  portalName: string;
  children: ReactNode;
}

export function WorkspaceAuthGuardMobile({
  isLoading,
  isAuthenticated,
  user,
  allowedRoles,
  loginRedirect,
  portalName,
  children,
}: WorkspaceAuthGuardMobileProps) {
  if (isLoading) {
    return (
      <View style={styles.guardCenter}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.guardMuted}>VERIFYING WORKSPACE SESSION...</Text>
      </View>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <View style={styles.guardPad}>
        <View style={styles.guardCard}>
          <View style={styles.guardIconDark}>
            <Lock size={20} color={COLORS.goldBright} />
          </View>
          <Text style={styles.guardHeading}>Sign In Required</Text>
          <Text style={styles.guardBody}>
            Access to the <Text style={{ fontWeight: '700' }}>{portalName}</Text> requires an
            authenticated ResaleHub account.
          </Text>
          <TouchableOpacity
            onPress={() => router.push(`/login?redirect=${encodeURIComponent(loginRedirect)}` as never)}
            style={styles.guardPrimaryBtn}
          >
            <Text style={styles.guardPrimaryText}>Login to Continue</Text>
            <ArrowRight size={15} color={COLORS.vault} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/signup')}
            style={styles.guardSecondaryBtn}
          >
            <Text style={styles.guardSecondaryText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    const roleHome = getWorkspaceHomeForRole(user.role);
    const roleLabel = getWorkspaceLabelForRole(user.role);
    return (
      <View style={styles.guardPad}>
        <View style={styles.guardCard}>
          <View style={styles.guardIconSeal}>
            <ShieldAlert size={20} color={COLORS.seal} />
          </View>
          <Text style={styles.guardHeading}>Role Permission Notice</Text>
          <Text style={styles.guardBody}>
            You are signed in as {user.name} ({user.role.toUpperCase()}). The {portalName} is
            scoped to {allowedRoles.join(' / ')} accounts.
          </Text>
          <TouchableOpacity
            onPress={() => router.push(roleHome as never)}
            style={styles.guardPrimaryBtn}
          >
            <Text style={styles.guardPrimaryText}>Go to {roleLabel}</Text>
            <ArrowRight size={15} color={COLORS.vault} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/#listings-grid' as never)}
            style={styles.guardSecondaryBtn}
          >
            <Text style={styles.guardSecondaryText}>Browse Blind Resales</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.vault,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  topBody: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 20,
  },
  crumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  crumbLink: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  crumbActive: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.goldInk,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    fontSize: 27,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 33,
  },
  highlight: {
    color: COLORS.goldBright,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.vaultMuted,
    lineHeight: 20,
    marginTop: 8,
  },
  actions: {
    marginTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tabsBar: {
    paddingHorizontal: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    gap: 18,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 13,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: COLORS.goldBright,
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#94A3B8',
  },
  tabTextActive: {
    color: COLORS.goldInk,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  badgeActive: {
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
  },
  badgeText: {
    color: '#CBD5E1',
    fontSize: 10.5,
    fontWeight: '700',
  },
  badgeTextActive: {
    color: COLORS.goldInk,
  },
  guardCenter: {
    paddingVertical: 80,
    alignItems: 'center',
    gap: 10,
  },
  guardMuted: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkMuted,
    letterSpacing: 1,
  },
  guardPad: {
    padding: 18,
    paddingVertical: 36,
  },
  guardCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  guardIconDark: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.vault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guardIconSeal: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.sealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guardHeading: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink,
  },
  guardBody: {
    fontSize: 14,
    color: COLORS.inkSoft,
    textAlign: 'center',
    lineHeight: 20,
  },
  guardPrimaryBtn: {
    width: '100%',
    marginTop: 6,
    backgroundColor: COLORS.gold,
    borderRadius: RADII.pill,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  guardPrimaryText: {
    color: COLORS.vault,
    fontSize: 13.5,
    fontWeight: '700',
  },
  guardSecondaryBtn: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: RADII.pill,
    paddingVertical: 13,
    alignItems: 'center',
  },
  guardSecondaryText: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '600',
  },
});
