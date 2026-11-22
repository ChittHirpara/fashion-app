// Shoplon Expo - Luxury Brand Stories & Boutiques Horizontal Bar
// High-end fashion branding component with animated brand avatars

import React from 'react';
import {
  ScrollView,
  View,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { BrandItem, FEATURED_BRANDS } from '../../data/products';

interface BrandStoriesBarProps {
  onSelectBrand?: (brand: BrandItem) => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function BrandStoryItem({
  brand,
  isFirst,
  isLast,
  onPress,
}: {
  brand: BrandItem;
  isFirst: boolean;
  isLast: boolean;
  onPress: () => void;
}) {
  const { colors, isDark } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 14, stiffness: 240 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 240 });
  };

  return (
    <AnimatedTouchable
      activeOpacity={0.88}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.brandItemContainer,
        animatedStyle,
        {
          marginLeft: isFirst ? 16 : 10,
          marginRight: isLast ? 16 : 4,
        },
      ]}
    >
      {/* Brand Circular Avatar with Luxury Gradient/Primary Ring */}
      <View
        style={[
          styles.ringBorder,
          {
            borderColor: colors.primary,
          },
        ]}
      >
        <View
          style={[
            styles.avatarInner,
            {
              backgroundColor: brand.bgColor || (isDark ? '#23232E' : '#F4F4F6'),
            },
          ]}
        >
          {/* Authentic Real Brand Emoji */}
          <AppText style={styles.brandEmoji}>{brand.emoji}</AppText>

          {/* Micro Monogram Chip */}
          <View style={styles.monogramChip}>
            <AppText style={styles.monogramChipText}>{brand.logoText}</AppText>
          </View>
        </View>

        {/* Verified Badge */}
        {brand.verified && (
          <View
            style={[
              styles.verifiedBadge,
              { backgroundColor: colors.primary },
            ]}
          >
            <AppText style={styles.verifiedCheck}>✓</AppText>
          </View>
        )}
      </View>

      {/* Brand Monogram Name */}
      <AppText
        style={[
          styles.brandLabel,
          { color: isDark ? '#FFFFFF' : '#16161E' },
        ]}
        numberOfLines={1}
      >
        {brand.name}
      </AppText>

      {/* Mini Tagline / Category */}
      <AppText
        style={[
          styles.brandCategory,
          { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
        ]}
        numberOfLines={1}
      >
        {brand.category}
      </AppText>
    </AnimatedTouchable>
  );
}

export const BrandStoriesBar: React.FC<BrandStoriesBarProps> = ({
  onSelectBrand,
}) => {
  const router = useRouter();

  const handleBrandPress = (brand: BrandItem) => {
    if (onSelectBrand) {
      onSelectBrand(brand);
    } else {
      router.push({
        pathname: '/on-sale',
        params: { brand: brand.name },
      });
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollList}
    >
      {FEATURED_BRANDS.map((brand, index) => (
        <BrandStoryItem
          key={brand.id}
          brand={brand}
          isFirst={index === 0}
          isLast={index === FEATURED_BRANDS.length - 1}
          onPress={() => handleBrandPress(brand)}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollList: {
    paddingVertical: 6,
    alignItems: 'center',
  },
  brandItemContainer: {
    alignItems: 'center',
    width: 72,
  },
  ringBorder: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  brandEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  monogramChip: {
    position: 'absolute',
    bottom: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  monogramChipText: {
    color: '#FFFFFF',
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  verifiedCheck: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    lineHeight: 11,
  },
  brandLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  brandCategory: {
    fontSize: 9,
    fontWeight: '500',
    marginTop: 1,
    textAlign: 'center',
    letterSpacing: 0.1,
  },
});
