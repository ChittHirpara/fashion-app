// Shoplon Expo - Flash Sale Banner With Animated Live Radar & Counter
// Replicated from Flutter lib/components/Banner/M/banner_m_with_counter.dart
// Enhanced with pulsing live beacon radar, crisp fashion image, and countdown timer

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { BannerM } from './BannerM';
import { AppText } from '../AppText';
import { TimerDotSvg } from '../icons/HomeIcons';

interface BannerMWithCounterProps {
  image?: string;
  text?: string;
  initialHours?: number;
  onPress?: () => void;
}

export const BannerMWithCounter: React.FC<BannerMWithCounterProps> = ({
  image = 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=80',
  text = 'Super Flash Sale \n50% Off',
  initialHours = 8,
  onPress,
}) => {
  // 8 hours = 28,800 seconds
  const [totalSeconds, setTotalSeconds] = useState(initialHours * 3600);

  // Animated live radar beacon pulse
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.8);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withTiming(2.0, { duration: 1200, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 200 }),
        withTiming(0, { duration: 1000 })
      ),
      -1,
      false
    );
  }, []);

  const radarAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  useEffect(() => {
    const timer = setInterval(() => {
      setTotalSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <BannerM image={image} height={240} onPress={onPress}>
      <View style={styles.centerContainer}>
        {/* Pulsing Live Beacon Pill */}
        <View style={styles.liveBadgeRow}>
          <View style={styles.radarContainer}>
            <Animated.View style={[styles.radarRing, radarAnimatedStyle]} />
            <View style={styles.radarDot} />
          </View>
          <AppText style={styles.liveBadgeText}>LIVE FLASH EVENT</AppText>
        </View>

        <AppText style={styles.titleText}>{text}</AppText>

        <View style={styles.counterRow}>
          <BlurContainer text={pad(hours)} label="HRS" />
          <View style={styles.dotContainer}>
            <TimerDotSvg color="#FFFFFF" />
          </View>
          <BlurContainer text={pad(minutes)} label="MIN" />
          <View style={styles.dotContainer}>
            <TimerDotSvg color="#FFFFFF" />
          </View>
          <BlurContainer text={pad(seconds)} label="SEC" />
        </View>
      </View>
    </BannerM>
  );
};

// Replicated from Flutter BlurContainer with luxury border and label
function BlurContainer({ text, label }: { text: string; label?: string }) {
  return (
    <View style={styles.blurBox}>
      <AppText style={styles.counterText}>{text}</AppText>
      {label && <AppText style={styles.counterLabel}>{label}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  liveBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(234, 84, 85, 0.5)',
  },
  radarContainer: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    position: 'relative',
  },
  radarDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EA5455',
  },
  radarRing: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EA5455',
  },
  liveBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  titleText: {
    fontFamily: 'GrandisExtended-Medium',
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 14,
    lineHeight: 30,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blurBox: {
    width: 48,
    height: 48,
    borderRadius: 3,
    backgroundColor: 'rgba(17, 17, 22, 0.74)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.75,
    borderColor: 'rgba(197, 168, 128, 0.48)',
  },
  counterText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
    lineHeight: 22,
  },
  counterLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.5,
  },
  dotContainer: {
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
