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
import { COLORS } from '@/theme/theme';

export default function LoginPage() {
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const explicitRedirect =
    redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : null;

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
        subtitle="Continue to your workspace."
        error={error}
      >
        {isAuthenticated && user ? (
          <View style={styles.sessionBox}>
            <Text style={styles.sessionHeading}>ACTIVE SESSION DETECTED</Text>
            <Text style={styles.sessionCopy}>
              Signed in as <Text style={{ fontWeight: '800' }}>{user.name}</Text> ({user.role}).
            </Text>
            <View style={styles.sessionBtns}>
              <TouchableOpacity
                onPress={() =>
                  router.push((explicitRedirect || getWorkspaceHomeForRole(user.role)) as never)
                }
                style={styles.sessionPrimaryBtn}
              >
                <Text style={styles.sessionPrimaryText}>
                  OPEN {getWorkspaceLabelForRole(user.role).toUpperCase()}
                </Text>
                <ArrowRight size={14} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={logout} style={styles.sessionSwitchBtn}>
                <Text style={styles.sessionSwitchText}>SWITCH ACCOUNT</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        <View style={styles.formStack}>
          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <View style={styles.inputWrap}>
            <Mail size={16} color={COLORS.inkMuted} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Type your email address"
              placeholderTextColor={COLORS.inkMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>PASSWORD</Text>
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
                  onPress={() => Linking.openURL('mailto:advisory@resalehub.com')}
                  style={styles.forgotLink}
                >
                  advisory@resalehub.com
                </Text>{' '}
                or call +1 (800) 840-7372 for verified account recovery.
              </Text>
            </View>
          ) : null}

          <TouchableOpacity
            disabled={loading}
            onPress={handleSubmit}
            style={[styles.submitBtn, loading && { opacity: 0.6 }]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>LOGIN</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerSwitch}>
            <Text style={styles.footerLabel}>New to our platform?</Text>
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
              <Text style={styles.createBtnText}>CREATE ACCOUNT</Text>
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
    borderRadius: 4,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: 'rgba(4, 120, 87, 0.25)',
    gap: 8,
  },
  sessionHeading: { fontSize: 11, fontWeight: '800', color: COLORS.emerald, letterSpacing: 0.6 },
  sessionCopy: { fontSize: 12.5, color: COLORS.inkSoft },
  sessionBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  sessionPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.emerald,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 4,
  },
  sessionPrimaryText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  sessionSwitchBtn: {
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 4,
  },
  sessionSwitchText: { color: COLORS.inkSoft, fontSize: 11, fontWeight: '800' },
  formStack: { gap: 10 },
  label: { fontSize: 11, fontWeight: '800', color: COLORS.inkMuted, letterSpacing: 0.6, marginTop: 4 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingHorizontal: 12,
  },
  input: { flex: 1, paddingVertical: 11, fontSize: 14, color: COLORS.ink },
  forgotAlign: { alignSelf: 'flex-end', paddingVertical: 2 },
  forgotText: { fontSize: 12, fontWeight: '600', color: COLORS.inkMuted },
  forgotCard: {
    backgroundColor: '#EEF5F8',
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    padding: 10,
  },
  forgotCardText: { fontSize: 12, color: COLORS.inkSoft, lineHeight: 17 },
  forgotLink: { color: COLORS.emerald, fontWeight: '700' },
  submitBtn: {
    marginTop: 6,
    minHeight: 46,
    backgroundColor: COLORS.emerald,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800', letterSpacing: 1 },
  footerSwitch: {
    marginTop: 12,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: { fontSize: 12, fontWeight: '600', color: COLORS.inkMuted },
  createBtn: {
    borderWidth: 1,
    borderColor: COLORS.ink,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  createBtnText: { fontSize: 11, fontWeight: '800', color: COLORS.ink, letterSpacing: 0.6 },
});
