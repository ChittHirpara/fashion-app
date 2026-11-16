import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Sparkles, ArrowRight, RotateCcw } from 'lucide-react-native';

import { PrimaryButton } from '../src/components/common/PrimaryButton';
import { SecondaryButton } from '../src/components/common/SecondaryButton';
import { resetOnboarding } from '../src/services/onboardingStorage';
import { BRAND } from '../src/constants';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  lineHeights,
  borderRadius,
  spacing,
  shadows,
} from '../src/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IS_SMALL_SCREEN = SCREEN_HEIGHT < 700;
const HERO_IMAGE_HEIGHT = Math.round(SCREEN_HEIGHT * (IS_SMALL_SCREEN ? 0.44 : 0.49));

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [resetting, setResetting] = useState(false);

  const handleCreateAccount = () => {
    router.push('/(auth)/sign-up');
  };

  const handleSignIn = () => {
    router.push('/(auth)/sign-in');
  };

  const handleReplayOnboarding = async () => {
    setResetting(true);
    await resetOnboarding();
    setResetting(false);
    router.replace('/onboarding');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Top Editorial Photography Hero with Gradient Scrim */}
      <View style={[styles.heroWrapper, { height: HERO_IMAGE_HEIGHT }]}>
        <Image
          source={require('../assets/images/onboarding/welcome-fashion.jpg')}
          style={styles.heroImage}
          resizeMode="cover"
          accessibilityLabel="High-fashion editorial model styling luxury garments"
        />

        {/* Dual Gradient Scrim for Accessible Text Contrast */}
        <LinearGradient
          colors={['rgba(41, 39, 34, 0.45)', 'transparent']}
          style={styles.topVignette}
          pointerEvents="none"
        />

        <LinearGradient
          colors={[
            'transparent',
            'rgba(247, 244, 238, 0.3)',
            'rgba(247, 244, 238, 0.85)',
            colors.background,
          ]}
          locations={[0.4, 0.65, 0.88, 1.0]}
          style={styles.bottomGradient}
          pointerEvents="none"
        />

        {/* Top Floating Editorial Badge */}
        <Animated.View
          entering={FadeInDown.duration(800).delay(150)}
          style={styles.topBadgeContainer}
        >
          <View style={styles.topBadgePill}>
            <Sparkles size={11} color={colors.accent} strokeWidth={2} />
            <Text style={styles.topBadgeText}>DIGITAL ATELIER</Text>
          </View>
        </Animated.View>
      </View>

      {/* Main Content Area */}
      <View style={styles.contentContainer}>
        {/* Brand Header */}
        <Animated.View
          entering={FadeIn.duration(900).delay(300)}
          style={styles.brandGroup}
        >
          <Text style={styles.wordmark}>REWEAR AI</Text>

          <View style={styles.dividerRow}>
            <View style={styles.hairline} />
            <View style={styles.diamond} />
            <View style={styles.hairline} />
          </View>

          <Text
            style={[
              styles.tagline,
              IS_SMALL_SCREEN && styles.taglineSmallScreen,
            ]}
          >
            {BRAND.tagline}
          </Text>

          <Text
            style={[
              styles.description,
              IS_SMALL_SCREEN && styles.descriptionSmallScreen,
            ]}
          >
            Your intelligent personal stylist. Digitize your closet, generate thoughtful outfit combinations, and cultivate your signature aesthetic.
          </Text>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View
          entering={FadeInUp.duration(900).delay(450)}
          style={styles.buttonGroup}
        >
          <PrimaryButton
            title="CREATE ACCOUNT"
            variant="primary"
            size={IS_SMALL_SCREEN ? 'md' : 'lg'}
            icon={<ArrowRight size={17} color={colors.white} strokeWidth={2} />}
            iconPosition="right"
            onPress={handleCreateAccount}
          />

          <View style={styles.buttonSpacing} />

          <SecondaryButton
            title="SIGN IN"
            variant="outline"
            size={IS_SMALL_SCREEN ? 'md' : 'lg'}
            onPress={handleSignIn}
          />
        </Animated.View>

        {/* Footer Disclaimer & Dev Reset */}
        <Animated.View
          entering={FadeIn.duration(700).delay(600)}
          style={styles.footer}
        >
          <Text style={styles.disclaimerText}>
            By continuing, you agree to our Terms of Service & Privacy Policy.
          </Text>

          {/* Discreet Replay Onboarding Dev Link */}
          <Pressable
            onPress={handleReplayOnboarding}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={({ pressed }) => [
              styles.replayRow,
              { opacity: pressed ? 0.6 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Replay onboarding slides"
          >
            <RotateCcw size={11} color={colors.tertiaryText} strokeWidth={1.8} />
            <Text style={styles.replayText}>
              {resetting ? 'Resetting...' : 'Replay Onboarding'}
            </Text>
          </Pressable>
        </Animated.View>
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
  heroWrapper: {
    width: SCREEN_WIDTH,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: colors.secondaryBackground,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  topVignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 70,
  },
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '65%',
  },
  topBadgeContainer: {
    position: 'absolute',
    top: 14,
    left: spacing.screenPadding,
  },
  topBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(247, 244, 238, 0.92)',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    borderColor: 'rgba(231, 224, 214, 0.8)',
    ...(shadows.subtle as object),
  },
  topBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.primaryText,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: spacing.screenPadding + 4,
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingTop: IS_SMALL_SCREEN ? 4 : 12,
  },
  brandGroup: {
    alignItems: 'center',
    textAlign: 'center',
  },
  wordmark: {
    fontFamily: fonts.serif.medium,
    fontSize: 22,
    letterSpacing: letterSpacing.wordmark,
    color: colors.primaryText,
    textAlign: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 90,
    marginVertical: 10,
  },
  hairline: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderStrong,
  },
  diamond: {
    width: 5,
    height: 5,
    backgroundColor: colors.accent,
    transform: [{ rotate: '45deg' }],
    marginHorizontal: 8,
  },
  tagline: {
    fontFamily: fonts.serif.medium,
    fontSize: 28,
    lineHeight: 34,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    textAlign: 'center',
    marginBottom: 8,
  },
  taglineSmallScreen: {
    fontSize: 23,
    lineHeight: 28,
  },
  description: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.bodySmall + 3,
    color: colors.secondaryText,
    textAlign: 'center',
    maxWidth: SCREEN_WIDTH * 0.86,
  },
  descriptionSmallScreen: {
    fontSize: fontSizes.caption,
    lineHeight: lineHeights.caption + 3,
  },
  buttonGroup: {
    width: '100%',
    marginVertical: IS_SMALL_SCREEN ? 10 : 16,
  },
  buttonSpacing: {
    height: 12,
  },
  footer: {
    alignItems: 'center',
  },
  disclaimerText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption - 1,
    lineHeight: lineHeights.caption,
    color: colors.tertiaryText,
    textAlign: 'center',
    maxWidth: 290,
  },
  replayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  replayText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption - 1,
    color: colors.tertiaryText,
    letterSpacing: letterSpacing.normal,
    marginLeft: 5,
  },
});
