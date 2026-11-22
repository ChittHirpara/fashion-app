// Shoplon Expo - Standalone Buy Now Screen
// Replicated from Flutter lib/screens/product/views/product_buy_now_screen.dart

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { BookmarkToggleIcon } from '../src/components/icons/HomeIcons';
import { ProductUnitPrice } from '../src/components/product/ProductUnitPrice';
import { ProductQuantitySelector } from '../src/components/product/ProductQuantitySelector';
import { ProductColorSelector } from '../src/components/product/ProductColorSelector';
import { ProductSizeSelector } from '../src/components/product/ProductSizeSelector';
import { ProductListTile } from '../src/components/product/ProductListTile';
import { ProductCartButton } from '../src/components/product/ProductCartButton';
import { AddedToCartModal } from '../src/components/product/AddedToCartModal';
import { useBookmarks } from '../src/context/BookmarkContext';
import { useCart } from '../src/context/CartContext';
import { findProductById, DEMO_POPULAR_PRODUCTS } from '../src/data/products';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function BuyNowScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { addItem } = useCart();

  const product = (id ? findProductById(id) : null) || DEMO_POPULAR_PRODUCTS[0];
  const bookmarked = isBookmarked(product.id);

  const [quantity, setQuantity] = useState(1);
  const [selectedColorIndex, setSelectedColorIndex] = useState(2);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(1);
  const [showAddedModal, setShowAddedModal] = useState(false);

  const COLOR_OPTIONS = [
    { name: 'Coral Red', hex: '#EA6262' },
    { name: 'Olive Green', hex: '#B1CC63' },
    { name: 'Warm Amber', hex: '#FFBF5F' },
    { name: 'Mint Aqua', hex: '#9FE1DD' },
    { name: 'Lavender', hex: '#C482DB' },
  ];
  const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL'];

  const unitPrice = product.priceAfterDiscount ?? product.price;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    addItem(product, {
      color: COLOR_OPTIONS[selectedColorIndex] || COLOR_OPTIONS[0],
      size: SIZE_OPTIONS[selectedSizeIndex] || 'M',
      quantity,
    });
    setShowAddedModal(true);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.circleBackBtn, { backgroundColor: colors.surface }]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <AppText
          style={[styles.headerTitle, { color: colors.text }]}
          numberOfLines={1}
        >
          {product.title}
        </AppText>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => toggleBookmark(product)}
          style={[styles.circleBackBtn, { backgroundColor: colors.surface }]}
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
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
      >
        {/* Product Image (AspectRatio 1.05) */}
        <View style={styles.imageBox}>
          <Image
            source={{ uri: product.image }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        {/* Unit Price & Quantity Row */}
        <View style={styles.priceQuantityRow}>
          <View style={{ flex: 1 }}>
            <ProductUnitPrice
              price={product.price}
              priceAfterDiscount={product.priceAfterDiscount}
            />
          </View>
          <ProductQuantitySelector
            quantity={quantity}
            onIncrement={() => setQuantity((q) => q + 1)}
            onDecrement={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
          />
        </View>

        <View
          style={[
            styles.divider,
            { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9' },
          ]}
        />

        {/* Color Selector */}
        <ProductColorSelector
          selectedIndex={selectedColorIndex}
          onSelectColor={setSelectedColorIndex}
        />

        {/* Size Selector */}
        <ProductSizeSelector
          selectedIndex={selectedSizeIndex}
          onSelectSize={setSelectedSizeIndex}
        />

        {/* Size Guide List Tile */}
        <View style={{ marginVertical: 8 }}>
          <ProductListTile
            title="Size guide"
            svgType="sizeguide"
            isShowBottomBorder
            onPress={() => router.push('/size-guide')}
          />
        </View>

        {/* Store Pickup Availability Section */}
        <View style={styles.storesSection}>
          <AppText style={[styles.storesHeading, { color: colors.text }]}>
            Store pickup availability
          </AppText>
          <AppText
            style={[
              styles.storesBody,
              { color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#737378' },
            ]}
          >
            Select a size to check store availability and In-Store pickup options.
          </AppText>
        </View>

        {/* Check Stores List Tile */}
        <View style={{ marginTop: 8 }}>
          <ProductListTile
            title="Check stores"
            svgType="stores"
            isShowBottomBorder
            onPress={() =>
              Alert.alert(
                'Store Pickup Availability',
                'In-store pickup available at Shoplon Flagship Store, New York and 12 nearby retail partners.'
              )
            }
          />
        </View>
      </ScrollView>

      {/* Bottom Cart Button */}
      <View
        style={[
          styles.bottomBarWrapper,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.borderLight,
          },
        ]}
      >
        <ProductCartButton
          price={totalPrice}
          title="Add to cart"
          subTitle="Total price"
          onPress={handleAddToCart}
        />
      </View>

      <AddedToCartModal
        visible={showAddedModal}
        onClose={() => setShowAddedModal(false)}
      />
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
  },
  circleBackBtn: {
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
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  imageBox: {
    width: SCREEN_WIDTH - 32,
    aspectRatio: 1.05,
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F3F3F4',
    marginBottom: 12,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  priceQuantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  storesSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  storesHeading: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  storesBody: {
    fontSize: 12,
    lineHeight: 18,
  },
  bottomBarWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
});
