// Shoplon Expo - Replicated Vertical Product Card with Micro-Interactions
// Exact Flutter OutlinedButton(minimumSize: 140x220, maximumSize: 140x220, padding: 8)
// Source: Flutter lib/components/product/product_card.dart
// Enhanced with Reanimated tactile spring press, swipeable multi-angle photos & Express Quick-Add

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
import { useTheme } from '../../theme';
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

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  showBookmark = true,
  showQuickAdd = true,
  cardWidth,
}) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const bookmarked = isBookmarked(product.id);

  // Multi-angle editorial photos list
  const images = product.images && product.images.length > 0
    ? product.images
    : [product.image];
  const [currentAngleIndex, setCurrentAngleIndex] = useState(0);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  // Tactile press spring animation
  const cardScale = useSharedValue(1);
  // Heart bounce animation
  const heartScale = useSharedValue(1);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handlePressIn = () => {
    cardScale.value = withSpring(0.96, { damping: 15, stiffness: 280 });
  };

  const handlePressOut = () => {
    cardScale.value = withSpring(1, { damping: 15, stiffness: 280 });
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
    } else {
      handleCardPress();
    }
  };

  return (
    <>
      <AnimatedTouchable
        activeOpacity={0.88}
        onPress={handleCardPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.cardContainer,
          cardWidth
            ? {
                width: cardWidth,
                height: Math.round(cardWidth * 1.48),
              }
            : null,
          cardAnimatedStyle,
          {
            borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E8E8E9',
            backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDark ? 0.25 : 0.05,
            shadowRadius: 4,
            elevation: 2,
          },
        ]}
      >
        {/* Product Image Box (AspectRatio 1.15) - tapping opens details; angle pill cycles angles */}
        <View style={styles.imageWrapper}>
          <ExpoImage
            source={{ uri: images[currentAngleIndex] }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />

          {/* Discount Badge (top-right, red #EA5455) */}
          {product.discountPercent !== undefined && (
            <View style={styles.discountBadge}>
              <AppText style={styles.discountText}>
                {`${product.discountPercent}% off`}
              </AppText>
            </View>
          )}

          {/* Favorite / Bookmark Toggle with Animated Bounce (top-left) */}
          {showBookmark && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleBookmarkToggle}
              style={styles.bookmarkButton}
            >
              <Animated.View style={heartAnimatedStyle}>
                <BookmarkToggleIcon
                  isBookmarked={bookmarked}
                  size={16}
                  color={bookmarked ? colors.primary : '#FFFFFF'}
                />
              </Animated.View>
            </TouchableOpacity>
          )}

          {/* Dedicated Multi-Angle Photo Switcher Pill (tapping cycles lookbook angles) */}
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
                          : 'rgba(255, 255, 255, 0.45)',
                      width: i === currentAngleIndex ? 10 : 3.5,
                    },
                  ]}
                />
              ))}
            </TouchableOpacity>
          )}

          {/* Zara-Style Express Quick-Add (+) Button */}
          {showQuickAdd && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={(e) => {
                e.stopPropagation();
                setIsQuickAddOpen(true);
              }}
              style={[
                styles.quickAddButton,
                {
                  backgroundColor: colors.primary,
                },
              ]}
            >
              <AppText style={styles.quickAddPlus}>+</AppText>
            </TouchableOpacity>
          )}
        </View>

        {/* Product Information */}
        <View style={styles.infoWrapper}>
          <AppText
            style={[
              styles.brandName,
              { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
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

          {/* Price Row (Flutter Price Cyan #31B0D8) */}
          <View style={styles.priceRow}>
            {product.priceAfterDiscount !== undefined ? (
              <>
                <AppText style={styles.discountedPrice}>
                  {`$${product.priceAfterDiscount}`}
                </AppText>
                <AppText
                  style={[
                    styles.originalPrice,
                    { color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#A2A2A5' },
                  ]}
                >
                  {`$${product.price}`}
                </AppText>
              </>
            ) : (
              <AppText style={styles.discountedPrice}>{`$${product.price}`}</AppText>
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
    width: 140,
    height: 220,
    borderRadius: 8,
    borderWidth: 1,
    padding: 8,
    justifyContent: 'space-between',
  },
  imageWrapper: {
    width: '100%',
    aspectRatio: 1.15,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F3F3F4',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    height: 16,
    paddingHorizontal: 6,
    backgroundColor: '#EA5455',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  bookmarkButton: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  angleSwitcherPill: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    zIndex: 2,
  },
  miniDot: {
    height: 3.5,
    borderRadius: 2,
  },
  quickAddButton: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
  },
  quickAddPlus: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 18,
    marginTop: -1,
  },
  infoWrapper: {
    flex: 1,
    paddingTop: 6,
    justifyContent: 'flex-start',
  },
  brandName: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  productTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 3,
    lineHeight: 16,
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
  discountedPrice: {
    color: '#31B0D8',
    fontWeight: '700',
    fontSize: 12,
  },
  originalPrice: {
    fontSize: 10,
    textDecorationLine: 'line-through',
  },
});
