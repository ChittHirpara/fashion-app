// Shoplon Expo - Replicated Horizontal Secondary Product Card
// Exact Flutter OutlinedButton(minimumSize: 256x114, maximumSize: 256x114, padding: 8)
// Source: Flutter lib/components/product/secondary_product_card.dart
// Enhanced with Reanimated tactile spring press, smooth heart bounce, and high-res imagery

import React from 'react';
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

interface SecondaryProductCardProps {
  product: Product;
  onPress?: () => void;
  showBookmark?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const SecondaryProductCard: React.FC<SecondaryProductCardProps> = ({
  product,
  onPress,
  showBookmark = true,
}) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const bookmarked = isBookmarked(product.id);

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
    cardScale.value = withSpring(0.97, { damping: 15, stiffness: 280 });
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

  return (
    <AnimatedTouchable
      activeOpacity={0.88}
      onPress={handleCardPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.cardContainer,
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
      {/* Left Product Image (AspectRatio 1.15) */}
      <View style={styles.imageWrapper}>
        <ExpoImage
          source={{ uri: product.image }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />

        {product.discountPercent !== undefined && (
          <View style={styles.discountBadge}>
            <AppText style={styles.discountText}>
              {`${product.discountPercent}% off`}
            </AppText>
          </View>
        )}

        {showBookmark && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleBookmarkToggle}
            style={styles.bookmarkButton}
          >
            <Animated.View style={heartAnimatedStyle}>
              <BookmarkToggleIcon
                isBookmarked={bookmarked}
                size={14}
                color={bookmarked ? colors.primary : '#FFFFFF'}
              />
            </Animated.View>
          </TouchableOpacity>
        )}
      </View>

      {/* Right Column: Details */}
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
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: 256,
    height: 114,
    borderRadius: 8,
    borderWidth: 1,
    padding: 8,
    flexDirection: 'row',
  },
  imageWrapper: {
    height: '100%',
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
    top: 4,
    right: 4,
    height: 14,
    paddingHorizontal: 4,
    backgroundColor: '#EA5455',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '600',
  },
  bookmarkButton: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoWrapper: {
    flex: 1,
    paddingLeft: 10,
    justifyContent: 'space-between',
  },
  brandName: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  productTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
    lineHeight: 16,
  },
  spacer: {
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
