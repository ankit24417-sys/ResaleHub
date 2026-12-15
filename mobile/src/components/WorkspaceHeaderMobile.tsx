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
import { COLORS } from '@/theme/theme';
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
              {idx > 0 ? <ChevronRight size={13} color="rgba(203,213,225,0.6)" /> : null}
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
        <ActivityIndicator size="large" color={COLORS.emerald} />
        <Text style={styles.guardMuted}>VERIFYING WORKSPACE SESSION...</Text>
      </View>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <View style={styles.guardPad}>
        <View style={styles.guardCard}>
          <View style={styles.guardIconDark}>
            <Lock size={20} color={COLORS.emeraldBright} />
          </View>
          <Text style={styles.guardHeading}>Sign In Required</Text>
          <Text style={styles.guardBody}>
            Access to the <Text style={{ fontWeight: '800' }}>{portalName}</Text> requires an authenticated ResaleHub account.
          </Text>
          <TouchableOpacity
            onPress={() => router.push(`/login?redirect=${encodeURIComponent(loginRedirect)}` as never)}
            style={styles.guardPrimaryBtn}
          >
            <Text style={styles.guardPrimaryText}>LOGIN TO CONTINUE</Text>
            <ArrowRight size={14} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/signup')}
            style={styles.guardSecondaryBtn}
          >
            <Text style={styles.guardSecondaryText}>CREATE ACCOUNT</Text>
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
            You are signed in as {user.name} ({user.role.toUpperCase()}). The {portalName} is scoped to {allowedRoles.join(' / ')} accounts.
          </Text>
          <TouchableOpacity
            onPress={() => router.push(roleHome as never)}
            style={styles.guardPrimaryBtn}
          >
            <Text style={styles.guardPrimaryText}>GO TO {roleLabel.toUpperCase()}</Text>
            <ArrowRight size={14} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/#listings-grid' as never)}
            style={styles.guardSecondaryBtn}
          >
            <Text style={styles.guardSecondaryText}>BROWSE BLIND RESALES</Text>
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
    borderBottomColor: COLORS.goldDim,
  },
  topBody: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 18 },
  crumbRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  crumbLink: { fontSize: 11, fontWeight: '700', color: COLORS.vaultMuted, textTransform: 'uppercase', letterSpacing: 0.7 },
  crumbActive: { fontSize: 11, fontWeight: '700', color: COLORS.gold, textTransform: 'uppercase', letterSpacing: 0.7 },
  title: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: -0.3 },
  highlight: { color: COLORS.gold },
  subtitle: { fontSize: 13, color: COLORS.vaultMuted, lineHeight: 19, marginTop: 6 },
  actions: { marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tabsBar: {
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.vaultRule,
    gap: 18,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: { borderBottomColor: COLORS.gold },
  tabText: { fontSize: 11.5, fontWeight: '800', color: COLORS.vaultMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextActive: { color: COLORS.gold },
  badge: { backgroundColor: COLORS.vaultSurface, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 3 },
  badgeActive: { backgroundColor: 'rgba(251, 191, 36, 0.2)' },
  badgeText: { color: COLORS.vaultMuted, fontSize: 10.5, fontWeight: '700' },
  badgeTextActive: { color: COLORS.gold },
  guardCenter: { paddingVertical: 80, alignItems: 'center', gap: 10 },
  guardMuted: { fontSize: 11, fontWeight: '800', color: COLORS.inkMuted, letterSpacing: 0.8 },
  guardPad: { padding: 16, paddingVertical: 36 },
  guardCard: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  guardIconDark: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: COLORS.vault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guardIconSeal: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: COLORS.sealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guardHeading: { fontSize: 18, fontWeight: '800', color: COLORS.ink, textTransform: 'uppercase' },
  guardBody: { fontSize: 13, color: COLORS.inkSoft, textAlign: 'center', lineHeight: 19 },
  guardPrimaryBtn: {
    width: '100%',
    marginTop: 6,
    backgroundColor: COLORS.emerald,
    borderRadius: 6,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  guardPrimaryText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 0.7 },
  guardSecondaryBtn: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: 'center',
  },
  guardSecondaryText: { color: COLORS.ink, fontSize: 12, fontWeight: '800', letterSpacing: 0.7 },
});
