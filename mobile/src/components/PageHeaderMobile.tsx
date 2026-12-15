import React, { ReactNode } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { COLORS } from '@/theme/theme';
import { resolveMobileImageSource } from '@/lib/assetsMap';

interface PageHeaderMobileProps {
  title: string;
  highlightWord?: string;
  subtitle: string;
  bgImageUrl?: string;
  children?: ReactNode;
}

export function PageHeaderMobile({
  title,
  highlightWord,
  subtitle,
  bgImageUrl = '/assets/images/hero-boardroom-default.jpg',
  children,
}: PageHeaderMobileProps) {
  return (
    <View style={styles.container}>
      <Image
        source={resolveMobileImageSource(bgImageUrl)}
        style={styles.bgImg}
        resizeMode="cover"
      />
      <View style={styles.scrim} />
      <View style={styles.inner}>
        <Text style={styles.title}>
          {title}{' '}
          {highlightWord ? <Text style={styles.highlight}>{highlightWord}</Text> : null}
        </Text>
        <View style={styles.goldBar} />
        <Text style={styles.subtitle}>{subtitle}</Text>
        {children ? <View style={styles.actionsWrap}>{children}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: COLORS.vault,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.goldDim,
    minHeight: 370,
    justifyContent: 'center',
    overflow: 'hidden',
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
    backgroundColor: 'rgba(7, 17, 42, 0.79)',
  },
  inner: {
    position: 'relative',
    zIndex: 2,
    paddingHorizontal: 18,
    paddingVertical: 44,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    textAlign: 'center',
    letterSpacing: -0.5,
    lineHeight: 33,
  },
  highlight: {
    color: COLORS.gold,
  },
  goldBar: {
    width: 56,
    height: 2,
    backgroundColor: COLORS.gold,
    marginTop: 18,
  },
  subtitle: {
    marginTop: 16,
    fontSize: 14,
    color: '#EDF4FA',
    textAlign: 'center',
    lineHeight: 21,
  },
  actionsWrap: {
    marginTop: 24,
    width: '100%',
    gap: 10,
  },
});
