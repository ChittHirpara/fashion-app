// Shoplon Expo - Search & Filter Screen (Triggered from ShoplonHeader & Discover Search Bar)

import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { SearchForm } from '../src/components/search/SearchForm';
import { ProductCard } from '../src/components/product/ProductCard';
import {
  ALL_CATALOG_PRODUCTS,
  DEMO_KIDS_PRODUCTS,
  Product,
} from '../src/data/products';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_CARD_WIDTH = (SCREEN_WIDTH - 44) / 2;

const TRENDING_QUERIES = [
  'Trench Coat',
  'Cashmere',
  'Zara Studio',
  'Satin Dress',
  'Leather Tote',
  'Sneakers',
  'Blazer',
  'Kids',
];

const CATEGORY_CHIPS = [
  { id: 'all', label: 'All' },
  { id: 'outerwear', label: 'Coats & Blazers' },
  { id: 'dresses', label: 'Dresses' },
  { id: 'knitwear', label: 'Knitwear' },
  { id: 'bags', label: 'Bags' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'jeans', label: 'Trousers' },
  { id: 'kids', label: 'Kids' },
];

export default function SearchScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Wool Trench',
    'Massimo Dutti',
    'Florentine Leather',
  ]);

  const masterPool = useMemo(() => {
    const seen = new Set<string>();
    const combined: Product[] = [];
    for (const p of [...ALL_CATALOG_PRODUCTS, ...DEMO_KIDS_PRODUCTS]) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        combined.push(p);
      }
    }
    return combined;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return masterPool.filter((p) => {
      const matchesCategory =
        selectedCategory === 'all' || p.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.brandName.toLowerCase().includes(q) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    });
  }, [masterPool, query, selectedCategory]);

  const recordSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [
      trimmed,
      ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
    ].slice(0, 6));
  };

  const handleSelectChip = (term: string) => {
    setQuery(term);
    recordSearch(term);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Luxury Search Header */}
      <View
        style={[
          styles.headerBar,
          {
            paddingTop: Math.max(insets.top, 12),
            borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAEAED',
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: isDark ? '#23232E' : '#F2F2F5' },
          ]}
        >
          <AppText style={[styles.backArrow, { color: colors.text }]}>←</AppText>
        </TouchableOpacity>

        <View style={styles.searchInputCol}>
          <SearchForm
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => recordSearch(query)}
            onFilterPress={() => {
              setQuery('');
              setSelectedCategory('all');
            }}
            autoFocus
            editable
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 32 },
        ]}
      >
        {/* Category Filter Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORY_CHIPS.map((chip) => {
            const isActive = selectedCategory === chip.id;
            return (
              <TouchableOpacity
                key={chip.id}
                activeOpacity={0.8}
                onPress={() => setSelectedCategory(chip.id)}
                style={[
                  styles.categoryPill,
                  {
                    backgroundColor: isActive ? colors.primary : 'transparent',
                    borderColor: isActive
                      ? 'transparent'
                      : isDark
                      ? 'rgba(255, 255, 255, 0.14)'
                      : '#E4E4E8',
                  },
                ]}
              >
                <AppText
                  style={[
                    styles.categoryPillText,
                    { color: isActive ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {chip.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Trending & Recent Queries when input is empty */}
        {query.trim().length === 0 && (
          <View style={styles.discoveryBlock}>
            {recentSearches.length > 0 && (
              <View style={styles.chipSection}>
                <View style={styles.sectionTitleRow}>
                  <AppText
                    style={[
                      styles.sectionOverline,
                      { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
                    ]}
                  >
                    RECENT SEARCHES
                  </AppText>
                  <TouchableOpacity onPress={() => setRecentSearches([])}>
                    <AppText style={[styles.clearText, { color: colors.primary }]}>
                      Clear
                    </AppText>
                  </TouchableOpacity>
                </View>

                <View style={styles.chipsWrap}>
                  {recentSearches.map((term) => (
                    <TouchableOpacity
                      key={term}
                      activeOpacity={0.75}
                      onPress={() => handleSelectChip(term)}
                      style={[
                        styles.queryChip,
                        {
                          backgroundColor: isDark ? '#1C1C25' : '#F4F4F6',
                          borderColor: isDark
                            ? 'rgba(255, 255, 255, 0.08)'
                            : '#E8E8EC',
                        },
                      ]}
                    >
                      <AppText style={[styles.queryChipText, { color: colors.text }]}>
                        {term}
                      </AppText>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.chipSection}>
              <AppText
                style={[
                  styles.sectionOverline,
                  { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
                ]}
              >
                TRENDING NOW
              </AppText>
              <View style={styles.chipsWrap}>
                {TRENDING_QUERIES.map((term) => (
                  <TouchableOpacity
                    key={term}
                    activeOpacity={0.75}
                    onPress={() => handleSelectChip(term)}
                    style={[
                      styles.queryChip,
                      {
                        backgroundColor: isDark
                          ? 'rgba(123, 97, 255, 0.12)'
                          : '#F3F0FF',
                        borderColor: isDark
                          ? 'rgba(123, 97, 255, 0.28)'
                          : '#DFD8FF',
                      },
                    ]}
                  >
                    <AppText
                      style={[styles.queryChipText, { color: colors.primary }]}
                    >
                      {`# ${term}`}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Results Header */}
        <View style={styles.resultsHeader}>
          <AppText style={[styles.resultsTitle, { color: colors.text }]}>
            {query.trim().length > 0
              ? `Results for "${query.trim()}"`
              : 'Curated Catalog'}
          </AppText>
          <AppText
            style={[
              styles.resultsCount,
              { color: isDark ? 'rgba(255, 255, 255, 0.55)' : '#737378' },
            ]}
          >
            {`${results.length} piece${results.length === 1 ? '' : 's'}`}
          </AppText>
        </View>

        {/* Results Grid or Empty State */}
        {results.length === 0 ? (
          <View style={styles.emptyBox}>
            <AppText style={[styles.emptyTitle, { color: colors.text }]}>
              No matching pieces found
            </AppText>
            <AppText
              style={[
                styles.emptySubtitle,
                { color: isDark ? 'rgba(255, 255, 255, 0.55)' : '#737378' },
              ]}
            >
              Try searching for a designer brand, fabric like cashmere or satin, or reset filters.
            </AppText>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
              style={[styles.resetBtn, { backgroundColor: colors.primary }]}
            >
              <AppText style={styles.resetBtnText}>RESET SEARCH</AppText>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.grid}>
            {results.map((product) => (
              <View key={product.id} style={styles.gridItem}>
                <ProductCard
                  product={product}
                  cardWidth={GRID_CARD_WIDTH}
                  onPress={() =>
                    router.push({
                      pathname: '/product-details',
                      params: { id: product.id },
                    })
                  }
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    gap: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 18,
    fontWeight: '700',
  },
  searchInputCol: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 12,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 12,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  discoveryBlock: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  chipSection: {
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionOverline: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  queryChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  queryChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  resultsTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    rowGap: 14,
  },
  gridItem: {
    width: GRID_CARD_WIDTH,
    alignItems: 'center',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 28,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  resetBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  resetBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
});
