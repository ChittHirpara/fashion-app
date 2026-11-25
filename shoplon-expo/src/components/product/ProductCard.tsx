// Shoplon Expo - Editorial Portrait Product Card (Zara / COS 3:4 Silhouette)
// Tall portrait photography, crisp hairline border, multi-angle dot switcher & Express Quick-Add

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTheme, RAW_COLORS } from '../../theme';
import { AppText } from '../AppText';
import { BookmarkToggleIcon } from '../icons/HomeIcons';
import { useBookmarks } from '../../context/BookmarkContext';
import { Product } from '../../data/products';
import { QuickAddModal } from './QuickAddModal';

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  showBookmark?: boolean;
  showQuickAdd?: boolean;
  cardWidth?: number;
}

const DEFAULT_CARD_WIDTH = 160;
const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  showBookmark = true,
  showQuickAdd = true,
  cardWidth = DEFAULT_CARD_WIDTH,
}) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const bookmarked = isBookmarked(product.id);

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [product.image];
  const [currentAngleIndex, setCurrentAngleIndex] = useState(0);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const cardScale = useSharedValue(1);
  const heartScale = useSharedValue(1);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handlePressIn = () => {
    cardScale.value = withSpring(0.97, { damping: 16, stiffness: 280 });
  };

  const handlePressOut = () => {
    cardScale.value = withSpring(1, { damping: 16, stiffness: 280 });
  };

  const handleCardPress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push({
        pathname: '/product-details',
        params: { id: product.id },
      });
    }
  };

  const handleBookmarkToggle = (e: any) => {
    e.stopPropagation();
    heartScale.value = withSequence(
      withSpring(1.4, { damping: 8, stiffness: 350 }),
      withSpring(1, { damping: 12, stiffness: 250 })
    );
    toggleBookmark(product);
  };

  const handleCycleAngle = (e: any) => {
    e.stopPropagation();
    if (images.length > 1) {
      setCurrentAngleIndex((prev) => (prev + 1) % images.length);
    }
  };

  const cardHeight = Math.round(cardWidth * 1.72);
  const imageHeight = Math.round(cardWidth * 1.24);

  return (
    <>
      <AnimatedTouchable
        activeOpacity={0.9}
        onPress={handleCardPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.cardContainer,
          cardAnimatedStyle,
          {
            width: cardWidth,
            height: cardHeight,
            borderColor: isDark
              ? 'rgba(255, 255, 255, 0.09)'
              : 'rgba(17, 17, 22, 0.08)',
            backgroundColor: isDark ? '#181820' : '#FFFFFF',
          },
        ]}
      >
        {/* Full-bleed Portrait Photography */}
        <View style={[styles.imageWrapper, { height: imageHeight }]}>
          <ExpoImage
            source={{ uri: images[currentAngleIndex] }}
            style={styles.image}
            contentFit="cover"
            transition={220}
          />

          {/* Top Left: New In or Sale Tag */}
          <View style={styles.topTagsRow}>
            {product.discountPercent !== undefined ? (
              <View style={styles.discountBadge}>
                <AppText style={styles.discountText}>
                  {`-${product.discountPercent}%`}
                </AppText>
              </View>
            ) : product.isNewIn ? (
              <View style={styles.newInBadge}>
                <AppText style={styles.newInText}>NEW IN</AppText>
              </View>
            ) : (
              <View />
            )}

            {showBookmark && (
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={handleBookmarkToggle}
                style={styles.bookmarkButton}
              >
                <Animated.View style={heartAnimatedStyle}>
                  <BookmarkToggleIcon
                    isBookmarked={bookmarked}
                    size={15}
                    color={bookmarked ? RAW_COLORS.champagne : '#FFFFFF'}
                  />
                </Animated.View>
              </TouchableOpacity>
            )}
          </View>

          {/* Bottom-Left: Multi-Angle Switcher Pill */}
          {images.length > 1 && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleCycleAngle}
              style={styles.angleSwitcherPill}
              accessibilityLabel="Switch photo angle"
            >
              {images.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.miniDot,
                    {
                      backgroundColor:
                        i === currentAngleIndex
                          ? '#FFFFFF'
                          : 'rgba(255, 255, 255, 0.42)',
                      width: i === currentAngleIndex ? 10 : 3.5,
                    },
                  ]}
                />
              ))}
            </TouchableOpacity>
          )}

          {/* Bottom-Right: Glassmorphic Express Quick-Add (+) Button */}
          {showQuickAdd && (
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={(e) => {
                e.stopPropagation();
                setIsQuickAddOpen(true);
              }}
              style={styles.quickAddButton}
            >
              <AppText style={styles.quickAddPlus}>+</AppText>
            </TouchableOpacity>
          )}
        </View>

        {/* Minimalist Editorial Product Metadata */}
        <View style={styles.infoWrapper}>
          <AppText
            style={[
              styles.brandName,
              {
                color: isDark
                  ? RAW_COLORS.champagne
                  : RAW_COLORS.champagneDark,
              },
            ]}
            numberOfLines={1}
          >
            {product.brandName.toUpperCase()}
          </AppText>

          <AppText
            style={[styles.productTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {product.title}
          </AppText>

          <View style={styles.spacer} />

          <View style={styles.priceRow}>
            {product.priceAfterDiscount !== undefined ? (
              <>
                <AppText style={[styles.activePrice, { color: colors.text }]}>
                  {`$${product.priceAfterDiscount}`}
                </AppText>
                <AppText
                  style={[
                    styles.originalPrice,
                    { color: isDark ? 'rgba(255, 255, 255, 0.4)' : '#9C9CA2' },
                  ]}
                >
                  {`$${product.price}`}
                </AppText>
              </>
            ) : (
              <AppText style={[styles.activePrice, { color: colors.text }]}>
                {`$${product.price}`}
              </AppText>
            )}
          </View>
        </View>
      </AnimatedTouchable>

      {/* Express Quick-Add Bottom Sheet */}
      <QuickAddModal
        visible={isQuickAddOpen}
        product={product}
        onClose={() => setIsQuickAddOpen(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 4,
    borderWidth: 0.5,
    overflow: 'hidden',
  },
  imageWrapper: {
    width: '100%',
    position: 'relative',
    backgroundColor: '#ECEBEF',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topTagsRow: {
    position: 'absolute',
    top: 7,
    left: 7,
    right: 7,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  discountBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    backgroundColor: RAW_COLORS.crimsonSale,
    borderRadius: 2,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  newInBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    backgroundColor: 'rgba(17, 17, 22, 0.78)',
    borderRadius: 2,
  },
  newInText: {
    color: '#F5EFE6',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  bookmarkButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(17, 17, 22, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  angleSwitcherPill: {
    position: 'absolute',
    bottom: 7,
    left: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 4.5,
    borderRadius: 10,
    backgroundColor: 'rgba(17, 17, 22, 0.5)',
    zIndex: 2,
  },
  miniDot: {
    height: 3.5,
    borderRadius: 2,
  },
  quickAddButton: {
    position: 'absolute',
    bottom: 7,
    right: 7,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(17, 17, 22, 0.82)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  quickAddPlus: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 18,
    marginTop: -1,
  },
  infoWrapper: {
    flex: 1,
    paddingHorizontal: 9,
    paddingVertical: 8,
  },
  brandName: {
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1.0,
  },
  productTitle: {
    fontSize: 11.5,
    fontWeight: '500',
    marginTop: 2.5,
    lineHeight: 15,
  },
  spacer: {
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  activePrice: {
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.2,
  },
  originalPrice: {
    fontSize: 10,
    textDecorationLine: 'line-through',
  },
});
