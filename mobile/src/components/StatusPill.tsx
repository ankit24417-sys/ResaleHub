import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADII } from '@/theme/theme';

export type PillTone = 'emerald' | 'seal' | 'sapphire' | 'navy' | 'danger' | 'neutral';

interface StatusPillProps {
  label: string;
  tone?: PillTone;
}

const TONE_STYLES: Record<PillTone, { bg: string; border: string; text: string }> = {
  emerald: { bg: COLORS.emeraldSoft, border: '#6EE7B7', text: COLORS.emeraldDark },
  seal: { bg: COLORS.sealSoft, border: '#FCD34D', text: COLORS.seal },
  sapphire: { bg: COLORS.sapphireSoft, border: '#93C5FD', text: COLORS.sapphire },
  navy: { bg: COLORS.vault, border: 'rgba(251, 191, 36, 0.35)', text: COLORS.goldInk },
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
