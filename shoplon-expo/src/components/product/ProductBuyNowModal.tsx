// Shoplon Expo - Replicated ProductBuyNowModal
// Replicates Flutter lib/screens/product/views/product_buy_now_screen.dart

import React, { useState, useEffect } from 'react';
import {
  View,
  Modal,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { BookmarkToggleIcon } from '../icons/HomeIcons';
import { ProductUnitPrice } from './ProductUnitPrice';
import { ProductQuantitySelector } from './ProductQuantitySelector';
import { ProductColorSelector } from './ProductColorSelector';
import { ProductSizeSelector } from './ProductSizeSelector';
import { ProductListTile } from './ProductListTile';
import { ProductCartButton } from './ProductCartButton';
import { AddedToCartModal } from './AddedToCartModal';
import { useBookmarks } from '../../context/BookmarkContext';
import { useCart } from '../../context/CartContext';
import { Product } from '../../data/products';

interface ProductBuyNowModalProps {
  visible: boolean;
  product: Product;
  onClose: () => void;
  initialSize?: string | null;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const ProductBuyNowModal: React.FC<ProductBuyNowModalProps> = ({
  visible,
  product,
  onClose,
  initialSize,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { addItem } = useCart();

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

  useEffect(() => {
    if (visible && initialSize) {
      const normalized = initialSize === 'XS' ? 'S' : initialSize;
      const idx = SIZE_OPTIONS.indexOf(normalized);
      if (idx !== -1) {
        setSelectedSizeIndex(idx);
      }
    }
  }, [visible, initialSize]);

  const bookmarked = isBookmarked(product.id);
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

  const handleOpenSizeGuide = () => {
    onClose();
    router.push('/size-guide');
  };

  const handleCheckStores = () => {
    Alert.alert(
      'Store Pickup Availability',
      'In-store pickup available at Shoplon Flagship Store, New York and 12 nearby retail partners.'
    );
  };

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        transparent
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.sheetContainer,
              {
                backgroundColor: colors.background,
                maxHeight: SCREEN_HEIGHT * 0.92,
              },
            ]}
          >
            {/* Top Navigation Row */}
            <View style={[styles.navHeader, { paddingTop: 12 }]}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onClose}
                style={[styles.circleBtn, { backgroundColor: colors.surface }]}
              >
                <AppText style={{ fontSize: 18, color: colors.text }}>✕</AppText>
              </TouchableOpacity>

              <AppText
                style={[styles.navTitle, { color: colors.text }]}
                numberOfLines={1}
              >
                {product.title}
              </AppText>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => toggleBookmark(product)}
                style={[styles.circleBtn, { backgroundColor: colors.surface }]}
              >
                <BookmarkToggleIcon
                  isBookmarked={bookmarked}
                  size={18}
                  color={bookmarked ? colors.primary : colors.text}
                />
              </TouchableOpacity>
            </View>

            {/* Scrollable Configuration Body */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 16 }}
            >
              {/* Product Hero Image (AspectRatio 1.05) */}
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
                  onPress={handleOpenSizeGuide}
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
                  onPress={handleCheckStores}
                />
              </View>
            </ScrollView>

            {/* Bottom Add to Cart Bar */}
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
          </View>
        </View>
      </Modal>

      {/* Added To Cart Confirmation Modal */}
      <AddedToCartModal
        visible={showAddedModal}
        onClose={() => {
          setShowAddedModal(false);
          onClose();
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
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
    borderTopWidth: 1,
  },
});
