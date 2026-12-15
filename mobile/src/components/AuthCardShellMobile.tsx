import React, { ReactNode } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { COLORS } from '@/theme/theme';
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
    padding: 16,
    paddingVertical: 32,
    minHeight: 560,
    justifyContent: 'center',
  },
  bgImg: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(7, 17, 42, 0.79)' },
  card: {
    position: 'relative',
    zIndex: 2,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  cardHeader: {
    backgroundColor: COLORS.vault,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.goldDim,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  subtitle: { fontSize: 13, color: COLORS.vaultMuted, marginTop: 4 },
  cardBody: { padding: 20 },
  errorBox: {
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 4,
    padding: 10,
    marginBottom: 14,
  },
  errorText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
});
