// Shoplon Expo - Cart Item Card Component
// Recreated from Flutter Cart_1.png - Cart_6.png
// Features product thumbnail, brand, title, variant attributes, price, quantity controls, and delete

import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { TrashDeleteIcon } from '../icons/CartIcons';
import { CartItem } from '../../context/CartContext';

interface CartItemCardProps {
  item: CartItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
}

export const CartItemCard: React.FC<CartItemCardProps> = ({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}) => {
  const { colors, isDark } = useTheme();

  const unitPrice = item.priceAfterDiscount ?? item.price;
  const hasDiscount = item.priceAfterDiscount !== undefined;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9',
        },
      ]}
    >
      {/* Product Image */}
      <View style={styles.imageWrapper}>
        <Image
          source={{ uri: item.image }}
          style={styles.thumbnail}
          resizeMode="cover"
        />
      </View>

      {/* Product Details & Actions */}
      <View style={styles.detailsCol}>
        {/* Top Row: Brand & Delete */}
        <View style={styles.topRow}>
          <AppText style={[styles.brandText, { color: colors.textSecondary }]}>
            {item.brandName || "LILYS CLOTHES"}
          </AppText>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onRemove}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.deleteBtn}
          >
            <TrashDeleteIcon size={18} color={isDark ? '#FF6B6B' : '#EA5B5B'} />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <AppText
          style={[styles.titleText, { color: colors.text }]}
          numberOfLines={2}
        >
          {item.title}
        </AppText>

        {/* Variant Info: Color Dot & Size */}
        <View style={styles.variantRow}>
          <View
            style={[
              styles.colorDot,
              { backgroundColor: item.color.hex || '#6D4C41' },
            ]}
          />
          <AppText style={[styles.variantText, { color: colors.textSecondary }]}>
            {item.color.name}
          </AppText>
          <AppText style={[styles.variantDivider, { color: colors.textSecondary }]}>
            {' · '}
          </AppText>
          <AppText style={[styles.variantText, { color: colors.textSecondary }]}>
            Size: {item.size}
          </AppText>
        </View>

        {/* Bottom Row: Price & Quantity Controls */}
        <View style={styles.bottomRow}>
          {/* Price */}
          <View style={styles.priceContainer}>
            <AppText style={[styles.unitPrice, { color: colors.primary }]}>
              {`$${unitPrice.toFixed(2)}`}
            </AppText>
            {hasDiscount && (
              <AppText
                style={[
                  styles.originalPrice,
                  { color: isDark ? 'rgba(255, 255, 255, 0.4)' : '#A2A2A5' },
                ]}
              >
                {`$${item.price.toFixed(2)}`}
              </AppText>
            )}
          </View>

          {/* Quantity Controls */}
          <View
            style={[
              styles.quantityBox,
              {
                backgroundColor: isDark ? '#16161E' : '#F3F3F4',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#E8E8E9',
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onDecrement}
              style={styles.qtyBtn}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <AppText style={[styles.qtyBtnText, { color: colors.text }]}>−</AppText>
            </TouchableOpacity>

            <AppText style={[styles.qtyNumber, { color: colors.text }]}>
              {item.quantity}
            </AppText>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onIncrement}
              style={styles.qtyBtn}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <AppText style={[styles.qtyBtnText, { color: colors.text }]}>+</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  imageWrapper: {
    width: 90,
    height: 104,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F3F3F4',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  detailsCol: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  brandText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  deleteBtn: {
    padding: 2,
  },
  titleText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginBottom: 6,
  },
  variantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  variantText: {
    fontSize: 11,
    fontWeight: '500',
  },
  variantDivider: {
    fontSize: 11,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unitPrice: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  originalPrice: {
    fontSize: 12,
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
  quantityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  qtyBtn: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  qtyNumber: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 8,
    minWidth: 24,
    textAlign: 'center',
  },
});
