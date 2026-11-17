import React, { useState, useEffect, useCallback, useRef } from 'react';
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
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AlertCircle,
  Clock,
  Filter,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react-native';

import { ShopHeader } from '../../src/components/shop/ShopHeader';
import { ProductCard } from '../../src/components/shop/ProductCard';
import { FilterModal } from '../../src/components/shop/FilterModal';
import { ProductSkeletonGrid } from '../../src/components/shop/ProductSkeleton';
import { productService } from '../../src/services/productService';
import {
  CategoryItem,
  Product,
  ProductCategory,
  ProductFilterParams,
} from '../../src/types/shop';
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

const RECENT_SEARCHES_KEY = '@rewear_recent_searches_v1';

const DEFAULT_CATEGORY_TABS: { key: ProductCategory; label: string }[] = [
  { key: 'all', label: 'ALL' },
  { key: 'new-arrivals', label: 'NEW ARRIVALS' },
  { key: 'clothing', label: 'CLOTHING' },
  { key: 'shoes', label: 'SHOES' },
  { key: 'accessories', label: 'ACCESSORIES' },
];

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    category?: string;
    subcategory?: string;
    search?: string;
    gender?: string;
  }>();

  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>(
    (params.category as ProductCategory) || 'all'
  );
  const [activeSubcategory, setActiveSubcategory] = useState<string>(
    params.subcategory || ''
  );
  const [searchQuery, setSearchQuery] = useState(params.search || '');
  const [debouncedSearch, setDebouncedSearch] = useState(params.search || '');
  const [isSearchActive, setIsSearchActive] = useState(Boolean(params.search));
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [searchSuggestions] = useState<string[]>([
    'Blazer',
    'Cashmere',
    'Trousers',
    'Loafers',
    'Silk Shirt',
  ]);

  // Filters & Sorting state
  const [filters, setFilters] = useState<ProductFilterParams>({
    sort: 'newest',
    gender: (params.gender as any) || undefined,
  });
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Pagination & Loading
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debounceTimeout = useRef<any>(null);

  // Load recent searches from AsyncStorage
  useEffect(() => {
    async function loadRecentSearches() {
      try {
        const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
        if (stored) {
          setRecentSearches(JSON.parse(stored));
        }
      } catch (e) {
        console.warn('Error reading recent searches:', e);
      }
    }
    loadRecentSearches();
  }, []);

  // Save recent search
  const saveRecentSearch = async (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    try {
      const updated = [
        trimmed,
        ...recentSearches.filter((s) => s.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 5);
      setRecentSearches(updated);
      await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Error saving recent search:', e);
    }
  };

  const clearRecentSearches = async () => {
    try {
      setRecentSearches([]);
      await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch (e) {
      console.warn('Error clearing recent searches:', e);
    }
  };

  // Fetch Categories with live counts from backend
  useEffect(() => {
    async function fetchCategoryTree() {
      try {
        const catTree = await productService.getCategories();
        if (catTree && catTree.length > 0) {
          setCategories(catTree);
        }
      } catch (e) {
        console.warn('Error fetching category tree:', e);
      }
    }
    fetchCategoryTree();
  }, []);

  // Handle Debounced Search Input
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    debounceTimeout.current = setTimeout(() => {
      setDebouncedSearch(text.trim());
      if (text.trim().length > 0) {
        saveRecentSearch(text.trim());
      }
    }, 350);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setDebouncedSearch('');
  };

  // Fetch Products from Backend
  const fetchProducts = useCallback(
    async (targetPage = 1, append = false) => {
      try {
        if (targetPage === 1) {
          setIsLoading(true);
          setError(null);
        } else {
          setIsLoadingMore(true);
        }

        const queryParams: ProductFilterParams = {
          category: activeCategory !== 'all' ? activeCategory : undefined,
          subcategory: activeSubcategory ? activeSubcategory : undefined,
          search: debouncedSearch || undefined,
          gender: filters.gender,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          size: filters.size,
          color: filters.color,
          inStock: filters.inStock,
          sort: filters.sort || 'newest',
          page: targetPage,
          limit: 12,
        };

        const res = await productService.getProducts(queryParams);

        if (append) {
          setProducts((prev) => [...prev, ...res.products]);
        } else {
          setProducts(res.products);
        }

        setPage(res.page);
        setTotalPages(res.totalPages);
        setTotalCount(res.total);
      } catch (err: any) {
        console.warn('Error loading products:', err);
        setError(err.message || 'Unable to retrieve atelier catalog.');
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        setIsRefreshing(false);
      }
    },
    [activeCategory, activeSubcategory, debouncedSearch, filters]
  );

  // Trigger query on filter or tab change
  useEffect(() => {
    fetchProducts(1, false);
  }, [fetchProducts]);

  // Pull to refresh handler
  const onRefresh = () => {
    setIsRefreshing(true);
    fetchProducts(1, false);
  };

  // Infinite scroll pagination handler
  const handleLoadMore = () => {
    if (!isLoading && !isLoadingMore && page < totalPages) {
      fetchProducts(page + 1, true);
    }
  };

  // Active subcategories based on current category selection
  const currentCategoryObj = categories.find((c) => c.slug === activeCategory);
  const currentSubcategories = currentCategoryObj?.subcategories || [];

  // Active filter count (excluding defaults)
  const activeFiltersCount = [
    Boolean(filters.gender && filters.gender !== 'all'),
    Boolean(filters.subcategory),
    Boolean(filters.minPrice !== undefined || filters.maxPrice !== undefined),
    Boolean(filters.size),
    Boolean(filters.color),
    Boolean(filters.inStock),
    Boolean(filters.sort && filters.sort !== 'newest'),
  ].filter(Boolean).length;

  const handleApplyFilters = (newFilters: ProductFilterParams) => {
    setFilters(newFilters);
    if (newFilters.subcategory) {
      setActiveSubcategory(newFilters.subcategory);
    }
  };

  const handleResetAllFilters = () => {
    setFilters({ sort: 'newest' });
    setActiveCategory('all');
    setActiveSubcategory('');
    clearSearch();
  };

  return (
    <View style={styles.container}>
      <ShopHeader
        title={
          activeCategory === 'all'
            ? 'CATALOG'
            : activeCategory.toUpperCase().replace('-', ' ')
        }
        showSearch={false}
      />

      {/* Persistent Search Bar Strip */}
      <View style={styles.searchBarContainer}>
        <View style={styles.searchInputWrapper}>
          <Search size={18} color={colors.shopSecondaryText} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search silhouettes, materials, colors..."
            placeholderTextColor={colors.shopSecondaryText}
            value={searchQuery}
            onChangeText={handleSearchChange}
            onFocus={() => setIsSearchActive(true)}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={clearSearch}
              style={styles.clearSearchButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <X size={16} color={colors.shopPrimaryText} />
            </Pressable>
          )}
        </View>

        {/* Filter Trigger Button with Active Counter Badge */}
        <Pressable
          style={[styles.filterButton, activeFiltersCount > 0 && styles.filterButtonActive]}
          onPress={() => setFilterModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Open catalog filters"
        >
          <Filter size={18} color={colors.shopPrimaryText} strokeWidth={1.8} />
          {activeFiltersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Recent Searches & Suggestions (Shown when search focused or typed) */}
      {isSearchActive && searchQuery.length > 0 && (
        <View style={styles.searchDropdown}>
          {recentSearches.length > 0 && (
            <View style={styles.recentSection}>
              <View style={styles.dropdownHeaderRow}>
                <Text style={styles.dropdownSectionTitle}>RECENT SEARCHES</Text>
                <Pressable onPress={clearRecentSearches}>
                  <Text style={styles.clearRecentText}>Clear</Text>
                </Pressable>
              </View>
              <View style={styles.recentChipsWrap}>
                {recentSearches.map((term, idx) => (
                  <Pressable
                    key={idx}
                    style={styles.recentChip}
                    onPress={() => {
                      setSearchQuery(term);
                      setDebouncedSearch(term);
                      setIsSearchActive(false);
                    }}
                  >
                    <Clock size={11} color={colors.shopSecondaryText} />
                    <Text style={styles.recentChipText}>{term}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          <View style={styles.suggestionsSection}>
            <Text style={styles.dropdownSectionTitle}>POPULAR SEARCHES</Text>
            <View style={styles.recentChipsWrap}>
              {searchSuggestions.map((term, idx) => (
                <Pressable
                  key={idx}
                  style={styles.suggestionChip}
                  onPress={() => {
                    setSearchQuery(term);
                    setDebouncedSearch(term);
                    setIsSearchActive(false);
                  }}
                >
                  <Sparkles size={11} color={colors.accentDark} />
                  <Text style={styles.suggestionChipText}>{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* Category Tabs Strip */}
      <View style={styles.categoryTabsWrapper}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={DEFAULT_CATEGORY_TABS}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.categoryTabsList}
          renderItem={({ item }) => {
            const isSelected = activeCategory === item.key;
            // Lookup count if available
            const categoryMeta = categories.find((c) => c.slug === item.key);
            const count = categoryMeta?.count;

            return (
              <Pressable
                style={[
                  styles.categoryTab,
                  isSelected && styles.categoryTabSelected,
                ]}
                onPress={() => {
                  setActiveCategory(item.key);
                  setActiveSubcategory('');
                }}
              >
                <Text
                  style={[
                    styles.categoryTabText,
                    isSelected && styles.categoryTabTextSelected,
                  ]}
                >
                  {item.label} {count !== undefined && count > 0 ? `(${count})` : ''}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Subcategory Pills Strip (When selected category has subcategories) */}
      {currentSubcategories.length > 0 && (
        <View style={styles.subcategoriesWrapper}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[{ id: 'all-sub', name: 'All', slug: '' }, ...currentSubcategories]}
            keyExtractor={(item) => item.slug || 'all'}
            contentContainerStyle={styles.subcategoriesList}
            renderItem={({ item }) => {
              const isSelected = activeSubcategory === item.slug;
              return (
                <Pressable
                  style={[
                    styles.subcatPill,
                    isSelected && styles.subcatPillSelected,
                  ]}
                  onPress={() => setActiveSubcategory(item.slug)}
                >
                  <Text
                    style={[
                      styles.subcatPillText,
                      isSelected && styles.subcatPillTextSelected,
                    ]}
                  >
                    {item.name} {item.count ? `(${item.count})` : ''}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>
      )}

      {/* Main Product Catalog Grid */}
      {isLoading ? (
        <ProductSkeletonGrid count={6} />
      ) : error ? (
        <View style={styles.centerErrorContainer}>
          <AlertCircle size={36} color={colors.accentDark} />
          <Text style={styles.errorTitle}>Unable to Load Pieces</Text>
          <Text style={styles.errorSubtitle}>{error}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => fetchProducts(1, false)}
          >
            <RotateCcw size={14} color={colors.white} />
            <Text style={styles.retryButtonText}>RETRY</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id || item._id || item.slug || Math.random().toString()}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={[
            styles.listContainer,
            { paddingBottom: insets.bottom + 80 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor={colors.shopPrimaryText}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            <View style={styles.resultsHeaderRow}>
              <Text style={styles.resultsCountText}>
                {totalCount} {totalCount === 1 ? 'PIECE' : 'PIECES'} DISCOVERED
              </Text>
              {(debouncedSearch || activeFiltersCount > 0 || activeSubcategory) && (
                <Pressable onPress={handleResetAllFilters}>
                  <Text style={styles.clearAllLink}>CLEAR ALL</Text>
                </Pressable>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <ProductCard product={item} width={CARD_WIDTH} />
          )}
          ListFooterComponent={
            isLoadingMore ? (
              <View style={styles.loadMoreContainer}>
                <Text style={styles.loadMoreText}>LOADING ATELIER ARCHIVE...</Text>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>No Silhouettes Found</Text>
              <Text style={styles.emptySubtitle}>
                {debouncedSearch
                  ? `No editorial pieces matched "${debouncedSearch}". Try broadening your search or adjusting filters.`
                  : 'No pieces currently match your selected filters in this collection.'}
              </Text>
              <Pressable
                style={styles.emptyResetButton}
                onPress={handleResetAllFilters}
              >
                <Text style={styles.emptyResetText}>RESET ALL FILTERS</Text>
              </Pressable>
            </View>
          }
        />
      )}

      {/* Filter & Sorting Bottom Sheet Modal */}
      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onApply={handleApplyFilters}
        initialFilters={filters}
        categories={categories}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.shopBackground,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    backgroundColor: colors.shopBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    gap: 8,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopSecondaryBackground,
    height: 42,
    borderRadius: 2,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.shopPrimaryText,
    paddingVertical: 0,
  },
  clearSearchButton: {
    padding: 4,
  },
  filterButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.shopBorder,
    backgroundColor: colors.white,
    position: 'relative',
  },
  filterButtonActive: {
    borderColor: colors.shopPrimaryText,
    backgroundColor: '#F7F7F7',
  },
  filterBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.shopPrimaryText,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  filterBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
  },
  searchDropdown: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  recentSection: {
    gap: 6,
  },
  dropdownHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  dropdownSectionTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  clearRecentText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.accentDark,
  },
  recentChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.shopSecondaryBackground,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.shopBorder,
  },
  recentChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopPrimaryText,
  },
  suggestionsSection: {
    gap: 6,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#FAF7F2',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#E8DFD3',
  },
  suggestionChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.accentDark,
  },
  categoryTabsWrapper: {
    backgroundColor: colors.shopBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  categoryTabsList: {
    paddingHorizontal: spacing.lg,
    gap: 20,
    height: 44,
    alignItems: 'center',
  },
  categoryTab: {
    height: 44,
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  categoryTabSelected: {
    borderBottomColor: colors.shopPrimaryText,
  },
  categoryTabText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  categoryTabTextSelected: {
    color: colors.shopPrimaryText,
  },
  subcategoriesWrapper: {
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    paddingVertical: 8,
  },
  subcategoriesList: {
    paddingHorizontal: spacing.lg,
    gap: 8,
    alignItems: 'center',
  },
  subcatPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: colors.white,
  },
  subcatPillSelected: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  subcatPillText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopPrimaryText,
  },
  subcatPillTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },
  resultsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    marginBottom: spacing.xs,
  },
  resultsCountText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  clearAllLink: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wider,
    textDecorationLine: 'underline',
  },
  listContainer: {
    paddingHorizontal: spacing.lg,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  loadMoreContainer: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  loadMoreText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.shopPrimaryText,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  emptyResetButton: {
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.shopPrimaryText,
  },
  emptyResetText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  centerErrorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: 10,
    marginTop: 60,
  },
  errorTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.shopPrimaryText,
  },
  errorSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.shopPrimaryText,
  },
  retryButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
