import React from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Heart, Sparkles } from 'lucide-react-native';
import { Product } from '../../types/shop';
import { useShop } from '../../context/ShopContext';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../../theme';

interface ProductCardProps {
  product: Product;
  width?: number;
  style?: any;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DEFAULT_CARD_WIDTH = (SCREEN_WIDTH - spacing.lg * 2 - spacing.md) / 2;

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  width = DEFAULT_CARD_WIDTH,
  style,
}) => {
  const router = useRouter();
  const { isInWishlist, toggleWishlist } = useShop();
  const isFavorite = isInWishlist(product.id);

  const handlePress = () => {
    router.push({
      pathname: '/product/[id]',
      params: { id: product.id },
    });
  };

  const handleWishlistPress = (e: any) => {
    e.stopPropagation?.();
    toggleWishlist(product);
  };

  return (
    <Pressable
      style={[styles.card, { width }, style]}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`View ${product.name}`}
    >
      {/* Image Container */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.productImage}
          resizeMode="cover"
        />

        {/* Wishlist Heart Button */}
        <Pressable
          style={[
            styles.wishlistButton,
            isFavorite && styles.wishlistButtonActive,
          ]}
          onPress={handleWishlistPress}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart
            size={16}
            color={isFavorite ? colors.error : colors.shopPrimaryText}
            fill={isFavorite ? colors.error : 'transparent'}
            strokeWidth={1.8}
          />
        </Pressable>

        {/* Collection / New Arrival Badge */}
        {product.isNewArrival && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}
      </View>

      {/* Product Details */}
      <View style={styles.detailsBox}>
        {/* AI Closet Match Tag */}
        {product.matchedWardrobePieces && product.matchedWardrobePieces.length > 0 && (
          <View style={styles.matchPill}>
            <Sparkles size={10} color={colors.accentDark} style={{ marginRight: 3 }} />
            <Text style={styles.matchPillText}>
              COORDINATES ({product.matchedWardrobePieces.length})
            </Text>
          </View>
        )}

        <Text style={styles.productName} numberOfLines={1}>
          {product.name}
        </Text>

        <View style={styles.collectionAndColorsRow}>
          <Text style={styles.collectionName} numberOfLines={1}>
            {product.collection}
          </Text>
          {product.colors && product.colors.length > 0 && (
            <View style={styles.colorDotsRow}>
              {product.colors.slice(0, 3).map((c, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c.hex },
                    c.name.toLowerCase() === 'white' && styles.colorDotWhite,
                  ]}
                />
              ))}
              {product.colors.length > 3 && (
                <Text style={styles.moreColorsText}>+{product.colors.length - 3}</Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.priceText}>
            ₹ {product.price.toLocaleString('en-IN')}
          </Text>
          {product.originalPrice && product.originalPrice > product.price && (
            <Text style={styles.originalPriceText}>
              ₹ {product.originalPrice.toLocaleString('en-IN')}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.shopCardBackground,
    marginBottom: spacing.lg,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: colors.shopSecondaryBackground,
    position: 'relative',
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  wishlistButtonActive: {
    backgroundColor: colors.white,
  },
  newBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(23, 23, 23, 0.85)',
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  newBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  detailsBox: {
    paddingTop: 8,
    paddingHorizontal: 2,
  },
  matchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  matchPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  productName: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.shopPrimaryText,
    letterSpacing: 0.2,
    lineHeight: 16,
  },
  collectionAndColorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  collectionName: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: 0.3,
    flex: 1,
  },
  colorDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.15)',
  },
  colorDotWhite: {
    borderColor: '#CCCCCC',
  },
  moreColorsText: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    marginLeft: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  priceText: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.shopPrimaryText,
  },
  originalPriceText: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    textDecorationLine: 'line-through',
  },
});
