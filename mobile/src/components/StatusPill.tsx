import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '@/theme/theme';

export type PillTone = 'emerald' | 'seal' | 'sapphire' | 'navy' | 'danger' | 'neutral';

interface StatusPillProps {
  label: string;
  tone?: PillTone;
}

const TONE_STYLES: Record<PillTone, { bg: string; border: string; text: string }> = {
  emerald: { bg: COLORS.emeraldSoft, border: '#6EE7B7', text: COLORS.emeraldDark },
  seal: { bg: COLORS.sealSoft, border: '#FCD34D', text: COLORS.seal },
  sapphire: { bg: COLORS.sapphireSoft, border: '#93C5FD', text: COLORS.sapphire },
  navy: { bg: COLORS.vault, border: COLORS.vaultRule, text: COLORS.gold },
  danger: { bg: COLORS.dangerSoft, border: '#FCA5A5', text: COLORS.danger },
  neutral: { bg: COLORS.stone, border: COLORS.rule, text: COLORS.inkSoft },
};

export function StatusPill({ label, tone = 'neutral' }: StatusPillProps) {
  const palette = TONE_STYLES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
