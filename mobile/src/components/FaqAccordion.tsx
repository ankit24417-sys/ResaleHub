import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Plus, X } from 'lucide-react-native';
import { COLORS, RADII } from '@/theme/theme';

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
              <View style={styles.iconWrap}>
                {isOpen ? (
                  <X size={18} color={COLORS.seal} />
                ) : (
                  <Plus size={18} color={COLORS.seal} />
                )}
              </View>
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
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  itemBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.rule,
  },
  trigger: {
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 14,
  },
  question: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '600',
    color: COLORS.ink,
    lineHeight: 22,
  },
  iconWrap: {
    paddingTop: 2,
  },
  answerBox: {
    backgroundColor: COLORS.mist,
    paddingHorizontal: 18,
    paddingBottom: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
  },
  answer: {
    fontSize: 14,
    color: COLORS.inkSoft,
    lineHeight: 21,
  },
});
