// Shoplon Expo - Kids Category Screen
// Target for "Kids" category pill (kidsScreenRoute in Flutter)
// Enhanced with Luxury Atelier Styling, Editorial Campaign Banner & Bag Shortcut

import React, { useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { useCart } from '../src/context/CartContext';
import { AppText } from '../src/components/AppText';
import { ProductCard } from '../src/components/product/ProductCard';
import { BagIcon } from '../src/components/icons/NavIcons';
import { DEMO_KIDS_PRODUCTS, Product } from '../src/data/products';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const KIDS_TABS = ['All Kids', 'Dresses', 'Knitwear & Sets', 'Coats & Puffers'];

export default function KidsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { totalItems } = useCart();
  const [activeTab, setActiveTab] = useState('All Kids');

  const filteredProducts = useMemo(() => {
    if (activeTab === 'Dresses') {
      return DEMO_KIDS_PRODUCTS.filter((p) => p.title.toLowerCase().includes('dress'));
    }
    if (activeTab === 'Knitwear & Sets') {
      return DEMO_KIDS_PRODUCTS.filter((p) => p.title.toLowerCase().includes('knit') || p.title.toLowerCase().includes('sweat'));
    }
    if (activeTab === 'Coats & Puffers') {
      return DEMO_KIDS_PRODUCTS.filter((p) => p.title.toLowerCase().includes('puffer') || p.title.toLowerCase().includes('jacket'));
    }
    return DEMO_KIDS_PRODUCTS;
  }, [activeTab]);

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: '/product-details',
      params: { id: product.id },
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* 1. Header Bar */}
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
            JUNIOR ATELIER
          </AppText>
          <AppText style={[styles.headerTitle, { color: colors.text }]}>
            KIDS DESIGNER EDIT
          </AppText>
        </View>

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
            <View style={[styles.bagBadge, { backgroundColor: colors.primary }]}>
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
        {/* 2. Editorial Hero Banner */}
        <Animated.View
          entering={FadeInDown.delay(50).duration(450)}
          style={styles.heroBannerContainer}
        >
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=1200&q=80',
            }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay} />

          <View style={styles.heroContent}>
            <View style={styles.exclusivePill}>
              <AppText style={styles.exclusiveText}>ORGANIC LUXURY</AppText>
            </View>
            <AppText style={styles.heroHeadline}>
              {'THE JUNIOR CAPSULE \nSPRING / SUMMER 2026'}
            </AppText>
            <AppText style={styles.heroSubtitle}>
              Crafted from 100% organic European cotton and gentle merino wool.
            </AppText>
          </View>
        </Animated.View>

        {/* 3. Category Filter Tabs */}
        <View style={styles.tabsRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScroll}
          >
            {KIDS_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  activeOpacity={0.8}
                  onPress={() => setActiveTab(tab)}
                  style={[
                    styles.tabPill,
                    {
                      backgroundColor: isActive ? colors.primary : 'transparent',
                      borderColor: isActive
                        ? 'transparent'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.15)'
                        : '#E4E4E8',
                    },
                  ]}
                >
                  <AppText
                    style={[
                      styles.tabText,
                      {
                        color: isActive
                          ? '#FFFFFF'
                          : isDark
                          ? '#E8E8E9'
                          : '#16161E',
                      },
                    ]}
                  >
                    {tab}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 4. Products Count Bar */}
        <View style={styles.countRow}>
          <AppText
            style={[
              styles.countText,
              { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
            ]}
          >
            {`Showing ${filteredProducts.length} Curated Pieces`}
          </AppText>
        </View>

        {/* 5. Products Grid */}
        <View style={styles.grid}>
          {filteredProducts.map((product, idx) => (
            <Animated.View
              key={product.id}
              entering={FadeInDown.delay(Math.min(idx * 50, 300)).duration(400)}
              style={styles.gridItem}
            >
              <ProductCard
                product={product}
                cardWidth={(SCREEN_WIDTH - 44) / 2}
                onPress={() => handleProductPress(product)}
              />
            </Animated.View>
          ))}
        </View>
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
    height: 160,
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
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 19,
    letterSpacing: 0.2,
    marginBottom: 3,
  },
  heroSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
  },
  tabsRow: {
    paddingBottom: 10,
  },
  tabsScroll: {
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
  countRow: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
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
});
