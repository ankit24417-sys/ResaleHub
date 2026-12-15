import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { ShieldCheck, ArrowRight } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { COLORS } from '@/theme/theme';

const ROLES: { id: UserRole; label: string; desc: string }[] = [
  { id: 'buyer', label: 'Buyer', desc: 'Acquire cash-flowing franchise units' },
  { id: 'seller', label: 'Seller', desc: 'Confidential exit & LOI review' },
  { id: 'franchisor', label: 'Franchisor', desc: 'Corporate 5-stage transfer review' },
  { id: 'consultant', label: 'Consultant', desc: 'Co-Op M&A advisory referrals' },
];

export default function SignupScreen() {
  const { register } = useAuth();
  const [role, setRole] = useState<UserRole>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [liquidCapital, setLiquidCapital] = useState('250000');
  const [netWorth, setNetWorth] = useState('750000');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async () => {
    setError('');
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Full name, valid email, and password (min 6 chars) are required.');
      return;
    }

    setSubmitting(true);
    const result = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      company: company.trim(),
      phone: phone.trim(),
      liquidCapital: Number(liquidCapital) || 0,
      netWorth: Number(netWorth) || 0,
    });
    setSubmitting(false);

    if (!result.success) {
      setError(result.message || 'Registration failed.');
      return;
    }

    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.banner}>
          <View style={styles.badge}>
            <ShieldCheck size={14} color={COLORS.gold} />
            <Text style={styles.badgeText}>INSTITUTIONAL REGISTRATION</Text>
          </View>
          <Text style={styles.title}>Select Your M&A Role</Text>
          <Text style={styles.subtitle}>
            Your mobile workspace adapts directly to your transaction pipeline role.
          </Text>
        </View>

        <View style={styles.roleGrid}>
          {ROLES.map((item) => {
            const active = role === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setRole(item.id)}
                style={[styles.roleCard, active && styles.roleCardActive]}
              >
                <Text style={[styles.roleTitle, active && styles.roleTitleActive]}>
                  {item.label}
                </Text>
                <Text style={styles.roleDesc}>{item.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.card}>
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>FULL LEGAL NAME</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Alex Morgan"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="alex@capitalgroup.com"
            placeholderTextColor={COLORS.inkMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />

          <Text style={styles.label}>PASSWORD</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Minimum 6 characters"
            placeholderTextColor={COLORS.inkMuted}
            secureTextEntry
            style={styles.input}
          />

          <Text style={styles.label}>ENTITY / BRAND (OPTIONAL)</Text>
          <TextInput
            value={company}
            onChangeText={setCompany}
            placeholder="Apex Multi-Unit Partners"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.label}>PHONE (OPTIONAL)</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+1 (555) 234-5678"
            placeholderTextColor={COLORS.inkMuted}
            keyboardType="phone-pad"
            style={styles.input}
          />

          {role === 'buyer' ? (
            <View style={styles.rowInputs}>
              <View style={styles.halfCol}>
                <Text style={styles.label}>LIQUID CAPITAL ($)</Text>
                <TextInput
                  value={liquidCapital}
                  onChangeText={setLiquidCapital}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={styles.halfCol}>
                <Text style={styles.label}>NET WORTH ($)</Text>
                <TextInput
                  value={netWorth}
                  onChangeText={setNetWorth}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>
          ) : null}

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={submitting}
            onPress={handleSignup}
            style={[styles.primaryBtn, submitting && styles.disabledBtn]}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.primaryBtnText}>CREATE ACCOUNT</Text>
                <ArrowRight size={16} color="#FFFFFF" />
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.replace('/(auth)/login')}
            style={styles.switchBtn}
          >
            <Text style={styles.switchText}>
              Already registered? <Text style={styles.switchAccent}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.mist },
  container: { padding: 16, paddingBottom: 40 },
  banner: {
    backgroundColor: COLORS.vault,
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
  },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  badgeText: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  subtitle: { color: COLORS.vaultMuted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  roleCard: {
    width: '48.7%',
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 12,
  },
  roleCardActive: {
    borderColor: COLORS.emerald,
    backgroundColor: COLORS.emeraldSoft,
  },
  roleTitle: { fontSize: 13, fontWeight: '800', color: COLORS.ink },
  roleTitleActive: { color: COLORS.emeraldDark },
  roleDesc: { fontSize: 11, color: COLORS.inkMuted, marginTop: 3 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 16,
  },
  errorBox: { backgroundColor: COLORS.dangerSoft, borderRadius: 6, padding: 10, marginBottom: 10 },
  errorText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: 0.6,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: COLORS.mist,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.ink,
  },
  rowInputs: { flexDirection: 'row', gap: 10 },
  halfCol: { flex: 1 },
  primaryBtn: {
    marginTop: 20,
    backgroundColor: COLORS.emerald,
    borderRadius: 6,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', letterSpacing: 0.8 },
  switchBtn: { marginTop: 16, alignItems: 'center' },
  switchText: { fontSize: 13, color: COLORS.inkSoft },
  switchAccent: { color: COLORS.sapphire, fontWeight: '700' },
});
