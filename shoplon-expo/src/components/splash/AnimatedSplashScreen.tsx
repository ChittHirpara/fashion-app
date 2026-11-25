// Shoplon Expo - Minimalist Haute-Couture Brand Launch Animation
// Architectural hairline geometry, masked editorial wordmark reveal, sheen sweep, and silk dissolve

import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Line } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, RAW_COLORS } from '../../theme';
import { AppText } from '../AppText';
import { ShoplonLogo } from '../icons/NavIcons';

interface AnimatedSplashScreenProps {
  onAnimationComplete: () => void;
}

const LUXURY_EASE = Easing.bezier(0.16, 1, 0.3, 1);

function AtelierCrest({ color, accent }: { color: string; accent: string }) {
  return (
    <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
      <Path
        d="M18 3L31 18L18 33L5 18L18 3Z"
        stroke={accent}
        strokeWidth={1.1}
      />
      <Path
        d="M18 9L25.5 18L18 27L10.5 18L18 9Z"
        stroke={color}
        strokeWidth={0.9}
        strokeOpacity={0.6}
      />
      <Line
        x1={18}
        y1={14}
        x2={18}
        y2={22}
        stroke={accent}
        strokeWidth={1.1}
      />
      <Line
        x1={14}
        y1={18}
        x2={22}
        y2={18}
        stroke={accent}
        strokeWidth={1.1}
      />
    </Svg>
  );
}

