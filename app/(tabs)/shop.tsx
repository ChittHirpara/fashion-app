import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { ShopHeader } from '../../src/components/shop/ShopHeader';
import { ProductCard } from '../../src/components/shop/ProductCard';
import { PRODUCTS_CATALOG } from '../../src/data/shopData';
import { Product, ProductCategory } from '../../src/types/shop';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  spacing,
} from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - spacing.lg * 2 - CARD_GAP) / 2;

const CATEGORY_TABS: { key: ProductCategory; label: string }[] = [
  { key: 'all', label: 'ALL' },
  { key: 'women', label: 'WOMEN' },
  { key: 'men', label: 'MEN' },
  { key: 'shoes', label: 'SHOES' },
  { key: 'accessories', label: 'ACCESSORIES' },
  { key: 'new-arrivals', label: 'NEW' },
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export default function ShopScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    category?: string;
    collection?: string;
    search?: string;
  }>();

  const [activeCategory, setActiveCategory] = useState<ProductCategory>(
    (params.category as ProductCategory) || 'all'
  );
  const [activeCollection, setActiveCollection] = useState<string | null>(
    params.collection || null
  );
  const [searchQuery, setSearchQuery] = useState(params.search || '');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  };

  const filteredProducts = useMemo(() => {
    let list = [...PRODUCTS_CATALOG];

    // Filter by category
    if (activeCategory === 'new-arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (activeCategory !== 'all') {
      list = list.filter((p) => p.category === activeCategory);
    }

    // Filter by collection
    if (activeCollection) {
      list = list.filter((p) => p.collection === activeCollection);
    }

    // Filter by search query
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.collection.toLowerCase().includes(q) ||
          (p.composition && p.composition.toLowerCase().includes(q))
      );
    }

    // Sort
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      list.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    }

    return list;
  }, [activeCategory, activeCollection, searchQuery, sortBy]);

  const renderHeader = () => (
    <View style={styles.filterSection}>
      {/* Search Input Bar */}
      <View style={styles.searchBar}>
        <Search size={16} color={colors.shopSecondaryText} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search collections, fabrics, cuts..."
          placeholderTextColor={colors.shopSecondaryText}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
            <X size={16} color={colors.shopSecondaryText} />
          </Pressable>
        )}
      </View>

      {/* Active Collection Filter Pill */}
      {activeCollection && (
        <View style={styles.activeFilterRow}>
          <Text style={styles.activeFilterLabel}>COLLECTION:</Text>
          <View style={styles.activeFilterPill}>
            <Text style={styles.activeFilterPillText}>{activeCollection}</Text>
            <Pressable onPress={() => setActiveCollection(null)} hitSlop={8}>
              <X size={12} color={colors.white} style={{ marginLeft: 4 }} />
            </Pressable>
          </View>
        </View>
      )}

      {/* Category Filter Tabs */}
      <View style={styles.categoryTabsWrap}>
        <FlatList
          horizontal
          data={CATEGORY_TABS}
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryTabsContent}
          renderItem={({ item }) => {
            const isActive = activeCategory === item.key;
            return (
              <Pressable
                style={[styles.categoryTab, isActive && styles.categoryTabActive]}
                onPress={() => {
                  setActiveCategory(item.key);
                  setActiveCollection(null);
                }}
              >
                <Text
                  style={[
                    styles.categoryTabText,
                    isActive && styles.categoryTabTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Results Count & Quick Sort Indicator */}
      <View style={styles.countAndSortBar}>
        <Text style={styles.countText}>
          {filteredProducts.length} {filteredProducts.length === 1 ? 'ITEM' : 'ITEMS'}
        </Text>

        <View style={styles.sortOptionsRow}>
          <Pressable
            style={[styles.sortButton, sortBy === 'featured' && styles.sortButtonActive]}
            onPress={() => setSortBy('featured')}
          >
            <Text
              style={[
                styles.sortButtonText,
                sortBy === 'featured' && styles.sortButtonTextActive,
              ]}
            >
              FEATURED
            </Text>
          </Pressable>

          <Pressable
            style={[styles.sortButton, sortBy === 'newest' && styles.sortButtonActive]}
            onPress={() => setSortBy('newest')}
          >
            <Text
              style={[
                styles.sortButtonText,
                sortBy === 'newest' && styles.sortButtonTextActive,
              ]}
            >
              NEW
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.sortButton,
              (sortBy === 'price-asc' || sortBy === 'price-desc') &&
                styles.sortButtonActive,
            ]}
            onPress={() =>
              setSortBy(sortBy === 'price-asc' ? 'price-desc' : 'price-asc')
            }
          >
            <Text
              style={[
                styles.sortButtonText,
                (sortBy === 'price-asc' || sortBy === 'price-desc') &&
                  styles.sortButtonTextActive,
              ]}
            >
              PRICE {sortBy === 'price-asc' ? '↑' : sortBy === 'price-desc' ? '↓' : ''}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>NO PIECES FOUND</Text>
      <Text style={styles.emptySubtitle}>
        We couldn’t find any garments matching your current filters or search term.
      </Text>
      <Pressable
        style={styles.clearFilterButton}
        onPress={() => {
          setActiveCategory('all');
          setActiveCollection(null);
          setSearchQuery('');
        }}
      >
        <Text style={styles.clearFilterButtonText}>VIEW ENTIRE CATALOG</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.container}>
      <ShopHeader title="COLLECTIONS" />

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        columnWrapperStyle={
          filteredProducts.length > 0 ? styles.columnWrapper : undefined
        }
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        renderItem={({ item, index }) => (
          <Animated.View
            entering={FadeInDown.delay(index * 30).duration(250)}
            style={{ width: CARD_WIDTH }}
          >
            <ProductCard product={item} width={CARD_WIDTH} />
          </Animated.View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.shopAccent}
            colors={[colors.shopAccent]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.shopBackground,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    flexGrow: 1,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  filterSection: {
    paddingBottom: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopSecondaryBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    paddingHorizontal: spacing.md,
    height: 42,
    marginVertical: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    paddingVertical: 0,
  },
  activeFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.xs,
    gap: 8,
  },
  activeFilterLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
  activeFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  activeFilterPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  categoryTabsWrap: {
    marginHorizontal: -spacing.lg,
    marginVertical: spacing.sm,
  },
  categoryTabsContent: {
    paddingHorizontal: spacing.lg,
    gap: 6,
  },
  categoryTab: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  categoryTabActive: {
    borderBottomColor: colors.shopPrimaryText,
    borderBottomWidth: 2,
  },
  categoryTabText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  categoryTabTextActive: {
    color: colors.shopPrimaryText,
    fontFamily: fonts.sans.bold,
  },
  countAndSortBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.shopBorder,
    marginBottom: spacing.md,
  },
  countText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  sortOptionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  sortButtonActive: {
    backgroundColor: colors.shopSecondaryBackground,
  },
  sortButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
  sortButtonTextActive: {
    color: colors.shopPrimaryText,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 20,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  clearFilterButton: {
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  clearFilterButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
