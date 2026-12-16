import React, { ReactNode } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { COLORS, RADII } from '@/theme/theme';
import { resolveMobileImageSource } from '@/lib/assetsMap';

interface PageHeaderMobileProps {
  eyebrow?: string;
  title: string;
  highlightWord?: string;
  subtitle: string;
  bgImageUrl?: string;
  children?: ReactNode;
}

export function PageHeaderMobile({
  eyebrow,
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
        {eyebrow ? (
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrowText}>{eyebrow}</Text>
          </View>
        ) : null}

        <Text style={styles.title}>
          {title}{' '}
          {highlightWord ? <Text style={styles.highlight}>{highlightWord}</Text> : null}
        </Text>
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
    minHeight: 340,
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
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
  },
  inner: {
    position: 'relative',
    zIndex: 2,
    paddingHorizontal: 18,
    paddingVertical: 40,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  eyebrowText: {
    color: COLORS.goldInk,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 31,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.7,
    lineHeight: 36,
  },
  highlight: {
    color: COLORS.goldBright,
  },
  subtitle: {
    marginTop: 14,
    fontSize: 14.5,
    color: '#CBD5E1',
    lineHeight: 22,
  },
  actionsWrap: {
    marginTop: 22,
    width: '100%',
    gap: 10,
  },
});
