// Shoplon Expo - Tab 1: Home Screen (Feed)
// Replicated from Flutter lib/screens/home/views/home_screen.dart
// Enhanced with Luxury Fashion Branding, Staggered Animations & Editorial Lookbooks

import React from 'react';
import {
  ScrollView,
  View,
  StyleSheet,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme';
import { AppText } from '../../src/components/AppText';
import {
  OffersCarousel,
  CategoriesBar,
  BannerMWithCounter,
  BannerSStyle1,
  BannerSStyle5,
  ProductSection,
  BrandStoriesBar,
  EditorialLookbookCard,
  BrandTrustBar,
  EditorialMarquee,
  ShopTheLookCard,
  StudioEditionsSection,
} from '../../src/components';
import {
  DEMO_POPULAR_PRODUCTS,
  DEMO_FLASH_SALE_PRODUCTS,
  DEMO_BEST_SELLERS_PRODUCTS,
  EDITORIAL_LOOKBOOKS,
  Product,
} from '../../src/data/products';

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: '/product-details',
      params: { id: product.id },
    });
  };

  const handleBannerPress = (route?: string) => {
    router.push(route ? (route as any) : '/on-sale');
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: insets.bottom + 36 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* 0. Infinite Runway Editorial Ticker */}
      <EditorialMarquee />

      {/* 1. Featured Luxury Boutiques & Interactive Stories */}
      <Animated.View
        entering={FadeInDown.delay(50).duration(500)}
        style={styles.brandStoriesSection}
      >
        <View style={styles.brandStoriesHeader}>
          <AppText
            style={[
              styles.sectionOverline,
              { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
            ]}
          >
            FEATURED BOUTIQUES • TAP TO EXPLORE
          </AppText>
        </View>
        <BrandStoriesBar />
      </Animated.View>

      {/* 2. Hero Offers Carousel & Category Pills */}
      <Animated.View
        entering={FadeInDown.delay(100).duration(500)}
        style={styles.sectionBlock}
      >
        <OffersCarousel />

        <View style={styles.spacingHalf} />

        <View style={styles.categoryHeaderWrapper}>
          <AppText style={[styles.sectionHeading, { color: colors.text }]}>
            DEPARTMENTS
          </AppText>
        </View>

        <CategoriesBar />
      </Animated.View>

      {/* 3. Luxury Trust & Guarantees Strip */}
      <Animated.View entering={FadeInDown.delay(150).duration(500)}>
        <BrandTrustBar />
      </Animated.View>

      {/* 4. Popular Products Horizontal Scroll */}
      <Animated.View
        entering={FadeInDown.delay(200).duration(500)}
        style={styles.sectionBlock}
      >
        <ProductSection
          title="Popular products"
          products={DEMO_POPULAR_PRODUCTS}
          seeAllRoute="/on-sale"
          onProductPress={handleProductPress}
        />
      </Animated.View>

      {/* 5. Editorial Lookbook 1: Spring/Summer 2026 Collection */}
      <Animated.View entering={FadeInDown.delay(250).duration(500)}>
        <EditorialLookbookCard
          lookbook={EDITORIAL_LOOKBOOKS[0]}
          onPress={() => handleBannerPress('/on-sale')}
        />
      </Animated.View>

      {/* 5.1 Interactive "Shop The Look" Editorial Hotspots */}
      <Animated.View entering={FadeInDown.delay(280).duration(500)}>
        <ShopTheLookCard />
      </Animated.View>

      {/* 6. Flash Sale (BannerMWithCounter + Live Radar Beacon + Products) */}
      <Animated.View
        entering={FadeInDown.delay(300).duration(500)}
        style={styles.flashSaleBlock}
      >
        <BannerMWithCounter
          initialHours={8}
          text={'Super Flash Sale \n50% Off'}
          onPress={() => handleBannerPress('/on-sale')}
        />

        <ProductSection
          title="Flash sale"
          products={DEMO_FLASH_SALE_PRODUCTS}
          seeAllRoute="/on-sale"
          onProductPress={handleProductPress}
        />
      </Animated.View>

      {/* 7. Mid-Page Banner S Style 1 (New Arrival - 50% Off) */}
      <Animated.View
        entering={FadeInDown.delay(350).duration(500)}
        style={styles.bannerBlock}
      >
        <BannerSStyle1
          title={'New \narrival'}
          subtitle="SPECIAL OFFER"
          discountPercent={50}
          onPress={() => handleBannerPress('/on-sale')}
        />
      </Animated.View>

      {/* 8. Best Sellers */}
      <Animated.View
        entering={FadeInDown.delay(400).duration(500)}
        style={styles.sectionBlock}
      >
        <ProductSection
          title="Best sellers"
          products={DEMO_BEST_SELLERS_PRODUCTS}
          seeAllRoute="/on-sale"
          onProductPress={handleProductPress}
        />
      </Animated.View>

      {/* 9. Most Popular (Horizontal SecondaryProductCards, height: 114) */}
      <Animated.View
        entering={FadeInDown.delay(450).duration(500)}
        style={styles.sectionBlock}
      >
        <ProductSection
          title="Most popular"
          products={DEMO_POPULAR_PRODUCTS}
          secondary
          seeAllRoute="/on-sale"
          onProductPress={handleProductPress}
        />
      </Animated.View>

      {/* 10. Editorial Lookbook 2: Runway Edition Monochrome Minimalism */}
      <Animated.View entering={FadeInDown.delay(500).duration(500)}>
        <EditorialLookbookCard
          lookbook={EDITORIAL_LOOKBOOKS[1]}
          onPress={() => handleBannerPress('/on-sale')}
        />
      </Animated.View>

      {/* 10.1 "Studio & Editions" Atelier Craftsmanship Story Feed */}
      <Animated.View entering={FadeInDown.delay(530).duration(500)}>
        <StudioEditionsSection />
      </Animated.View>

      {/* 11. Bottom Banner S Style 5 (Black Friday - 50% Off Collection) */}
      <Animated.View
        entering={FadeInDown.delay(550).duration(500)}
        style={styles.bottomBannerBlock}
      >
        <BannerSStyle5
          title={'Black \nfriday'}
          subtitle="50% Off"
          bottomText="COLLECTION"
          onPress={() => handleBannerPress('/on-sale')}
        />
      </Animated.View>

      {/* 12. Curated For You / Best Sellers */}
      <Animated.View
        entering={FadeInDown.delay(600).duration(500)}
        style={styles.sectionBlock}
      >
        <ProductSection
          title="Curated for you"
          products={DEMO_BEST_SELLERS_PRODUCTS}
          seeAllRoute="/on-sale"
          onProductPress={handleProductPress}
        />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  brandStoriesSection: {
    paddingTop: 8,
    paddingBottom: 6,
  },
  brandStoriesHeader: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  sectionOverline: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  sectionBlock: {
    marginBottom: 8,
  },
  spacingHalf: {
    height: 8,
  },
  categoryHeaderWrapper: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  flashSaleBlock: {
    marginVertical: 14,
  },
  bannerBlock: {
    marginVertical: 12,
  },
  bottomBannerBlock: {
    marginTop: 18,
    marginBottom: 8,
  },
});
