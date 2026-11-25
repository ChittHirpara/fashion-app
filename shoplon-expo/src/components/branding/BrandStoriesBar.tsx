// Shoplon Expo - Luxury Brand Stories & Interactive Story Viewer Modal
// High-end fashion branding bar with animated gold rings & full-screen editorial stories

import React, { useState, useEffect, useRef } from 'react';
import {
  ScrollView,
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme, RAW_COLORS } from '../../theme';
import { AppText } from '../AppText';
import { BrandItem, FEATURED_BRANDS, DEMO_PRODUCT_IMAGES } from '../../data/products';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BRAND_STORY_BACKDROPS: Record<string, string> = {
  'brand-zara': DEMO_PRODUCT_IMAGES.img10,
  'brand-massimo': DEMO_PRODUCT_IMAGES.img4,
  'brand-cos': DEMO_PRODUCT_IMAGES.img6,
  'brand-lipsy': DEMO_PRODUCT_IMAGES.img1,
  'brand-mango': DEMO_PRODUCT_IMAGES.img2,
  'brand-acne': DEMO_PRODUCT_IMAGES.img9,
  'brand-leather': DEMO_PRODUCT_IMAGES.img8,
  'brand-horlogerie': DEMO_PRODUCT_IMAGES.img7,
};

interface BrandStoriesBarProps {
  onSelectBrand?: (brand: BrandItem) => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function BrandStoryItem({
  brand,
  isFirst,
  isLast,
  hasBeenViewed,
  onPress,
}: {
  brand: BrandItem;
  isFirst: boolean;
  isLast: boolean;
  hasBeenViewed: boolean;
  onPress: () => void;
}) {
  const { isDark } = useTheme();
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
      {/* Brand Circular Avatar with Champagne Gold Luxury Ring */}
      <View
        style={[
          styles.ringBorder,
          {
            borderColor: hasBeenViewed
              ? isDark
                ? 'rgba(255,255,255,0.22)'
                : '#D0D0D5'
              : RAW_COLORS.champagne,
            borderWidth: hasBeenViewed ? 1 : 1.75,
          },
        ]}
      >
        <View
          style={[
            styles.avatarInner,
            {
              backgroundColor: brand.bgColor || (isDark ? '#23232E' : '#181820'),
            },
          ]}
        >
          <AppText style={styles.brandEmoji}>{brand.emoji}</AppText>

          <View style={styles.monogramChip}>
            <AppText style={styles.monogramChipText}>{brand.logoText}</AppText>
          </View>
        </View>

        {brand.verified && (
          <View style={styles.verifiedBadge}>
            <AppText style={styles.verifiedCheck}>✓</AppText>
          </View>
        )}
      </View>

      <AppText
        style={[
          styles.brandLabel,
          { color: isDark ? '#FFFFFF' : '#111116' },
        ]}
        numberOfLines={1}
      >
        {brand.name}
      </AppText>

      <AppText
        style={[
          styles.brandCategory,
          { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#737378' },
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
  const insets = useSafeAreaInsets();
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [viewedIds, setViewedIds] = useState<string[]>([]);
  const progress = useSharedValue(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeBrand =
    activeStoryIndex !== null ? FEATURED_BRANDS[activeStoryIndex] : null;

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (activeStoryIndex === null) {
      progress.value = 0;
      return;
    }

    const current = FEATURED_BRANDS[activeStoryIndex];
    if (current) {
      setViewedIds((prev) =>
        prev.includes(current.id) ? prev : [...prev, current.id]
      );
    }

    progress.value = 0;
    progress.value = withTiming(1, {
      duration: 5000,
      easing: Easing.linear,
    });

    timerRef.current = setTimeout(() => {
      if (activeStoryIndex < FEATURED_BRANDS.length - 1) {
        setActiveStoryIndex(activeStoryIndex + 1);
      } else {
        setActiveStoryIndex(null);
      }
    }, 5000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [activeStoryIndex]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const handleBrandPress = (brand: BrandItem, index: number) => {
    if (onSelectBrand) {
      onSelectBrand(brand);
    } else {
      setActiveStoryIndex(index);
    }
  };

  const handleShopBrand = (brand: BrandItem) => {
    setActiveStoryIndex(null);
    router.push({
      pathname: '/on-sale',
      params: { brand: brand.name },
    });
  };

  const handleAdvanceStory = () => {
    if (activeStoryIndex === null) return;
    if (activeStoryIndex < FEATURED_BRANDS.length - 1) {
      setActiveStoryIndex(activeStoryIndex + 1);
    } else {
      setActiveStoryIndex(null);
    }
  };

  const handlePrevStory = () => {
    if (activeStoryIndex === null) return;
    if (activeStoryIndex > 0) {
      setActiveStoryIndex(activeStoryIndex - 1);
    } else {
      setActiveStoryIndex(0);
    }
  };

  return (
    <>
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
            hasBeenViewed={viewedIds.includes(brand.id)}
            onPress={() => handleBrandPress(brand, index)}
          />
        ))}
      </ScrollView>

      {/* Interactive Full-Screen Editorial Brand Story Modal */}
      <Modal
        visible={activeBrand !== null}
        transparent={false}
        animationType="fade"
        onRequestClose={() => setActiveStoryIndex(null)}
      >
        {activeBrand && (
          <View style={styles.storyModalRoot}>
            <Image
              source={{
                uri:
                  BRAND_STORY_BACKDROPS[activeBrand.id] ||
                  DEMO_PRODUCT_IMAGES.img1,
              }}
              style={styles.storyFullImage}
              resizeMode="cover"
            />
            <View style={styles.storyTopScrim} />
            <View style={styles.storyBottomScrim} />

            {/* Left / Right Tap Zones for Story Navigation */}
            <View style={styles.tapZonesRow}>
              <TouchableOpacity
                style={styles.tapZoneLeft}
                activeOpacity={1}
                onPress={handlePrevStory}
              />
              <TouchableOpacity
                style={styles.tapZoneRight}
                activeOpacity={1}
                onPress={handleAdvanceStory}
              />
            </View>

            {/* Top Progress Segments & Brand Bar */}
            <View
              style={[
                styles.storyHeader,
                { paddingTop: Math.max(insets.top, 16) + 8 },
              ]}
            >
              <View style={styles.progressTracksRow}>
                {FEATURED_BRANDS.map((b, i) => (
                  <View key={b.id} style={styles.progressTrackBg}>
                    {i < (activeStoryIndex ?? 0) ? (
                      <View style={[styles.progressFillStatic, { width: '100%' }]} />
                    ) : i === activeStoryIndex ? (
                      <Animated.View style={[styles.progressFillStatic, progressStyle]} />
                    ) : null}
                  </View>
                ))}
              </View>

              <View style={styles.storyBrandRow}>
                <View style={styles.storyAvatarMini}>
                  <AppText style={{ fontSize: 18 }}>{activeBrand.emoji}</AppText>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <AppText style={styles.storyBrandName}>
                      {activeBrand.name}
                    </AppText>
                    <View style={styles.storyVerifiedPill}>
                      <AppText style={styles.storyVerifiedText}>ATELIER</AppText>
                    </View>
                  </View>
                  <AppText style={styles.storyBrandTagline}>
                    {`${activeBrand.tagline} • ${activeBrand.itemCount} Pieces`}
                  </AppText>
                </View>

                <TouchableOpacity
                  onPress={() => setActiveStoryIndex(null)}
                  style={styles.storyCloseBtn}
                  activeOpacity={0.8}
                >
                  <AppText style={styles.storyCloseIcon}>✕</AppText>
                </TouchableOpacity>
              </View>
            </View>

            {/* Bottom Editorial Story Card & Direct Shop CTA */}
            <View
              style={[
                styles.storyFooter,
                { paddingBottom: Math.max(insets.bottom, 20) + 12 },
              ]}
            >
              <AppText style={styles.storySeasonOverline}>
                FEATURED BOUTIQUE SPOTLIGHT
              </AppText>
              <AppText style={styles.storyHeadline}>
                {activeBrand.category.toUpperCase()}
              </AppText>
              <AppText style={styles.storySubcopy}>
                {`${activeBrand.tagline}. Curated runway pieces with complimentary carbon-neutral courier.`}
              </AppText>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => handleShopBrand(activeBrand)}
                style={styles.storyShopBtn}
              >
                <AppText style={styles.storyShopBtnText}>
                  {`SHOP ${activeBrand.name}  →`}
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>
    </>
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
    width: 64,
    height: 64,
    borderRadius: 32,
    padding: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  brandEmoji: {
    fontSize: 25,
    marginBottom: 4,
  },
  monogramChip: {
    position: 'absolute',
    bottom: 2,
    backgroundColor: 'rgba(17, 17, 22, 0.85)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(197, 168, 128, 0.5)',
  },
  monogramChipText: {
    color: '#F5EFE6',
    fontSize: 7.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: '#111116',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: RAW_COLORS.champagne,
  },
  verifiedCheck: {
    color: RAW_COLORS.champagne,
    fontSize: 8.5,
    fontWeight: '900',
  },
  brandLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginTop: 6,
    textAlign: 'center',
  },
  brandCategory: {
    fontSize: 8.5,
    fontWeight: '500',
    marginTop: 1,
    textAlign: 'center',
  },
  // Story Modal
  storyModalRoot: {
    flex: 1,
    backgroundColor: '#0B0B0F',
    position: 'relative',
  },
  storyFullImage: {
    position: 'absolute',
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  storyTopScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  storyBottomScrim: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 280,
    backgroundColor: 'rgba(10, 10, 14, 0.72)',
  },
  tapZonesRow: {
    position: 'absolute',
    top: 100,
    bottom: 180,
    left: 0,
    right: 0,
    flexDirection: 'row',
    zIndex: 5,
  },
  tapZoneLeft: {
    flex: 1,
  },
  tapZoneRight: {
    flex: 2,
  },
  storyHeader: {
    paddingHorizontal: 14,
    zIndex: 10,
  },
  progressTracksRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 14,
  },
  progressTrackBg: {
    flex: 1,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
  },
  progressFillStatic: {
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  storyBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  storyAvatarMini: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(17, 17, 22, 0.85)',
    borderWidth: 1,
    borderColor: RAW_COLORS.champagne,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyBrandName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  storyVerifiedPill: {
    backgroundColor: 'rgba(197, 168, 128, 0.25)',
    borderWidth: 0.5,
    borderColor: RAW_COLORS.champagne,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 2,
  },
  storyVerifiedText: {
    color: '#F5EFE6',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  storyBrandTagline: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 11,
    marginTop: 1,
  },
  storyCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyCloseIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  storyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  storySeasonOverline: {
    color: RAW_COLORS.champagne,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  storyHeadline: {
    fontFamily: 'GrandisExtended-Medium',
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  storySubcopy: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 18,
  },
  storyShopBtn: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyShopBtnText: {
    color: '#111116',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
});
