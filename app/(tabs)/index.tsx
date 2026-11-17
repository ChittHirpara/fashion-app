import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  ChevronRight,
  MessageSquare,
  RefreshCw,
  Shirt,
  Sparkles,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { ShopHeader } from '../../src/components/shop/ShopHeader';
import { ProductCard } from '../../src/components/shop/ProductCard';
import {
  CATEGORY_TILES,
  FEATURED_COLLECTIONS,
  HERO_CAMPAIGN,
  PRODUCTS_CATALOG,
} from '../../src/data/shopData';
import { productService } from '../../src/services/productService';
import { Product, ProductCategory } from '../../src/types/shop';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ShoppingHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [refreshing, setRefreshing] = useState(false);
  const [products, setProducts] = useState<Product[]>(PRODUCTS_CATALOG);

  const loadFeed = async () => {
    try {
      const res = await productService.getProducts({ limit: 20 });
      if (res?.products && res.products.length > 0) {
        setProducts(res.products);
      }
    } catch (e) {
      console.warn('Feed refresh fallback:', e);
    }
  };

  React.useEffect(() => {
    loadFeed();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadFeed();
    setRefreshing(false);
  };

  const newArrivals = products.filter((p) => p.isNewArrival);
  const bestSellers = products.filter((p) => p.isBestSeller);
  const wardrobeCoordinated = products.filter(
    (p) => p.matchedWardrobePieces && p.matchedWardrobePieces.length > 0
  );

  const navigateToCategory = (cat: ProductCategory) => {
    router.push({
      pathname: '/(tabs)/shop',
      params: { category: cat },
    });
  };

  const navigateToCollection = (collectionName: string) => {
    router.push({
      pathname: '/(tabs)/shop',
      params: { collection: collectionName },
    });
  };

  return (
    <View style={styles.container}>
      {/* Sticky Editorial Shopping Header */}
      <ShopHeader />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.shopAccent}
            colors={[colors.shopAccent]}
          />
        }
      >
        <Animated.View entering={FadeIn.duration(400)}>
          {/* 1. HERO CAMPAIGN BANNER */}
          <View style={styles.heroWrapper}>
            <Image
              source={{ uri: HERO_CAMPAIGN.imageUrl }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <View style={styles.heroOverlay}>
              <View style={styles.heroContentBox}>
                <Text style={styles.heroEyebrow}>{HERO_CAMPAIGN.eyebrow}</Text>
                <Text style={styles.heroTitle}>{HERO_CAMPAIGN.title}</Text>
                <Text style={styles.heroSubtitle}>{HERO_CAMPAIGN.subtitle}</Text>
                <Pressable
                  style={styles.heroButton}
                  onPress={() => router.push('/(tabs)/shop')}
                  accessibilityRole="button"
                  accessibilityLabel="Shop now"
                >
                  <Text style={styles.heroButtonText}>
                    {HERO_CAMPAIGN.buttonText}
                  </Text>
                  <ArrowRight size={14} color={colors.white} style={{ marginLeft: 6 }} />
                </Pressable>
              </View>
            </View>
          </View>

          {/* 2. NEW ARRIVALS HORIZONTAL SCROLLER */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>NEW ARRIVALS</Text>
                <Text style={styles.sectionSubtitle}>AUTUMN / WINTER 2026</Text>
              </View>
              <Pressable
                style={styles.viewAllRow}
                onPress={() => navigateToCategory('new-arrivals')}
              >
                <Text style={styles.viewAllText}>VIEW ALL</Text>
                <ChevronRight size={14} color={colors.shopPrimaryText} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {newArrivals.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  width={SCREEN_WIDTH * 0.44}
                  style={styles.horizontalCard}
                />
              ))}
            </ScrollView>
          </View>

          {/* 3. SHOP BY CATEGORY TILES */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>SHOP BY CATEGORY</Text>
                <Text style={styles.sectionSubtitle}>CURATED EDITORIAL DEPARTMENTS</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryScrollContent}
            >
              {CATEGORY_TILES.map((cat) => (
                <Pressable
                  key={cat.id}
                  style={styles.categoryTile}
                  onPress={() => navigateToCategory(cat.category)}
                  accessibilityRole="button"
                  accessibilityLabel={`Shop ${cat.title}`}
                >
                  <Image
                    source={{ uri: cat.image }}
                    style={styles.categoryTileImage}
                    resizeMode="cover"
                  />
                  <View style={styles.categoryTileScrim}>
                    <Text style={styles.categoryTileTitle}>{cat.title}</Text>
                    <Text style={styles.categoryTileSub}>{cat.subtitle}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* 4. AI SHOPPING DISCOVERY (WARDROBE-COORDINATED) */}
          <View style={styles.aiDiscoverySection}>
            <View style={styles.aiDiscoveryHeader}>
              <View style={styles.aiIconBadge}>
                <Sparkles size={16} color={colors.accentDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.aiDiscoveryEyebrow}>AI WARDROBE INTELLIGENCE</Text>
                <Text style={styles.aiDiscoveryTitle}>
                  Find Your Next Favourite Look
                </Text>
                <Text style={styles.aiDiscoveryDesc}>
                  Every garment below is selected by our AI engine to coordinate
                  with the digitized clothing already hanging in your closet.
                </Text>
              </View>
            </View>

            {/* AI Action Pills */}
            <View style={styles.aiActionRow}>
              <Pressable
                style={styles.aiActionCard}
                onPress={() => router.push('/chat')}
              >
                <MessageSquare size={16} color={colors.shopPrimaryText} />
                <View style={{ marginLeft: 8 }}>
                  <Text style={styles.aiActionTitle}>Ask AI Stylist</Text>
                  <Text style={styles.aiActionSub}>Get bespoke shopping advice</Text>
                </View>
                <ChevronRight size={14} color={colors.secondaryText} style={{ marginLeft: 'auto' }} />
              </Pressable>

              <Pressable
                style={styles.aiActionCard}
                onPress={() => router.push('/outfits')}
              >
                <Sparkles size={16} color={colors.shopPrimaryText} />
                <View style={{ marginLeft: 8 }}>
                  <Text style={styles.aiActionTitle}>AI Outfit Generator</Text>
                  <Text style={styles.aiActionSub}>Compose full ensembles</Text>
                </View>
                <ChevronRight size={14} color={colors.secondaryText} style={{ marginLeft: 'auto' }} />
              </Pressable>
            </View>

            {/* Coordinated Products Horizontal Row */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {wardrobeCoordinated.map((product) => (
                <ProductCard
                  key={`coord-${product.id}`}
                  product={product}
                  width={SCREEN_WIDTH * 0.44}
                  style={styles.horizontalCard}
                />
              ))}
            </ScrollView>
          </View>

          {/* 5. FEATURED EDITORIAL COLLECTIONS */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>FEATURED COLLECTIONS</Text>
                <Text style={styles.sectionSubtitle}>CURATED AESTHETIC EDITS</Text>
              </View>
            </View>

            <View style={styles.collectionsList}>
              {FEATURED_COLLECTIONS.map((col, idx) => (
                <Pressable
                  key={col.name}
                  style={styles.collectionRow}
                  onPress={() => navigateToCollection(col.name)}
                >
                  <View style={styles.collectionNumCol}>
                    <Text style={styles.collectionNum}>0{idx + 1}</Text>
                  </View>
                  <View style={styles.collectionInfoCol}>
                    <Text style={styles.collectionName}>{col.name}</Text>
                    <Text style={styles.collectionTagline}>{col.tagline}</Text>
                    <Text style={styles.collectionDesc} numberOfLines={2}>
                      {col.description}
                    </Text>
                  </View>
                  <ChevronRight size={18} color={colors.shopPrimaryText} />
                </Pressable>
              ))}
            </View>
          </View>

          {/* 6. BESTSELLERS CAPSULE */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>MOST COVETED PIECES</Text>
                <Text style={styles.sectionSubtitle}>ATELIER BESTSELLERS</Text>
              </View>
              <Pressable
                style={styles.viewAllRow}
                onPress={() => router.push('/(tabs)/shop')}
              >
                <Text style={styles.viewAllText}>EXPLORE ALL</Text>
                <ChevronRight size={14} color={colors.shopPrimaryText} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {bestSellers.map((product) => (
                <ProductCard
                  key={`best-${product.id}`}
                  product={product}
                  width={SCREEN_WIDTH * 0.44}
                  style={styles.horizontalCard}
                />
              ))}
            </ScrollView>
          </View>

          {/* 7. EDITORIAL BRAND STATEMENT & FOOTER */}
          <View style={styles.footerBrandSection}>
            <View style={styles.footerDivider} />
            <Text style={styles.footerWordmark}>REWEAR AI</Text>
            <Text style={styles.footerTagline}>Discover Your Style. Shop Smarter.</Text>

            <View style={styles.footerPillars}>
              <View style={styles.pillarBox}>
                <Text style={styles.pillarTitle}>SUSTAINABLE INTENTION</Text>
                <Text style={styles.pillarText}>
                  We believe true luxury is purchasing fewer, superior garments that
                  seamlessly multiply the versatility of your existing wardrobe.
                </Text>
              </View>
              <View style={styles.pillarBox}>
                <Text style={styles.pillarTitle}>AI WARDROBE INTEGRATION</Text>
                <Text style={styles.pillarText}>
                  Every item you purchase automatically syncs into your digital closet,
                  enabling intelligent rotation tracking and outfit generation.
                </Text>
              </View>
            </View>

            <Text style={styles.footerLegal}>
              © 2026 REWEAR AI ATELIER • ALL RIGHTS RESERVED
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.shopBackground,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.massive,
  },

  /* Hero Campaign */
  heroWrapper: {
    width: SCREEN_WIDTH,
    height: 520,
    position: 'relative',
    backgroundColor: colors.shopSecondaryBackground,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    paddingTop: spacing.xxl,
    backgroundColor: 'rgba(23, 23, 23, 0.45)',
  },
  heroContentBox: {
    alignItems: 'flex-start',
  },
  heroEyebrow: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
  },
  heroTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 32,
    color: colors.white,
    letterSpacing: letterSpacing.tight,
    lineHeight: 38,
    marginBottom: spacing.xs,
  },
  heroSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    marginBottom: spacing.base,
    maxWidth: '92%',
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 0, // Zara-inspired crisp right-angles
  },
  heroButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },

  /* Sections General */
  sectionContainer: {
    paddingTop: spacing.xl,
    backgroundColor: colors.shopBackground,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 20,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  sectionSubtitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.editorial,
    marginTop: 2,
  },
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  viewAllText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginRight: 2,
  },
  horizontalScrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  horizontalCard: {
    marginRight: spacing.sm,
  },

  /* Category Tiles */
  categoryScrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  categoryTile: {
    width: SCREEN_WIDTH * 0.48,
    height: 240,
    backgroundColor: colors.shopSecondaryBackground,
    position: 'relative',
    overflow: 'hidden',
  },
  categoryTileImage: {
    width: '100%',
    height: '100%',
  },
  categoryTileScrim: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.md,
    backgroundColor: 'rgba(23, 23, 23, 0.45)',
  },
  categoryTileTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  categoryTileSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },

  /* AI Discovery Section */
  aiDiscoverySection: {
    backgroundColor: colors.shopSecondaryBackground,
    marginTop: spacing.xxl,
    paddingVertical: spacing.xl,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.shopBorder,
  },
  aiDiscoveryHeader: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  aiIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: colors.shopBorder,
  },
  aiDiscoveryEyebrow: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },
  aiDiscoveryTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 22,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.tight,
    marginTop: 2,
    marginBottom: 4,
  },
  aiDiscoveryDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.shopSecondaryText,
    lineHeight: 18,
  },
  aiActionRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  aiActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.shopBorder,
  },
  aiActionTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  aiActionSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
    marginTop: 1,
  },

  /* Featured Collections List */
  collectionsList: {
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
  },
  collectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  collectionNumCol: {
    width: 32,
  },
  collectionNum: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  collectionInfoCol: {
    flex: 1,
    paddingRight: spacing.md,
  },
  collectionName: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.shopPrimaryText,
    letterSpacing: 0.3,
  },
  collectionTagline: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
    marginTop: 1,
  },
  collectionDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    lineHeight: 16,
    marginTop: 3,
  },

  /* Footer Brand */
  footerBrandSection: {
    alignItems: 'center',
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  footerDivider: {
    width: 60,
    height: 1,
    backgroundColor: colors.accent,
    marginBottom: spacing.xl,
  },
  footerWordmark: {
    fontFamily: fonts.serif.bold,
    fontSize: 24,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.editorial,
  },
  footerTagline: {
    fontFamily: fonts.serif.italic,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    marginTop: 4,
    marginBottom: spacing.xl,
  },
  footerPillars: {
    width: '100%',
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  pillarBox: {
    backgroundColor: colors.shopSecondaryBackground,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.shopBorder,
  },
  pillarTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 4,
  },
  pillarText: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    lineHeight: 17,
  },
  footerLegal: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
});
