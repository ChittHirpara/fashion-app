// Shoplon Expo - Animated Editorial Runway Marquee Ticker
// Seamless infinite Reanimated horizontal fashion news & promo ribbon

import React, { useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TRACK_WIDTH = 760;

const TICKER_TEXT =
  "SPRING / SUMMER '26 ATELIER   ✦   ZARA STUDIO   ✦   MASSIMO DUTTI   ✦   USE CODE LUXE20 FOR 20% OFF   ✦   EXPRESS CARBON-NEUTRAL COURIER   ✦   ";

export const EditorialMarquee: React.FC = () => {
  const { isDark } = useTheme();
  const router = useRouter();
  const translateX = useSharedValue(0);

  useEffect(() => {
    translateX.value = 0;
    translateX.value = withRepeat(
      withTiming(-TRACK_WIDTH, {
        duration: 18000,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, []);

  const marqueeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => router.push('/on-sale')}
      style={[
        styles.bar,
        {
          backgroundColor: isDark ? '#181820' : '#111116',
          borderBottomColor: isDark
            ? 'rgba(197, 168, 128, 0.25)'
            : 'rgba(197, 168, 128, 0.35)',
        },
      ]}
    >
      <View style={styles.mask}>
        <Animated.View style={[styles.track, marqueeStyle]}>
          <View style={styles.segment}>
            <AppText style={styles.tickerText}>{TICKER_TEXT}</AppText>
          </View>
          <View style={styles.segment}>
            <AppText style={styles.tickerText}>{TICKER_TEXT}</AppText>
          </View>
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  bar: {
    height: 30,
    width: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    borderBottomWidth: 0.5,
  },
  mask: {
    width: SCREEN_WIDTH,
    overflow: 'hidden',
  },
  track: {
    flexDirection: 'row',
    width: TRACK_WIDTH * 2,
    alignItems: 'center',
  },
  segment: {
    width: TRACK_WIDTH,
    justifyContent: 'center',
  },
  tickerText: {
    color: '#F5EFE6',
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});
