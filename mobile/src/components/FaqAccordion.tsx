import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { COLORS } from '@/theme/theme';

export interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <View style={styles.container}>
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <View key={item.q} style={idx > 0 ? styles.itemBorder : undefined}>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setOpenIdx(isOpen ? null : idx)}
              style={styles.trigger}
            >
              <Text style={styles.question}>{item.q}</Text>
              <ChevronDown
                size={18}
                color={COLORS.emerald}
                style={isOpen ? { transform: [{ rotate: '180deg' }] } : undefined}
              />
            </TouchableOpacity>
            {isOpen ? (
              <View style={styles.answerBox}>
                <Text style={styles.answer}>{item.a}</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  itemBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.rule,
  },
  trigger: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  question: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
    lineHeight: 20,
  },
  answerBox: {
    backgroundColor: COLORS.mist,
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
  },
  answer: {
    fontSize: 13.5,
    color: COLORS.inkSoft,
    lineHeight: 20,
  },
});
