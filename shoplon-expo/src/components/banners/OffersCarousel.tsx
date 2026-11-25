// Shoplon Expo - Editorial Runway Hero Carousel (Auto-advancing with Ken Burns Motion)

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { BannerM } from './BannerM';
import { AppText } from '../AppText';
import { RAW_COLORS } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = Math.round(SCREEN_WIDTH * 1.04);

interface HeroSlide {
  id: string;
  overline: string;
  title: string;
  subtitle: string;
  cta: string;
  image: string;
  route: string;
  badge?: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'hero-1',
    overline: 'SPRING / SUMMER 2026',
    title: 'THE NEW\nSILHOUETTE',
    subtitle: 'Architectural tailoring, fluid satin & raw linen pieces.',
    cta: 'EXPLORE COLLECTION',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
    route: '/on-sale?title=New%20In%20Arrivals&category=new-in',
    badge: 'ATELIER DROP',
  },
  {
    id: 'hero-2',
    overline: 'RUNWAY MONOCHROME',
    title: 'BLACK\nEDITION',
    subtitle: 'Double-breasted virgin wool & minimalist structured forms.',
    cta: 'SHOP EDIT',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=85',
    route: '/on-sale?title=Coats%20%26%20Jackets&category=outerwear',
    badge: 'UP TO 50% OFF',
  },
  {
    id: 'hero-3',
    overline: 'LIMITED ARCHIVE',
    title: 'PRIVATE\nATELIER SALE',
    subtitle: 'Extra 20% off curated designer pieces with code LUXE20.',
    cta: 'ACCESS ARCHIVE',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85',
    route: '/on-sale?title=Private%20Atelier%20Sale&category=all',
    badge: 'CODE: LUXE20',
  },
  {
    id: 'hero-4',
    overline: 'MEDITERRANEAN RESORT',
    title: 'SUMMER\nCAPSULE',
    subtitle: 'Breezy European flax dresses & Florentine calfskin totes.',
    cta: 'DISCOVER NOW',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85',
    route: '/on-sale?title=Designer%20Dresses&category=dresses',
    badge: 'UP TO 40% OFF',
  },
];

function AnimatedIndicatorDot({ isActive }: { isActive: boolean }) {
  const animatedWidth = useSharedValue(isActive ? 22 : 6);
  const animatedOpacity = useSharedValue(isActive ? 0.95 : 0.42);

  useEffect(() => {
    animatedWidth.value = withTiming(isActive ? 22 : 6, { duration: 260 });
    animatedOpacity.value = withTiming(isActive ? 0.95 : 0.42, { duration: 260 });
  }, [isActive]);

  const rStyle = useAnimatedStyle(() => ({
    width: animatedWidth.value,
    opacity: animatedOpacity.value,
  }));

  return <Animated.View style={[styles.dot, rStyle]} />;
}

export const OffersCarousel: React.FC = () => {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<any>(null);
  const totalBanners = HERO_SLIDES.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % totalBanners;
        scrollRef.current?.scrollTo({
          x: next * SCREEN_WIDTH,
          animated: true,
        });
        return next;
      });
    }, 5200);

    return () => clearInterval(timer);
  }, []);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    if (index >= 0 && index < totalBanners && index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  return (
    <View style={[styles.root, { height: HERO_HEIGHT }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        style={{ width: SCREEN_WIDTH, height: HERO_HEIGHT }}
      >
        {HERO_SLIDES.map((slide, idx) => (
          <View key={slide.id} style={{ width: SCREEN_WIDTH, height: HERO_HEIGHT }}>
            <BannerM
              image={slide.image}
              height={HERO_HEIGHT}
              kenBurns
              onPress={() => router.push(slide.route as any)}
            >
              <View style={styles.slideInner}>
                {/* Top Editorial Bar */}
                <View style={styles.topRow}>
                  {slide.badge ? (
                    <View style={styles.badgePill}>
                      <AppText style={styles.badgeText}>{slide.badge}</AppText>
                    </View>
                  ) : (
                    <View />
                  )}
                  <AppText style={styles.counterLabel}>
                    {`0${idx + 1} / 0${totalBanners}`}
                  </AppText>
                </View>

                {/* Bottom Editorial Headline & Minimal CTA */}
                <View style={styles.bottomBlock}>
                  <AppText style={styles.overline}>{slide.overline}</AppText>
                  <AppText style={styles.headline}>{slide.title}</AppText>
                  <AppText style={styles.subtitle} numberOfLines={2}>
                    {slide.subtitle}
                  </AppText>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => router.push(slide.route as any)}
                    style={styles.ctaButton}
                  >
                    <AppText style={styles.ctaText}>{slide.cta}</AppText>
                    <AppText style={styles.ctaArrow}>→</AppText>
                  </TouchableOpacity>
                </View>
              </View>
            </BannerM>
          </View>
        ))}
      </ScrollView>

      {/* Sleek Animated Pagination Indicators */}
      <View style={styles.dotsContainer}>
        {HERO_SLIDES.map((s, i) => (
          <AnimatedIndicatorDot key={s.id} isActive={i === activeIndex} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    width: '100%',
    position: 'relative',
  },
  slideInner: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgePill: {
    backgroundColor: 'rgba(17, 17, 22, 0.72)',
    borderWidth: 0.5,
    borderColor: RAW_COLORS.champagne,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 2,
  },
  badgeText: {
    color: '#F5EFE6',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  counterLabel: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  bottomBlock: {
    paddingRight: 28,
  },
  overline: {
    color: RAW_COLORS.champagne,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.0,
    marginBottom: 6,
  },
  headline: {
    fontFamily: 'GrandisExtended-Black',
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 33,
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 16,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 2,
    gap: 10,
  },
  ctaText: {
    color: '#111116',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  ctaArrow: {
    color: '#111116',
    fontSize: 13,
    fontWeight: '700',
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    zIndex: 10,
  },
  dot: {
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FFFFFF',
  },
});
