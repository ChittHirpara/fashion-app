import React, { useRef, useState, useEffect } from 'react';
import {
  BackHandler,
  Dimensions,
  FlatList,
  Image,
  ImageSourcePropType,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  withTiming,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react-native';

import { PrimaryButton } from '../src/components/common/PrimaryButton';
import { setOnboardingCompleted } from '../src/services/onboardingStorage';
import { colors, fonts, fontSizes, letterSpacing, lineHeights, borderRadius, spacing } from '../src/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Adaptive dimensions for small screens
const IS_SMALL_SCREEN = SCREEN_HEIGHT < 700;
const IMAGE_HEIGHT = Math.round(SCREEN_HEIGHT * (IS_SMALL_SCREEN ? 0.44 : 0.48));

interface SlideItem {
  id: string;
  number: string;
  category: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
  alt: string;
}

const ONBOARDING_SLIDES: SlideItem[] = [
  {
    id: 'slide-1',
    number: '01',
    category: 'DIGITAL WARDROBE',
    title: 'Your wardrobe,\nreimagined.',
    description: 'Digitize your closet and rediscover the clothes you already own with effortless AI cataloging.',
    image: require('../assets/images/onboarding/wardrobe-rack.jpg'),
    alt: 'Curated minimalist clothing rack with neutral linen garments',
  },
  {
    id: 'slide-2',
    number: '02',
    category: 'INTELLIGENT PAIRING',
    title: 'Endless ways\nto wear.',
    description: 'Let AI create beautiful outfit combinations for every occasion, weather, and mood from your existing pieces.',
    image: require('../assets/images/onboarding/fashion-flatlay.jpg'),
    alt: 'High-end tailored fashion flat lay with luxury accessories',
  },
  {
    id: 'slide-3',
    number: '03',
    category: 'PERSONAL CURATION',
    title: 'Your personal\nAI stylist.',
    description: 'Discover your signature style, thoughtfully curated just for you with bespoke capsule recommendations.',
    image: require('../assets/images/onboarding/ai-stylist.jpg'),
    alt: 'Sophisticated editorial street-style portrait in tailored silhouette',
  },
];

// Single Animated Pagination Pill
const AnimatedPaginationDot: React.FC<{ isActive: boolean }> = ({ isActive }) => {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(isActive ? 28 : 8, { duration: 280 }),
      backgroundColor: withTiming(
        isActive ? colors.primaryText : 'rgba(41, 39, 34, 0.18)',
        { duration: 280 }
      ),
    };
  }, [isActive]);

  return <Animated.View style={[styles.paginationDotBase, animatedStyle]} />;
};

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList<SlideItem>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Android back button handling: scroll back to previous slide if not on slide 0
  useEffect(() => {
    const onBackPress = () => {
      if (currentIndex > 0) {
        flatListRef.current?.scrollToIndex({
          index: currentIndex - 1,
          animated: true,
        });
        return true;
      }
      return false;
    };

    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress
    );
    return () => backSubscription.remove();
  }, [currentIndex]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / SCREEN_WIDTH);
    if (index !== currentIndex && index >= 0 && index < ONBOARDING_SLIDES.length) {
      setCurrentIndex(index);
    }
  };

  const handleNext = () => {
    if (currentIndex < ONBOARDING_SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex - 1,
        animated: true,
      });
    }
  };

  const handleComplete = async () => {
    await setOnboardingCompleted(true);
    router.replace('/welcome');
  };

  const isLastSlide = currentIndex === ONBOARDING_SLIDES.length - 1;

  const renderSlide = ({ item }: { item: SlideItem }) => {
    return (
      <View style={[styles.slideContainer, { width: SCREEN_WIDTH }]}>
        {/* Editorial Fashion Photography Header */}
        <View style={styles.imageWrapper}>
          <Image
            source={item.image}
            style={styles.slideImage}
            resizeMode="cover"
            accessibilityLabel={item.alt}
          />

          {/* Smooth editorial gradient overlay for seamless canvas integration */}
          <LinearGradient
            colors={[
              'rgba(247, 244, 238, 0.0)',
              'rgba(247, 244, 238, 0.25)',
              'rgba(247, 244, 238, 0.85)',
              colors.background,
            ]}
            locations={[0.55, 0.72, 0.9, 1.0]}
            style={styles.gradientScrim}
            pointerEvents="none"
          />

          {/* Subtle editorial photo framing border */}
          <View style={styles.imageHairlineFrame} pointerEvents="none" />
        </View>

        {/* Slide Content Box */}
        <View style={styles.textContentContainer}>
          {/* Overline & Category Tag */}
          <View style={styles.categoryRow}>
            <View style={styles.goldBadge}>
              <Sparkles size={10} color={colors.accent} strokeWidth={2} />
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
            <Text style={styles.slideCounter}>{item.number} / 03</Text>
          </View>

          {/* Elegant Cormorant Garamond Heading */}
          <Text
            style={[
              styles.heading,
              IS_SMALL_SCREEN && styles.headingSmallScreen,
            ]}
          >
            {item.title}
          </Text>

          {/* DM Sans Body Text */}
          <Text
            style={[
              styles.description,
              IS_SMALL_SCREEN && styles.descriptionSmallScreen,
            ]}
          >
            {item.description}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Top Navigation Bar: Back & Skip */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          {currentIndex > 0 ? (
            <Pressable
              onPress={handleBack}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={({ pressed }) => [
                styles.backButton,
                { opacity: pressed ? 0.6 : 1 },
              ]}
              accessibilityLabel="Previous slide"
              accessibilityRole="button"
            >
              <ArrowLeft size={18} color={colors.primaryText} strokeWidth={1.8} />
            </Pressable>
          ) : (
            <Text style={styles.atelierWordmark}>REWEAR AI</Text>
          )}
        </View>

        <View style={styles.topRight}>
          {!isLastSlide ? (
            <Pressable
              onPress={handleComplete}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={({ pressed }) => [
                styles.skipButton,
                { opacity: pressed ? 0.6 : 1 },
              ]}
              accessibilityLabel="Skip onboarding"
              accessibilityRole="button"
            >
              <Text style={styles.skipText}>SKIP</Text>
            </Pressable>
          ) : (
            <View style={styles.topRightPlaceholder} />
          )}
        </View>
      </View>

      {/* Swipeable Slides Horizontal FlatList */}
      <FlatList
        ref={flatListRef}
        data={ONBOARDING_SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        style={styles.flatList}
      />

      {/* Bottom Controls Bar: Pagination Indicator & Primary Action */}
      <View style={styles.bottomBar}>
        {/* Animated Pagination Indicators */}
        <View style={styles.paginationRow}>
          {ONBOARDING_SLIDES.map((_, index) => (
            <AnimatedPaginationDot
              key={index}
              isActive={index === currentIndex}
            />
          ))}
        </View>

        {/* Next / Get Started Action Button */}
        <View style={styles.actionButtonContainer}>
          <PrimaryButton
            title={isLastSlide ? 'GET STARTED' : 'CONTINUE'}
            variant="primary"
            size={IS_SMALL_SCREEN ? 'md' : 'lg'}
            icon={<ArrowRight size={17} color={colors.white} strokeWidth={2} />}
            iconPosition="right"
            onPress={handleNext}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
  },
  topBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    zIndex: 10,
  },
  topLeft: {
    flex: 1,
    justifyContent: 'center',
  },
  topRight: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  topRightPlaceholder: {
    width: 44,
  },
  atelierWordmark: {
    fontFamily: fonts.serif.medium,
    fontSize: 16,
    letterSpacing: letterSpacing.wordmark,
    color: colors.primaryText,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  skipButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  skipText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    letterSpacing: letterSpacing.wider,
    color: colors.secondaryText,
    textTransform: 'uppercase',
  },
  flatList: {
    flex: 1,
  },
  slideContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  imageWrapper: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: colors.secondaryBackground,
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  gradientScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: IMAGE_HEIGHT * 0.65,
  },
  imageHairlineFrame: {
    position: 'absolute',
    top: 0,
    left: spacing.lg,
    right: spacing.lg,
    bottom: 0,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(231, 224, 214, 0.35)',
  },
  textContentContainer: {
    width: '100%',
    paddingHorizontal: spacing.screenPadding + 4,
    paddingTop: IS_SMALL_SCREEN ? 4 : 12,
    alignItems: 'flex-start',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: IS_SMALL_SCREEN ? 8 : 12,
  },
  goldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 154, 122, 0.14)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: borderRadius.pill,
  },
  categoryText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 5,
    textTransform: 'uppercase',
  },
  slideCounter: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
  },
  heading: {
    fontFamily: fonts.serif.medium,
    fontSize: 34,
    lineHeight: 40,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: IS_SMALL_SCREEN ? 8 : 12,
  },
  headingSmallScreen: {
    fontSize: 28,
    lineHeight: 34,
  },
  description: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    lineHeight: lineHeights.body,
    color: colors.secondaryText,
    maxWidth: SCREEN_WIDTH * 0.88,
  },
  descriptionSmallScreen: {
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.bodySmall + 2,
  },
  bottomBar: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: 12,
    paddingBottom: 16,
    width: '100%',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: IS_SMALL_SCREEN ? 14 : 20,
    gap: 6,
  },
  paginationDotBase: {
    height: 4,
    borderRadius: 2,
  },
  actionButtonContainer: {
    width: '100%',
  },
});