export const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({
  onAnimationComplete,
}) => {
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();

  // Choreographed animation shared values
  const crestOpacity = useSharedValue(0);
  const crestScale = useSharedValue(0.86);

  const lineWidth = useSharedValue(0);
  const logoTranslateY = useSharedValue(38);
  const logoOpacity = useSharedValue(0);

  const sheenX = useSharedValue(-160);
  const sheenOpacity = useSharedValue(0);

  const subtitleOpacity = useSharedValue(0);
  const subtitleTranslateY = useSharedValue(8);

  const footerOpacity = useSharedValue(0);
  const progressRatio = useSharedValue(0);

  // Exit dissolve values
  const screenOpacity = useSharedValue(1);
  const screenScale = useSharedValue(1);
  const contentTranslateY = useSharedValue(0);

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
    // Beat 1: Subtle geometric atelier crest
    crestOpacity.value = withTiming(1, { duration: 550, easing: LUXURY_EASE });
    crestScale.value = withTiming(1, { duration: 750, easing: LUXURY_EASE });

    // Beat 2: Masked editorial wordmark rise
    logoOpacity.value = withDelay(200, withTiming(1, { duration: 550, easing: LUXURY_EASE }));
    logoTranslateY.value = withDelay(200, withTiming(0, { duration: 700, easing: LUXURY_EASE }));

    // Beat 3: Symmetrical champagne hairline expansion
    lineWidth.value = withDelay(450, withTiming(42, { duration: 650, easing: LUXURY_EASE }));

    // Beat 4: Subtle specular sheen glide across wordmark
    sheenOpacity.value = withDelay(
      620,
      withTiming(0.28, { duration: 240 }, () => {
        sheenOpacity.value = withDelay(260, withTiming(0, { duration: 300 }));
      })
    );
    sheenX.value = withDelay(620, withTiming(220, { duration: 820, easing: Easing.inOut(Easing.ease) }));

    // Beat 5: Quiet editorial subtitle & bottom mark
    subtitleOpacity.value = withDelay(650, withTiming(1, { duration: 600, easing: LUXURY_EASE }));
    subtitleTranslateY.value = withDelay(650, withTiming(0, { duration: 600, easing: LUXURY_EASE }));
    footerOpacity.value = withDelay(800, withTiming(1, { duration: 550 }));

    // Beat 6: Hairline champagne loading rule
    progressRatio.value = withDelay(
      350,
      withTiming(1, { duration: 1650, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
    );

    // Beat 7: Silk editorial dissolve exit
    exitTimerRef.current = setTimeout(() => {
      contentTranslateY.value = withTiming(-10, { duration: 360, easing: LUXURY_EASE });
      screenScale.value = withTiming(1.02, { duration: 360, easing: LUXURY_EASE });
      screenOpacity.value = withTiming(0, { duration: 360 }, (finished) => {
        if (finished) {
          runOnJS(handleFinish)();
        }
      });
      fallbackTimerRef.current = setTimeout(handleFinish, 440);
    }, 2200);

    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  const handleTapToSkip = () => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    contentTranslateY.value = withTiming(-8, { duration: 200 });
    screenOpacity.value = withTiming(0, { duration: 200 }, () => {
      runOnJS(handleFinish)();
    });
    if (!fallbackTimerRef.current) {
      fallbackTimerRef.current = setTimeout(handleFinish, 260);
    }
  };

  const screenStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ scale: screenScale.value }],
  }));

  const contentLiftStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const crestStyle = useAnimatedStyle(() => ({
    opacity: crestOpacity.value,
    transform: [{ scale: crestScale.value }],
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ translateY: logoTranslateY.value }],
  }));

  const hairlineStyle = useAnimatedStyle(() => ({
    width: lineWidth.value,
  }));

  const sheenStyle = useAnimatedStyle(() => ({
    opacity: sheenOpacity.value,
    transform: [{ translateX: sheenX.value }, { rotate: '18deg' }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateY: subtitleTranslateY.value }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressRatio.value * 100}%`,
  }));

  const footerStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
  }));

  const bgColor = isDark ? '#0A0A0D' : '#FAF9F7';
  const inkColor = isDark ? '#FAF9F7' : '#111116';
  const mutedColor = isDark ? 'rgba(250, 249, 247, 0.5)' : 'rgba(17, 17, 22, 0.48)';
  const accentColor = isDark ? RAW_COLORS.champagne : RAW_COLORS.champagneDark;

  return (
    <Animated.View style={[styles.root, screenStyle, { backgroundColor: bgColor }]}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={handleTapToSkip}
        style={styles.touchContainer}
      >
        {/* Subtle Architectural Outer Hairline Framing */}
        <View
          pointerEvents="none"
          style={[
            styles.architecturalFrame,
            {
              top: Math.max(insets.top, 16) + 10,
              bottom: Math.max(insets.bottom, 16) + 10,
              borderColor: isDark
                ? 'rgba(197, 168, 128, 0.14)'
                : 'rgba(17, 17, 22, 0.08)',
            },
          ]}
        />

        {/* Center Minimalist Couture Composition */}
        <Animated.View style={[styles.centerBlock, contentLiftStyle]}>
          {/* Minimalist Geometric Crest */}
          <Animated.View style={[styles.crestWrap, crestStyle]}>
            <AtelierCrest color={inkColor} accent={accentColor} />
          </Animated.View>

          {/* Masked Wordmark + Subtle Specular Sheen */}
          <View style={styles.wordmarkMask}>
            <Animated.View style={[styles.logoHolder, logoStyle]}>
              <ShoplonLogo width={164} height={36} color={inkColor} />
            </Animated.View>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.sheenBeam,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.55)'
                    : 'rgba(255, 255, 255, 0.9)',
                },
                sheenStyle,
              ]}
            />
          </View>

          {/* Symmetrical Hairline Horizon & Center Diamond */}
          <View style={styles.ruleRow}>
            <Animated.View
              style={[styles.hairline, { backgroundColor: accentColor }, hairlineStyle]}
            />
            <View style={[styles.diamondDot, { backgroundColor: accentColor }]} />
            <Animated.View
              style={[styles.hairline, { backgroundColor: accentColor }, hairlineStyle]}
            />
          </View>

          {/* Ultra-Quiet Editorial Subtitle */}
          <Animated.View style={[styles.subtitleWrap, subtitleStyle]}>
            <AppText style={[styles.atelierText, { color: mutedColor }]}>
              ATELIER  ·  MMXXVI
            </AppText>
          </Animated.View>

          {/* 1px Hairline Progress Indicator */}
          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(17, 17, 22, 0.08)',
              },
            ]}
          >
            <Animated.View
              style={[
                styles.progressFill,
                { backgroundColor: accentColor },
                progressStyle,
              ]}
            />
          </View>
        </Animated.View>

        {/* Quiet Bottom Edition Mark */}
        <Animated.View
          style={[
            styles.bottomFooter,
            footerStyle,
            { paddingBottom: Math.max(insets.bottom, 22) + 12 },
          ]}
        >
          <AppText style={[styles.editionText, { color: mutedColor }]}>
            SPRING / SUMMER COLLECTION
          </AppText>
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
  architecturalFrame: {
    position: 'absolute',
    left: 16,
    right: 16,
    borderWidth: 0.5,
  },
  centerBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  crestWrap: {
    marginBottom: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmarkMask: {
    overflow: 'hidden',
    paddingVertical: 4,
    paddingHorizontal: 10,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoHolder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheenBeam: {
    position: 'absolute',
    top: -14,
    bottom: -14,
    left: 0,
    width: 34,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    marginBottom: 14,
  },
  hairline: {
    height: 0.75,
    opacity: 0.75,
  },
  diamondDot: {
    width: 4,
    height: 4,
    transform: [{ rotate: '45deg' }],
  },
  subtitleWrap: {
    marginBottom: 28,
  },
  atelierText: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 4.5,
    textAlign: 'center',
  },
  progressTrack: {
    width: 112,
    height: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  bottomFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  editionText: {
    fontSize: 8.5,
    fontWeight: '600',
    letterSpacing: 2.8,
  },
});
