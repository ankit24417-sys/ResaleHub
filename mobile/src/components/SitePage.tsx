import React, { ReactNode, useRef } from 'react';
import { ScrollView, RefreshControl, View, StyleSheet, LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/theme';
import { WebNavbar } from './WebNavbar';
import { WebFooter } from './WebFooter';

export type ScrollViewRef = React.ComponentRef<typeof ScrollView>;

interface SitePageProps {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  includeFooter?: boolean;
  scrollRef?: React.RefObject<ScrollViewRef | null>;
  anchorOffsets?: React.MutableRefObject<Record<string, number>>;
}

export function registerAnchorOffset(
  offsetsRef: React.MutableRefObject<Record<string, number>> | undefined,
  key: string
) {
  return (e: LayoutChangeEvent) => {
    if (offsetsRef) {
      offsetsRef.current[key] = e.nativeEvent.layout.y;
    }
  };
}

export function SitePage({
  children,
  refreshing = false,
  onRefresh,
  includeFooter = true,
  scrollRef,
  anchorOffsets,
}: SitePageProps) {
  const internalScrollRef = useRef<ScrollViewRef>(null);
  const activeScroll = scrollRef || internalScrollRef;

  const handleAnchorScroll = (anchor: string) => {
    if (anchor === 'footer-contact') {
      activeScroll.current?.scrollToEnd({ animated: true });
      return;
    }
    const y = anchorOffsets?.current[anchor];
    if (typeof y === 'number') {
      activeScroll.current?.scrollTo({ y, animated: true });
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <WebNavbar onScrollToAnchor={handleAnchorScroll} />
      <ScrollView
        ref={activeScroll}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.emerald}
            />
          ) : undefined
        }
      >
        <View style={styles.main}>{children}</View>
        {includeFooter ? <WebFooter /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.vault },
  scroll: { flex: 1, backgroundColor: COLORS.mist },
  content: { flexGrow: 1 },
  main: { flexGrow: 1 },
});
