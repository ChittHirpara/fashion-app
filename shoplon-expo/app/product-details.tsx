// Shoplon Expo - Replicated Product Details Screen
// Source: Flutter lib/screens/product/views/product_details_screen.dart

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { BookmarkToggleIcon } from '../src/components/icons/HomeIcons';
import { ProductImageGallery } from '../src/components/product/ProductImageGallery';
import { ProductInfoSection } from '../src/components/product/ProductInfoSection';
import { ProductListTile } from '../src/components/product/ProductListTile';
import { ReviewCard } from '../src/components/product/ReviewCard';
import { ProductCarousel } from '../src/components/product/ProductCarousel';
import { ProductCartButton } from '../src/components/product/ProductCartButton';
import { ProductBuyNowModal } from '../src/components/product/ProductBuyNowModal';
import { FindMySizeModal } from '../src/components/product/FindMySizeModal';
import { useBookmarks } from '../src/context/BookmarkContext';
import {
  findProductById,
  DEMO_POPULAR_PRODUCTS,
  DEMO_BEST_SELLERS_PRODUCTS,
  DEMO_PRODUCT_IMAGES,
  Product,
} from '../src/data/products';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const [isBuyNowVisible, setIsBuyNowVisible] = useState(false);
  const [isFindMySizeVisible, setIsFindMySizeVisible] = useState(false);
  const [recommendedSize, setRecommendedSize] = useState<string | null>(null);

  const product: Product =
    (id ? findProductById(id) : null) || DEMO_POPULAR_PRODUCTS[0];
  const bookmarked = isBookmarked(product.id);

  // Multi-image gallery using product's own images when available
  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : [product.image, DEMO_PRODUCT_IMAGES.img2, DEMO_PRODUCT_IMAGES.img3];

  const handleProductDetailsTile = () => {
    Alert.alert(
      'Product Details',
      'Material: 100% Cotton Poplin.\nCare: Machine wash warm, gentle cycle.\nFit: Relaxed modern silhouette.'
    );
  };

  const handleShippingTile = () => {
    Alert.alert(
      'Shipping Information',
      'Standard 3-5 business days delivery across all 50 US states. Express 2-day delivery available at checkout.'
    );
  };

  const handleReviewsTile = () => {
    Alert.alert(
      'Customer Reviews',
      'Customer reviews and verified buyer ratings from Shoplon community.'
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Floating Transparent Runway Header Overlay */}
      <View
        style={[
          styles.floatingHeader,
          { paddingTop: Math.max(insets.top, 12) + 4 },
        ]}
        pointerEvents="box-none"
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          style={[
            styles.circleBtn,
            {
              backgroundColor: isDark
                ? 'rgba(17, 17, 22, 0.78)'
                : 'rgba(255, 255, 255, 0.9)',
            },
          ]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <View
          style={[
            styles.floatingBrandPill,
            {
              backgroundColor: isDark
                ? 'rgba(17, 17, 22, 0.78)'
                : 'rgba(255, 255, 255, 0.9)',
            },
          ]}
        >
          <AppText
            style={[styles.headerTitle, { color: colors.text }]}
            numberOfLines={1}
          >
            {product.brandName.toUpperCase()}
          </AppText>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => toggleBookmark(product)}
          style={[
            styles.circleBtn,
            {
              backgroundColor: isDark
                ? 'rgba(17, 17, 22, 0.78)'
                : 'rgba(255, 255, 255, 0.9)',
            },
          ]}
        >
          <BookmarkToggleIcon
            isBookmarked={bookmarked}
            size={18}
            color={bookmarked ? colors.primary : colors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 4,
          paddingBottom: insets.bottom + 84,
        }}
      >
        {/* 1. Product Images Gallery (1:1 with peek) */}
        <ProductImageGallery images={galleryImages} />

        {/* 2. Product Information (Brand, Title, Status, Rating, Info) */}
        <ProductInfoSection
          brand={product.brandName}
          title={product.title}
          description={
            product.description ||
            `Crafted with attention to detail by ${product.brandName}. Designed for an elevated contemporary silhouette with breathable luxury materials.`
          }
          rating={4.4}
          numOfReviews={126}
          isAvailable={true}
        />

        {/* 3. Product Details Tile */}
        <ProductListTile
          title="Product Details"
          svgType="product"
          onPress={handleProductDetailsTile}
        />

        {/* 3.1 Smart Fit Recommender Tile */}
        <ProductListTile
          title={
            recommendedSize
              ? `Find My Size (Recommended: ${recommendedSize})`
              : 'Find My Size (Smart Fit Predictor)'
          }
          svgType="sizeguide"
          onPress={() => setIsFindMySizeVisible(true)}
        />

        {/* 4. Shipping Information Tile */}
        <ProductListTile
          title="Shipping Information"
          svgType="delivery"
          onPress={handleShippingTile}
        />

        {/* 5. Returns Tile (opens Returns screen) */}
        <ProductListTile
          title="Returns"
          svgType="return"
          isShowBottomBorder
          onPress={() => router.push('/product-returns')}
        />

        {/* 6. Review Card Summary */}
        <ReviewCard
          rating={4.3}
          numOfReviews={128}
          numOfFiveStar={80}
          numOfFourStar={30}
          numOfThreeStar={5}
          numOfTwoStar={4}
          numOfOneStar={1}
        />

        {/* 7. Reviews List Tile */}
        <ProductListTile
          title="Reviews"
          svgType="chat"
          isShowBottomBorder
          onPress={handleReviewsTile}
        />

        {/* 8. "You may also like" Section */}
        <View style={styles.recommendationHeader}>
          <AppText style={[styles.recommendationTitle, { color: colors.text }]}>
            You may also like
          </AppText>
        </View>

        <View style={{ height: 286, marginBottom: 12 }}>
          <ProductCarousel products={DEMO_BEST_SELLERS_PRODUCTS} />
        </View>
      </ScrollView>

      {/* Replicated Bottom CartButton (64dp two-tone) */}
      <View
        style={[
          styles.bottomBarContainer,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.borderLight,
          },
        ]}
      >
        <ProductCartButton
          price={product.priceAfterDiscount ?? product.price}
          title="Buy Now"
          subTitle="Unit price"
          onPress={() => setIsBuyNowVisible(true)}
        />
      </View>

      {/* Interactive Replicated Buy Now Modal Sheet */}
      <ProductBuyNowModal
        visible={isBuyNowVisible}
        product={product}
        initialSize={recommendedSize}
        onClose={() => setIsBuyNowVisible(false)}
      />

      {/* Smart Fit Predictor Modal */}
      <FindMySizeModal
        visible={isFindMySizeVisible}
        onClose={() => setIsFindMySizeVisible(false)}
        onSelectRecommendedSize={(size) => setRecommendedSize(size)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    zIndex: 20,
  },
  floatingBrandPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
  recommendationHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  bottomBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
});
