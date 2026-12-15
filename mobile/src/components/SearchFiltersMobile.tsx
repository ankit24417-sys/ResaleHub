import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SlidersHorizontal, Search, RotateCcw } from 'lucide-react-native';
import { CATEGORIES, COLORS, STATES } from '@/theme/theme';

export interface SearchFilterValues {
  search: string;
  category: string;
  brand: string;
  state: string;
  priceRange: string;
}

interface SearchFiltersMobileProps {
  filters: SearchFilterValues;
  isAuthenticated: boolean;
  totalCount: number;
  onChange: (next: SearchFilterValues) => void;
  onReset: () => void;
}

const BRANDS = ['All Brands', "Jersey Mike's", 'Anytime Fitness', 'AAMCO', 'Jan-Pro', 'Visiting Angels'];
const PRICE_RANGES = [
  { id: 'All Prices', label: 'All Asking Prices' },
  { id: 'under-1m', label: 'Under $1M' },
  { id: '1m-1.5m', label: '$1M – $1.5M' },
  { id: 'over-1.5m', label: 'Over $1.5M' },
];

export function SearchFiltersMobile({
  filters,
  isAuthenticated,
  totalCount,
  onChange,
  onReset,
}: SearchFiltersMobileProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={styles.iconBox}>
            <SlidersHorizontal size={15} color={COLORS.gold} />
          </View>
          <View>
            <Text style={styles.title}>FILTER CONFIDENTIAL RESALES</Text>
            <Text style={styles.subtitle}>
              Showing {totalCount} verified unit opportunities
            </Text>
          </View>
        </View>

        <TouchableOpacity onPress={onReset} style={styles.resetBtn}>
          <RotateCcw size={13} color={COLORS.inkSoft} />
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search size={15} color={COLORS.inkMuted} />
          <TextInput
            value={filters.search}
            onChangeText={(text) => onChange({ ...filters, search: text })}
            placeholder="e.g. QSR, Gym, Denver Metro, NC..."
            placeholderTextColor={COLORS.inkMuted}
            style={styles.searchInput}
          />
        </View>
        <TouchableOpacity
          onPress={() => setExpanded((p) => !p)}
          style={[styles.toggleBtn, expanded && styles.toggleBtnActive]}
        >
          <Text style={[styles.toggleText, expanded && styles.toggleTextActive]}>
            {expanded ? 'Hide Filters' : 'More Filters'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {CATEGORIES.map((cat) => {
          const active = filters.category === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => onChange({ ...filters, category: cat })}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {expanded ? (
        <View style={styles.extraFilters}>
          <Text style={styles.groupLabel}>LOCATION / STATE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
            {STATES.map((st) => (
              <TouchableOpacity
                key={st}
                onPress={() => onChange({ ...filters, state: st })}
                style={[styles.chipSmall, filters.state === st && styles.chipActive]}
              >
                <Text style={[styles.chipText, filters.state === st && styles.chipTextActive]}>{st}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.groupLabel}>BRAND CONCEPT</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
            {BRANDS.map((br) => (
              <TouchableOpacity
                key={br}
                onPress={() => onChange({ ...filters, brand: br })}
                style={[styles.chipSmall, filters.brand === br && styles.chipActive]}
              >
                <Text style={[styles.chipText, filters.brand === br && styles.chipTextActive]}>{br}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {isAuthenticated ? (
            <>
              <Text style={styles.groupLabel}>ASKING PRICE RANGE</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
                {PRICE_RANGES.map((pr) => (
                  <TouchableOpacity
                    key={pr.id}
                    onPress={() => onChange({ ...filters, priceRange: pr.id })}
                    style={[styles.chipSmall, filters.priceRange === pr.id && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, filters.priceRange === pr.id && styles.chipTextActive]}>
                      {pr.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.rule,
    padding: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.ruleMuted,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: COLORS.vault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 11.5, fontWeight: '800', color: COLORS.ink, letterSpacing: 0.6 },
  subtitle: { fontSize: 11, color: COLORS.inkMuted, marginTop: 1 },
  resetBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 6 },
  resetText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.mist,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingHorizontal: 10,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: COLORS.ink },
  toggleBtn: {
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 4,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  toggleBtnActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  toggleText: { fontSize: 11, fontWeight: '800', color: COLORS.inkSoft },
  toggleTextActive: { color: COLORS.gold },
  chipsScroll: { gap: 7, paddingVertical: 2 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  chipSmall: {
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipActive: { backgroundColor: COLORS.vault, borderColor: COLORS.vault },
  chipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
  chipTextActive: { color: COLORS.gold },
  extraFilters: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.ruleMuted, gap: 6 },
  groupLabel: { fontSize: 10, fontWeight: '800', color: COLORS.inkMuted, letterSpacing: 0.6, marginTop: 4 },
});
