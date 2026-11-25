// Shoplon Expo - Luxury Animated Brand Launch & Splash Screen
// High-fashion intro sequence with glowing atelier emblem, logo reveal, and smooth exit handoff

import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { ShoplonLogo } from '../icons/NavIcons';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AnimatedSplashScreenProps {
  onAnimationComplete: () => void;
}

export const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({
  onAnimationComplete,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  // Animation values
  const bgAuraScale = useSharedValue(0.6);
  const bgAuraOpacity = useSharedValue(0);

  const emblemScale = useSharedValue(0.5);
  const emblemOpacity = useSharedValue(0);

  const radarScale = useSharedValue(1);
  const radarOpacity = useSharedValue(0.6);

  const logoTranslateY = useSharedValue(24);
  const logoOpacity = useSharedValue(0);

  const taglineOpacity = useSharedValue(0);
  const tagTranslateY = useSharedValue(12);

  const progressBarWidth = useSharedValue(0);

  const bottomBadgeOpacity = useSharedValue(0);

  // Exit transition values
  const screenScale = useSharedValue(1);
  const screenOpacity = useSharedValue(1);

  const onCompleteRef = useRef(onAnimationComplete);
  onCompleteRef.current = onAnimationComplete;
  const didFinishRef = useRef(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleFinish = () => {
    if (didFinishRef.current) return;
    didFinishRef.current = true;
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    onCompleteRef.current();
  };

  useEffect(() => {
    // 1. Ambient Background Aura
    bgAuraOpacity.value = withTiming(0.45, { duration: 900 });
    bgAuraScale.value = withTiming(1.4, { duration: 1800, easing: Easing.out(Easing.ease) });

    // 2. Emblem entrance (Spring pop)
    emblemOpacity.value = withTiming(1, { duration: 500 });
    emblemScale.value = withSpring(1.0, {
      damping: 12,
      stiffness: 150,
      mass: 0.8,
    });

    // 3. Radar ripple wave around emblem
    radarScale.value = withDelay(
      300,
      withTiming(2.2, { duration: 1400, easing: Easing.out(Easing.ease) })
    );
    radarOpacity.value = withDelay(
      300,
      withTiming(0, { duration: 1400, easing: Easing.out(Easing.ease) })
    );

    // 4. Logo typography reveal
    logoOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    logoTranslateY.value = withDelay(
      400,
      withSpring(0, { damping: 14, stiffness: 140 })
    );

    // 5. Tagline reveal
    taglineOpacity.value = withDelay(700, withTiming(1, { duration: 600 }));
    tagTranslateY.value = withDelay(
      700,
      withSpring(0, { damping: 14, stiffness: 140 })
    );

    // 6. Hairline Progress Bar
    progressBarWidth.value = withDelay(
      500,
      withTiming(1, {
        duration: 1300,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      })
    );

    // 7. Bottom luxury badge
    bottomBadgeOpacity.value = withDelay(900, withTiming(1, { duration: 500 }));

    // 8. Exit transition at 2.2s (with fallback in case animations are disabled at OS level)
    exitTimerRef.current = setTimeout(() => {
      screenScale.value = withTiming(1.06, { duration: 350 });
      screenOpacity.value = withTiming(0, { duration: 350 }, (finished) => {
        if (finished) {
          runOnJS(handleFinish)();
        }
      });
      fallbackTimerRef.current = setTimeout(handleFinish, 450);
    }, 2200);

    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  // Animated styles
  const screenAnimStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ scale: screenScale.value }],
  }));

  const auraAnimStyle = useAnimatedStyle(() => ({
    opacity: bgAuraOpacity.value,
    transform: [{ scale: bgAuraScale.value }],
  }));

  const emblemAnimStyle = useAnimatedStyle(() => ({
    opacity: emblemOpacity.value,
    transform: [{ scale: emblemScale.value }],
  }));

  const radarAnimStyle = useAnimatedStyle(() => ({
    opacity: radarOpacity.value,
    transform: [{ scale: radarScale.value }],
  }));

  const logoAnimStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ translateY: logoTranslateY.value }],
  }));

  const tagAnimStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: tagTranslateY.value }],
  }));

  const progressAnimStyle = useAnimatedStyle(() => ({
    width: `${progressBarWidth.value * 100}%`,
  }));

  const bottomBadgeStyle = useAnimatedStyle(() => ({
    opacity: bottomBadgeOpacity.value,
  }));

  // Immediate tap to skip
  const handleTapToSkip = () => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    screenOpacity.value = withTiming(0, { duration: 200 }, () => {
      runOnJS(handleFinish)();
    });
    if (!fallbackTimerRef.current) {
      fallbackTimerRef.current = setTimeout(handleFinish, 260);
    }
  };

  const isDarkMode = isDark;
  const bgColor = isDarkMode ? '#0D0D12' : '#FFFFFF';
  const logoColor = isDarkMode ? '#FFFFFF' : '#16161E';

  return (
    <Animated.View
      style={[
        styles.root,
        screenAnimStyle,
        { backgroundColor: bgColor },
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={handleTapToSkip}
        style={styles.touchContainer}
      >
        {/* Glowing Ambient Radial Light */}
        <Animated.View
          style={[
            styles.ambientAura,
            auraAnimStyle,
            {
              backgroundColor: isDarkMode ? '#7B61FF' : '#9E88FF',
            },
          ]}
        />

        {/* Center Branding Block */}
        <View style={styles.centerBlock}>
          {/* Atelier Circular Emblem */}
          <View style={styles.emblemContainer}>
            {/* Ripple Wave */}
            <Animated.View
              style={[
                styles.radarRing,
                radarAnimStyle,
                { borderColor: colors.primary },
              ]}
            />

            {/* Core Monogram Badge */}
            <Animated.View
              style={[
                styles.emblemBadge,
                emblemAnimStyle,
                {
                  backgroundColor: isDarkMode ? '#1B1B26' : '#FFFFFF',
                  borderColor: colors.primary,
                  shadowColor: colors.primary,
                },
              ]}
            >
              <AppText style={[styles.emblemCrown, { color: colors.primary }]}>
                👑
              </AppText>
              <AppText
                style={[
                  styles.emblemLetter,
                  { color: isDarkMode ? '#FFFFFF' : '#16161E' },
                ]}
              >
                S
              </AppText>
            </Animated.View>
          </View>

          {/* Shoplon Official Logo Reveal */}
          <Animated.View style={[styles.logoWrapper, logoAnimStyle]}>
            <ShoplonLogo width={150} height={33} color={logoColor} />
          </Animated.View>

          {/* Luxury Tagline & Cities */}
          <Animated.View style={[styles.tagWrapper, tagAnimStyle]}>
            <AppText style={[styles.subBrandText, { color: colors.primary }]}>
              HAUTE COUTURE & READY-TO-WEAR
            </AppText>
            <AppText
              style={[
                styles.citiesText,
                { color: isDarkMode ? 'rgba(255, 255, 255, 0.45)' : '#8A8A93' },
              ]}
            >
              MILAN • PARIS • LONDON • NEW YORK
            </AppText>
          </Animated.View>

          {/* Sleek Hairline Progress Bar */}
          <View
            style={[
              styles.progressBarTrack,
              {
                backgroundColor: isDarkMode
                  ? 'rgba(255, 255, 255, 0.08)'
                  : '#EAEAED',
              },
            ]}
          >
            <Animated.View
              style={[
                styles.progressBarFill,
                progressAnimStyle,
                { backgroundColor: colors.primary },
              ]}
            />
          </View>
        </View>

        {/* Bottom Luxury Guarantee Footnote */}
        <Animated.View
          style={[
            styles.bottomFootnote,
            bottomBadgeStyle,
            { paddingBottom: Math.max(insets.bottom, 20) },
          ]}
        >
          <View
            style={[
              styles.certPill,
              {
                backgroundColor: isDarkMode
                  ? 'rgba(255, 255, 255, 0.05)'
                  : '#F4F4F6',
                borderColor: isDarkMode
                  ? 'rgba(255, 255, 255, 0.1)'
                  : '#E6E6EA',
              },
            ]}
          >
            <AppText
              style={[
                styles.certText,
                { color: isDarkMode ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
              ]}
            >
              100% CERTIFIED ATELIERS • SECURE COMMERCE
            </AppText>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
  },
  touchContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ambientAura: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.9,
    height: SCREEN_WIDTH * 0.9,
    borderRadius: (SCREEN_WIDTH * 0.9) / 2,
    filter: Platform.OS === 'web' ? 'blur(90px)' : undefined,
    opacity: 0.35,
  },
  centerBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emblemContainer: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  radarRing: {
    position: 'absolute',
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1.5,
  },
  emblemBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
  },
  emblemCrown: {
    fontSize: 14,
    marginBottom: -2,
  },
  emblemLetter: {
    fontFamily: 'GrandisExtended-Black',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 12,
  },
  tagWrapper: {
    alignItems: 'center',
    marginBottom: 28,
  },
  subBrandText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginBottom: 4,
  },
  citiesText: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  progressBarTrack: {
    width: 130,
    height: 2.5,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  bottomFootnote: {
    position: 'absolute',
    bottom: 0,
    alignItems: 'center',
  },
  certPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  certText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
});
