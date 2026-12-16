import React, { ReactNode } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { COLORS, RADII } from '@/theme/theme';
import { resolveMobileImageSource } from '@/lib/assetsMap';

interface AuthCardShellMobileProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  children: ReactNode;
}

export function AuthCardShellMobile({
  title,
  subtitle,
  error,
  children,
}: AuthCardShellMobileProps) {
  return (
    <View style={styles.container}>
      <Image
        source={resolveMobileImageSource('/assets/images/hero-corporate-towers.jpg')}
        style={styles.bgImg}
        resizeMode="cover"
      />
      <View style={styles.scrim} />
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.eyebrow}>Encrypted Credential Desk</Text>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <View style={styles.cardBody}>
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: COLORS.vault,
    padding: 18,
    paddingVertical: 36,
    minHeight: 580,
    justifyContent: 'center',
  },
  bgImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
  },
  card: {
    position: 'relative',
    zIndex: 2,
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  cardHeader: {
    backgroundColor: COLORS.vault,
    paddingHorizontal: 22,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  eyebrow: {
    color: COLORS.goldInk,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  title: {
    fontSize: 23,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 13.5,
    color: '#94A3B8',
    marginTop: 5,
    lineHeight: 19,
  },
  cardBody: {
    padding: 22,
  },
  errorBox: {
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
