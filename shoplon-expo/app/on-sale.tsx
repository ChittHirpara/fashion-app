// Shoplon Expo - High-Fashion Catalog & Curated "On Sale" / "New In" Experience
// Target for promotional banners, category pills, and Discover subcategories
// Enhanced with Luxury Editorial Imagery, Real-time Filters, Sorting, and Grid Toggle

import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { useCart } from '../src/context/CartContext';
import { AppText } from '../src/components/AppText';
import { ProductCard } from '../src/components/product/ProductCard';
import { BagIcon } from '../src/components/icons/NavIcons';
import {
  ALL_CATALOG_PRODUCTS,
  DEMO_KIDS_PRODUCTS,
  Product,
} from '../src/data/products';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const FILTER_TABS = [
  { id: 'all', label: 'All Items' },
  { id: 'new-in', label: 'New In' },
  { id: 'outerwear', label: 'Coats & Jackets' },
  { id: 'dresses', label: 'Dresses' },
  { id: 'knitwear', label: 'Knitwear' },
  { id: 'jeans', label: 'Trousers & Denim' },
  { id: 'bags', label: 'Bags' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'kids', label: 'Kids' },
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export default function OnSaleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { totalItems } = useCart();

  const params = useLocalSearchParams<{
    title?: string;
    category?: string;
    brand?: string;
  }>();

  // Selected filter tab (defaulting to param if present)
  const initialCategory = params.category || (params.title?.toLowerCase().includes('new') ? 'new-in' : 'all');
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isSingleColumn, setIsSingleColumn] = useState<boolean>(false);

  useEffect(() => {
    const nextCat = params.category || (params.title?.toLowerCase().includes('new') ? 'new-in' : 'all');
    setActiveCategory(nextCat);
  }, [params.category, params.title]);

  // Dynamic Page Title
  const displayTitle = useMemo(() => {
    if (params.title) {
      return params.title.toUpperCase();
    }
    if (params.brand) {
      return `${params.brand.toUpperCase()} BOUTIQUE`;
    }
    if (activeCategory === 'new-in') return 'NEW IN ARRIVALS';
    if (activeCategory === 'outerwear') return 'COATS & JACKETS';
    if (activeCategory === 'dresses') return 'DESIGNER DRESSES';
    if (activeCategory === 'jeans') return 'TROUSERS & DENIM';
    if (activeCategory === 'bags') return 'LUXURY HANDBAGS';
    if (activeCategory === 'kids') return 'KIDS ATELIER';
    return 'ON SALE & PRIVATE OFFERS';
  }, [params.title, params.brand, activeCategory]);

  // Combined master catalog pool
  const masterPool = useMemo(() => {
    return [...ALL_CATALOG_PRODUCTS, ...DEMO_KIDS_PRODUCTS];
  }, []);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    let list = masterPool;

    // Filter by Brand if present in params
    if (params.brand) {
      const bLower = params.brand.toLowerCase();
      const bFirstWord = bLower.split(' ')[0];
      list = list.filter((p) => {
        const pLower = p.brandName.toLowerCase();
        return (
          pLower.includes(bLower) ||
          pLower.includes(bFirstWord) ||
          bLower.includes(pLower)
        );
      });
    }

    // Filter by Category Tab
    if (activeCategory === 'new-in') {
      list = list.filter((p) => p.isNewIn);
    } else if (activeCategory === 'outerwear') {
      list = list.filter((p) => p.category === 'outerwear');
    } else if (activeCategory === 'dresses') {
      list = list.filter((p) => p.category === 'dresses');
    } else if (activeCategory === 'knitwear') {
      list = list.filter((p) => p.category === 'knitwear');
    } else if (activeCategory === 'jeans') {
      list = list.filter((p) => p.category === 'jeans');
    } else if (activeCategory === 'bags') {
      list = list.filter((p) => p.category === 'bags');
    } else if (activeCategory === 'footwear') {
      list = list.filter((p) => p.category === 'footwear');
    } else if (activeCategory === 'kids') {
      list = list.filter((p) => p.category === 'kids');
    }

    // Sort Products
    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort(
        (a, b) =>
          (a.priceAfterDiscount ?? a.price) - (b.priceAfterDiscount ?? b.price)
      );
    } else if (sortBy === 'price-desc') {
      sorted.sort(
        (a, b) =>
          (b.priceAfterDiscount ?? b.price) - (a.priceAfterDiscount ?? a.price)
      );
    } else if (sortBy === 'discount') {
      sorted.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    }

    return sorted;
  }, [masterPool, activeCategory, sortBy, params.brand]);

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: '/product-details',
      params: { id: product.id },
    });
  };

  const cycleSort = () => {
    if (sortBy === 'featured') setSortBy('price-asc');
    else if (sortBy === 'price-asc') setSortBy('price-desc');
    else if (sortBy === 'price-desc') setSortBy('discount');
    else setSortBy('featured');
  };

  const getSortLabel = () => {
    switch (sortBy) {
      case 'price-asc':
        return 'Price: Low to High';
      case 'price-desc':
        return 'Price: High to Low';
      case 'discount':
        return 'Biggest Discount';
      default:
        return 'Featured';
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* 1. Luxury Header Bar */}
      <View
        style={[
          styles.headerBar,
          {
            paddingTop: Math.max(insets.top, 14),
            borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAEAED',
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => router.back()}
          style={[
            styles.circleBackBtn,
            { backgroundColor: isDark ? '#23232E' : '#F2F2F5' },
          ]}
        >
          <AppText style={[styles.backArrow, { color: colors.text }]}>←</AppText>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <AppText style={[styles.headerOverline, { color: colors.primary }]}>
            SHOPLON ATELIER
          </AppText>
          <AppText
            style={[styles.headerTitle, { color: colors.text }]}
            numberOfLines={1}
          >
            {displayTitle}
          </AppText>
        </View>

        {/* Bag Icon with Badge */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => router.push('/(tabs)/cart')}
          style={[
            styles.circleBagBtn,
            { backgroundColor: isDark ? '#23232E' : '#F2F2F5' },
          ]}
        >
          <BagIcon size={20} color={colors.text} />
          {totalItems > 0 && (
            <View
              style={[
                styles.bagBadge,
                { backgroundColor: colors.primary },
              ]}
            >
              <AppText style={styles.bagBadgeText}>{totalItems}</AppText>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 36 },
        ]}
      >
        {/* 2. Editorial Hero Campaign Banner */}
        <Animated.View
          entering={FadeInDown.delay(50).duration(450)}
          style={styles.heroBannerContainer}
        >
          <Image
            source={{
              uri:
                activeCategory === 'new-in'
                  ? 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=80'
                  : 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
            }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay} />

          <View style={styles.heroContent}>
            <View style={[styles.exclusivePill, { backgroundColor: '#111116', borderWidth: 0.5, borderColor: '#C5A880' }]}>
              <AppText style={[styles.exclusiveText, { color: '#F5EFE6' }]}>PRIVATE ATELIER ARCHIVE</AppText>
            </View>
            <AppText style={styles.heroHeadline}>
              {activeCategory === 'new-in'
                ? 'NEW SEASON DROP \nSPRING / SUMMER 2026'
                : 'UP TO 50% OFF \nCURATED DESIGNER PIECES'}
            </AppText>
            <AppText style={styles.heroSubtitle}>
              Complimentary carbon-neutral express delivery on all orders.
            </AppText>
            <View style={styles.codePill}>
              <AppText style={styles.codeText}>CODE: LUXE20 • EXTRA 20% OFF</AppText>
            </View>
          </View>
        </Animated.View>

        {/* 3. Horizontal Category Filter Pills */}
        <View style={styles.filterTabsRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterTabsScroll}
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.8}
                  onPress={() => setActiveCategory(tab.id)}
                  style={[
                    styles.tabPill,
                    {
                      backgroundColor: isActive
                        ? isDark
                          ? '#C5A880'
                          : '#111116'
                        : 'transparent',
                      borderColor: isActive
                        ? 'transparent'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.15)'
                        : 'rgba(17, 17, 22, 0.15)',
                    },
                  ]}
                >
                  <AppText
                    style={[
                      styles.tabText,
                      {
                        color: isActive
                          ? isDark
                            ? '#111116'
                            : '#FFFFFF'
                          : isDark
                          ? '#E8E8E9'
                          : '#111116',
                      },
                    ]}
                  >
                    {tab.label}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 4. Sort & View Control Bar */}
        <View
          style={[
            styles.controlBar,
            {
              borderTopColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAEAED',
              borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAEAED',
            },
          ]}
        >
          <AppText
            style={[
              styles.itemCount,
              { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
            ]}
          >
            {`${filteredProducts.length} Curated Pieces`}
          </AppText>

          <View style={styles.controlsRight}>
            {/* Sort Toggle Button */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={cycleSort}
              style={[
                styles.sortButton,
                { backgroundColor: isDark ? '#23232E' : '#F0F0F4' },
              ]}
            >
              <AppText style={[styles.sortButtonText, { color: colors.text }]}>
                {`Sort: ${getSortLabel()} ▼`}
              </AppText>
            </TouchableOpacity>

            {/* Grid vs Large Editorial View Toggle */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setIsSingleColumn(!isSingleColumn)}
              style={[
                styles.viewToggleBtn,
                { backgroundColor: isDark ? '#23232E' : '#F0F0F4' },
              ]}
            >
              <AppText style={{ color: colors.text, fontSize: 13 }}>
                {isSingleColumn ? '⊞' : '☰'}
              </AppText>
            </TouchableOpacity>
          </View>
        </View>

        {/* 5. Products Catalog Display */}
        {filteredProducts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AppText style={[styles.emptyTitle, { color: colors.text }]}>
              No Pieces Found
            </AppText>
            <AppText
              style={[
                styles.emptySubtitle,
                { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#737378' },
              ]}
            >
              No items currently match your chosen filter.
            </AppText>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setActiveCategory('all')}
              style={[styles.resetBtn, { backgroundColor: colors.primary }]}
            >
              <AppText style={styles.resetBtnText}>VIEW ALL ITEMS</AppText>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.grid}>
            {filteredProducts.map((product, idx) => (
              <Animated.View
                key={`${product.id}-${idx}`}
                entering={FadeInDown.delay(Math.min(idx * 40, 300)).duration(400)}
                style={isSingleColumn ? styles.singleColumnItem : styles.gridItem}
              >
                <ProductCard
                  product={product}
                  cardWidth={isSingleColumn ? SCREEN_WIDTH - 32 : (SCREEN_WIDTH - 44) / 2}
                  onPress={() => handleProductPress(product)}
                />
              </Animated.View>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  circleBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerOverline: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  circleBagBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bagBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bagBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  scrollContent: {
    paddingTop: 10,
  },
  heroBannerContainer: {
    height: 170,
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1E1E26',
    marginBottom: 14,
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(12, 12, 18, 0.45)',
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
  },
  exclusivePill: {
    backgroundColor: '#7B61FF',
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 3,
    marginBottom: 6,
  },
  exclusiveText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroHeadline: {
    fontFamily: 'GrandisExtended-Medium',
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 20,
    letterSpacing: 0.2,
    marginBottom: 3,
  },
  heroSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
    marginBottom: 8,
  },
  codePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  codeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  filterTabsRow: {
    paddingBottom: 10,
  },
  filterTabsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  controlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  itemCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  controlsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  sortButtonText: {
    fontSize: 11,
    fontWeight: '600',
  },
  viewToggleBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    rowGap: 14,
  },
  gridItem: {
    width: (SCREEN_WIDTH - 44) / 2,
    alignItems: 'center',
  },
  singleColumnItem: {
    width: '100%',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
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
