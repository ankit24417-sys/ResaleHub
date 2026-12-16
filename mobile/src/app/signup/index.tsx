import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { User, Mail, Lock, Building2, DollarSign, TrendingUp, ArrowRight } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { SitePage } from '@/components/SitePage';
import { AuthCardShellMobile } from '@/components/AuthCardShellMobile';
import { getWorkspaceHomeForRole, getWorkspaceLabelForRole } from '@/components/WebNavbar';
import { COLORS, RADII } from '@/theme/theme';

const ROLE_OPTIONS: { id: 'buyer' | 'seller' | 'franchisor' | 'consultant'; label: string }[] = [
  { id: 'buyer', label: 'Prospective Buyer' },
  { id: 'seller', label: 'Franchise Seller' },
  { id: 'franchisor', label: 'Franchisor Admin' },
  { id: 'consultant', label: 'M&A Broker / Advisor' },
];

export default function SignUpPage() {
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const explicitRedirect =
    redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : null;

  const { user, isAuthenticated, register, logout } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller' | 'franchisor' | 'consultant'>('buyer');
  const [company, setCompany] = useState('');
  const [liquidCapital, setLiquidCapital] = useState('250000');
  const [netWorth, setNetWorth] = useState('1000000');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    const res = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      role: role as UserRole,
      company: company.trim(),
      liquidCapital: Number(liquidCapital) || 0,
      netWorth: Number(netWorth) || 0,
    });
    setLoading(false);

    if (res.success) {
      router.replace((explicitRedirect || getWorkspaceHomeForRole(res.user?.role || role)) as never);
    } else {
      setError(res.message || 'Registration failed.');
    }
  };

  return (
    <SitePage>
      <AuthCardShellMobile
        title="Get started"
        subtitle="Create a verified buyer, seller, franchisor, or advisor credential profile."
        error={error}
      >
        {isAuthenticated && user ? (
          <View style={styles.sessionBox}>
            <Text style={styles.sessionHeading}>Already Signed In</Text>
            <Text style={styles.sessionCopy}>
              Signed in as {user.name} ({user.role}).
            </Text>
            <View style={styles.sessionBtns}>
              <TouchableOpacity
                onPress={() =>
                  router.push((explicitRedirect || getWorkspaceHomeForRole(user.role)) as never)
                }
                style={styles.sessionPrimaryBtn}
              >
                <Text style={styles.sessionPrimaryText}>
                  Open {getWorkspaceLabelForRole(user.role)}
                </Text>
                <ArrowRight size={14} color={COLORS.vault} />
              </TouchableOpacity>
              <TouchableOpacity onPress={logout} style={styles.sessionSwitchBtn}>
                <Text style={styles.sessionSwitchText}>Switch Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        <View style={styles.formStack}>
          <Text style={styles.label}>Full Name / Principal</Text>
          <View style={styles.inputWrap}>
            <User size={16} color={COLORS.inkMuted} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Type your full name"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputWrap}>
            <Mail size={16} color={COLORS.inkMuted} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@company.com"
              placeholderTextColor={COLORS.inkMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Lock size={16} color={COLORS.inkMuted} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Create a password (min 6 characters)"
              placeholderTextColor={COLORS.inkMuted}
              secureTextEntry
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Primary Role</Text>
          <View style={styles.roleGrid}>
            {ROLE_OPTIONS.map((opt) => {
              const active = role === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  onPress={() => setRole(opt.id)}
                  style={[styles.roleChip, active && styles.roleChipActive]}
                >
                  <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Company / Entity</Text>
          <View style={styles.inputWrap}>
            <Building2 size={16} color={COLORS.inkMuted} />
            <TextInput
              value={company}
              onChangeText={setCompany}
              placeholder="HoldCo LLC"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />
          </View>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Liquid Capital ($)</Text>
              <View style={styles.inputWrap}>
                <DollarSign size={15} color={COLORS.inkMuted} />
                <TextInput
                  value={liquidCapital}
                  onChangeText={setLiquidCapital}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Net Worth ($)</Text>
              <View style={styles.inputWrap}>
                <TrendingUp size={15} color={COLORS.inkMuted} />
                <TextInput
                  value={netWorth}
                  onChangeText={setNetWorth}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>
          </View>

          <TouchableOpacity
            disabled={loading}
            onPress={handleSubmit}
            style={[styles.submitBtn, loading && { opacity: 0.6 }]}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.vault} />
            ) : (
              <Text style={styles.submitText}>Create Verified Account</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerSwitch}>
            <Text style={styles.footerLabel}>Already have an account?</Text>
            <TouchableOpacity
              onPress={() =>
                router.push(
                  (explicitRedirect
                    ? `/login?redirect=${encodeURIComponent(explicitRedirect)}`
                    : '/login') as never
                )
              }
              style={styles.loginLinkBtn}
            >
              <Text style={styles.loginLinkText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </AuthCardShellMobile>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  sessionBox: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 6,
  },
  sessionHeading: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.emerald,
    textTransform: 'uppercase',
  },
  sessionCopy: { fontSize: 13, color: COLORS.inkSoft },
  sessionBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  sessionPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.gold,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  sessionPrimaryText: { color: COLORS.vault, fontSize: 12, fontWeight: '700' },
  sessionSwitchBtn: {
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  sessionSwitchText: { color: COLORS.inkSoft, fontSize: 12, fontWeight: '600' },
  formStack: { gap: 10 },
  label: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.inkSoft,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.mist,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: RADII.input,
    paddingHorizontal: 12,
  },
  input: { flex: 1, paddingVertical: 11, fontSize: 14, color: COLORS.ink },
  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  roleChip: {
    width: '48.5%',
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: COLORS.mist,
    alignItems: 'center',
  },
  roleChipActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  roleChipText: { fontSize: 12, fontWeight: '600', color: COLORS.inkSoft },
  roleChipTextActive: { color: COLORS.goldInk },
  twoCol: { flexDirection: 'row', gap: 10 },
  submitBtn: {
    marginTop: 10,
    minHeight: 48,
    backgroundColor: COLORS.gold,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: COLORS.vault, fontSize: 14, fontWeight: '700' },
  footerSwitch: {
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: { fontSize: 13, fontWeight: '500', color: COLORS.inkMuted },
  loginLinkBtn: {
    borderWidth: 1,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  loginLinkText: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink },
});
