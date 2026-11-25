// Shoplon Expo - Express "Quick Add" Bottom Sheet
// Inspired by Zara's 1-second size & color selector directly from cards

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { useCart } from '../../context/CartContext';
import { AppText } from '../AppText';
import { Product } from '../../data/products';

interface QuickAddModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onAddedToBag?: () => void;
}

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const COLOR_OPTIONS = [
  { name: 'Obsidian Black', hex: '#16161E' },
  { name: 'Camel Tan', hex: '#C19A6B' },
  { name: 'Chalk White', hex: '#F5F5F0' },
];

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  visible,
  product,
  onClose,
  onAddedToBag,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { addItem } = useCart();

  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  if (!product) return null;

  const effectivePrice = product.priceAfterDiscount ?? product.price;

  const handleAddToCart = () => {
    if (isAdding || isAdded) return;
    setIsAdding(true);

    addItem(product, {
      color: selectedColor,
      size: selectedSize,
      quantity: 1,
    });

    setTimeout(() => {
      setIsAdding(false);
      setIsAdded(true);
      if (onAddedToBag) onAddedToBag();
      setTimeout(() => {
        setIsAdded(false);
        onClose();
      }, 550);
    }, 180);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          style={styles.backdropTouch}
        />

        <View
          style={[
            styles.sheetContainer,
            {
              backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
              paddingBottom: Math.max(insets.bottom, 20),
            },
          ]}
        >
          {/* Drag Handle Indicator */}
          <View style={styles.handleContainer}>
            <View
              style={[
                styles.handleBar,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.2)'
                    : 'rgba(0, 0, 0, 0.15)',
                },
              ]}
            />
          </View>

          {/* Product Header Row */}
          <View style={styles.productRow}>
            <ExpoImage
              source={{ uri: product.image }}
              style={styles.productImage}
              contentFit="cover"
              transition={200}
            />

            <View style={styles.infoCol}>
              <AppText
                style={[
                  styles.brandName,
                  { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
                ]}
              >
                {product.brandName.toUpperCase()}
              </AppText>
              <AppText
                style={[styles.productTitle, { color: colors.text }]}
                numberOfLines={2}
              >
                {product.title}
              </AppText>

              <View style={styles.priceRow}>
                <AppText style={styles.activePrice}>
                  {`$${effectivePrice}`}
                </AppText>
                {product.priceAfterDiscount !== undefined && (
                  <AppText
                    style={[
                      styles.originalPrice,
                      {
                        color: isDark
                          ? 'rgba(255, 255, 255, 0.4)'
                          : '#A2A2A5',
                      },
                    ]}
                  >
                    {`$${product.price}`}
                  </AppText>
                )}
                {product.discountPercent !== undefined && (
                  <View style={styles.discountPill}>
                    <AppText style={styles.discountPillText}>
                      {`${product.discountPercent}% OFF`}
                    </AppText>
                  </View>
                )}
              </View>
            </View>
          </View>

          <View
            style={[
              styles.hairlineDivider,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : '#EAEAED',
              },
            ]}
          />

          {/* Size Selector */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <AppText style={[styles.sectionLabel, { color: colors.text }]}>
                SELECT SIZE
              </AppText>
              <AppText style={styles.sizeGuideHint}>ZARA STANDARD FIT</AppText>
            </View>

            <View style={styles.sizesRow}>
              {AVAILABLE_SIZES.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <TouchableOpacity
                    key={size}
                    activeOpacity={0.8}
                    onPress={() => setSelectedSize(size)}
                    style={[
                      styles.sizePill,
                      {
                        borderColor: isSelected
                          ? colors.primary
                          : isDark
                          ? 'rgba(255, 255, 255, 0.15)'
                          : '#E4E4E8',
                        backgroundColor: isSelected
                          ? colors.primary
                          : 'transparent',
                      },
                    ]}
                  >
                    <AppText
                      style={[
                        styles.sizePillText,
                        {
                          color: isSelected
                            ? '#FFFFFF'
                            : isDark
                            ? '#E8E8E9'
                            : '#16161E',
                        },
                      ]}
                    >
                      {size}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Color Selector */}
          <View style={styles.sectionBlock}>
            <AppText style={[styles.sectionLabel, { color: colors.text }]}>
              SELECT SHADE: <AppText style={styles.shadeName}>{selectedColor.name}</AppText>
            </AppText>

            <View style={styles.colorsRow}>
              {COLOR_OPTIONS.map((c, idx) => {
                const isSelected = selectedColor.name === c.name;
                return (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.8}
                    onPress={() => setSelectedColor(c)}
                    style={[
                      styles.colorRing,
                      {
                        borderColor: isSelected ? colors.primary : 'transparent',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor: c.hex,
                          borderWidth: c.hex === '#F5F5F0' ? 1 : 0,
                          borderColor: '#D0D0D5',
                        },
                      ]}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Fast Dispatch Dispatch Tag */}
          <View style={styles.dispatchRow}>
            <View style={styles.greenBeacon} />
            <AppText
              style={[
                styles.dispatchText,
                { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#666670' },
              ]}
            >
              In Stock • Express carbon-neutral dispatch in 24 hours
            </AppText>
          </View>

          {/* Action Button */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleAddToCart}
            disabled={isAdding || isAdded}
            style={[
              styles.addButton,
              { backgroundColor: isAdded ? '#00C569' : colors.primary },
            ]}
          >
            <AppText style={styles.addButtonText}>
              {isAdded
                ? `✓ ADDED SIZE ${selectedSize} TO BAG`
                : isAdding
                ? 'ADDING TO BAG...'
                : `ADD TO BAG • $${effectivePrice}`}
            </AppText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  backdropTouch: {
    flex: 1,
  },
  sheetContainer: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 20,
    paddingTop: 10,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 14,
  },
  productImage: {
    width: 68,
    height: 84,
    borderRadius: 6,
    backgroundColor: '#F3F3F4',
  },
  infoCol: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  productTitle: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activePrice: {
    color: '#31B0D8',
    fontSize: 14,
    fontWeight: '800',
  },
  originalPrice: {
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  discountPill: {
    backgroundColor: '#EA5455',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  discountPillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  hairlineDivider: {
    height: 1,
    width: '100%',
    marginVertical: 12,
  },
  sectionBlock: {
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  shadeName: {
    fontWeight: '500',
  },
  sizeGuideHint: {
    fontSize: 10,
    fontWeight: '600',
    color: '#7B61FF',
  },
  sizesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sizePill: {
    flex: 1,
    height: 40,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizePillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  colorRing: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  dispatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 6,
  },
  greenBeacon: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  dispatchText: {
    fontSize: 11,
    fontWeight: '500',
  },
  addButton: {
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});
