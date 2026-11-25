// Shoplon Expo - Replicated OffersCarousel (Auto-advancing 4s Banner Carousel)
// Source: Flutter lib/screens/home/views/components/offers_carousel.dart
// Enhanced with Reanimated animated dot indicators and smooth active indicator expansion

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import {
  BannerMStyle1,
  BannerMStyle2,
  BannerMStyle3,
  BannerMStyle4,
} from './BannerStyles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_HEIGHT = SCREEN_WIDTH / 1.87;

function AnimatedIndicatorDot({ isActive }: { isActive: boolean }) {
  const animatedWidth = useSharedValue(isActive ? 18 : 6);
  const animatedOpacity = useSharedValue(isActive ? 0.95 : 0.45);

  useEffect(() => {
    animatedWidth.value = withTiming(isActive ? 18 : 6, { duration: 250 });
    animatedOpacity.value = withTiming(isActive ? 0.95 : 0.45, { duration: 250 });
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
  const totalBanners = 4;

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
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    if (index >= 0 && index < totalBanners && index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const handleBannerPress = (route?: string) => {
    router.push(route ? (route as any) : '/on-sale');
  };

  return (
    <View style={[styles.root, { height: BANNER_HEIGHT }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        style={{ width: SCREEN_WIDTH, height: BANNER_HEIGHT }}
      >
        <View style={{ width: SCREEN_WIDTH, height: BANNER_HEIGHT }}>
          <BannerMStyle1
            text="New items with \nFree shipping"
            onPress={() => handleBannerPress('/on-sale')}
          />
        </View>

        <View style={{ width: SCREEN_WIDTH, height: BANNER_HEIGHT }}>
          <BannerMStyle2
            title="Black \nfriday"
            subtitle="Collection"
            discountPercent={50}
            onPress={() => handleBannerPress('/on-sale')}
          />
        </View>

        <View style={{ width: SCREEN_WIDTH, height: BANNER_HEIGHT }}>
          <BannerMStyle3
            title="Grab \nyours now"
            discountPercent={50}
            onPress={() => handleBannerPress('/on-sale')}
          />
        </View>

        <View style={{ width: SCREEN_WIDTH, height: BANNER_HEIGHT }}>
          <BannerMStyle4
            title="SUMMER \nSALE"
            subtitle="SPECIAL OFFER"
            discountPercent={80}
            onPress={() => handleBannerPress('/on-sale')}
          />
        </View>
      </ScrollView>

      {/* Replicated Dot Indicators with Smooth Expansion */}
      <View style={styles.dotsContainer}>
        {Array.from({ length: totalBanners }).map((_, i) => (
          <AnimatedIndicatorDot key={i} isActive={i === activeIndex} />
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
  dotsContainer: {
    position: 'absolute',
    bottom: 12,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 10,
  },
  dot: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
});
