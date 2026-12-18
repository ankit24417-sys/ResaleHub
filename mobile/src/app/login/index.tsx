import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Mail, Lock, ArrowRight } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { SitePage } from '@/components/SitePage';
import { AuthCardShellMobile } from '@/components/AuthCardShellMobile';
import { getWorkspaceHomeForRole, getWorkspaceLabelForRole } from '@/components/WebNavbar';
import { sanitizeInternalRedirect } from '@/lib/redirect';
import { COLORS, RADII } from '@/theme/theme';

export default function LoginPage() {
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const sanitizedRedirect = sanitizeInternalRedirect(redirect, '');
  const explicitRedirect = sanitizedRedirect || null;

  const { user, isAuthenticated, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    const res = await login(email.trim(), password);
    setLoading(false);

    if (res.success) {
      router.replace((explicitRedirect || getWorkspaceHomeForRole(res.user?.role)) as never);
    } else {
      setError(res.message || 'Invalid email or password.');
    }
  };

  return (
    <SitePage>
      <AuthCardShellMobile
        title="Welcome back"
        subtitle="Sign in to unlock Virtual Data Rooms, NDA execution, and your workspace."
        error={error}
      >
        {isAuthenticated && user ? (
          <View style={styles.sessionBox}>
            <Text style={styles.sessionHeading}>Active Session Detected</Text>
            <Text style={styles.sessionCopy}>
              Signed in as <Text style={{ fontWeight: '700' }}>{user.name}</Text> ({user.role}).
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
              placeholder="Type your password"
              placeholderTextColor={COLORS.inkMuted}
              secureTextEntry
              style={styles.input}
            />
          </View>

          <TouchableOpacity
            onPress={() => setShowForgotHelp((p) => !p)}
            style={styles.forgotAlign}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          {showForgotHelp ? (
            <View style={styles.forgotCard}>
              <Text style={styles.forgotCardText}>
                Need a password reset? Email{' '}
                <Text
                  onPress={() => Linking.openURL('mailto:advisor@resalehub.com')}
                  style={styles.forgotLink}
                >
                  advisor@resalehub.com
                </Text>{' '}
                or call +1 (888) 840-7372 for verified account recovery.
              </Text>
            </View>
          ) : null}

          <TouchableOpacity
            disabled={loading}
            onPress={handleSubmit}
            style={[styles.submitBtn, loading && { opacity: 0.6 }]}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.vault} />
            ) : (
              <Text style={styles.submitText}>Login</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerSwitch}>
            <Text style={styles.footerLabel}>New to ResaleHub?</Text>
            <TouchableOpacity
              onPress={() =>
                router.push(
                  (explicitRedirect
                    ? `/signup?redirect=${encodeURIComponent(explicitRedirect)}`
                    : '/signup') as never
                )
              }
              style={styles.createBtn}
            >
              <Text style={styles.createBtnText}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </AuthCardShellMobile>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  sessionBox: {
    marginBottom: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 8,
  },
  sessionHeading: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.emerald,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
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
  input: { flex: 1, paddingVertical: 12, fontSize: 14, color: COLORS.ink },
  forgotAlign: { alignSelf: 'flex-end', paddingVertical: 2 },
  forgotText: { fontSize: 12.5, fontWeight: '600', color: COLORS.inkMuted },
  forgotCard: {
    backgroundColor: COLORS.stone,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 14,
    padding: 12,
  },
  forgotCardText: { fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 18 },
  forgotLink: { color: COLORS.seal, fontWeight: '700' },
  submitBtn: {
    marginTop: 8,
    minHeight: 48,
    backgroundColor: COLORS.gold,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: COLORS.vault, fontSize: 14, fontWeight: '700' },
  footerSwitch: {
    marginTop: 14,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: { fontSize: 13, fontWeight: '500', color: COLORS.inkMuted },
  createBtn: {
    borderWidth: 1,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  createBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink },
});
