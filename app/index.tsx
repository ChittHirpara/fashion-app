import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Sparkles } from 'lucide-react-native';

import { hasCompletedOnboarding } from '../src/services/onboardingStorage';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../src/theme';
import { BRAND } from '../src/constants';

/**
 * Root Application Entry & Onboarding Router
 * Reads AsyncStorage to route the user:
 * - First launch (or reset): routes to /onboarding
 * - Subsequent launches: routes to /welcome
 * Displays a refined luxury splash while checking persistence.
 */
export default function EntryScreen() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function checkState() {
      try {
        const completed = await hasCompletedOnboarding();
        if (!isMounted) return;

        if (completed) {
          router.replace('/welcome');
        } else {
          router.replace('/onboarding');
        }
      } catch (error) {
        console.warn('Error reading onboarding status:', error);
        if (isMounted) {
          router.replace('/onboarding');
        }
      } finally {
        if (isMounted) {
          setChecking(false);
        }
      }
    }

    // Small delay to allow fonts and native splash to settle gracefully
    const timer = setTimeout(checkState, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [router]);

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeIn.duration(600)} style={styles.center}>
        <View style={styles.badgePill}>
          <Sparkles size={11} color={colors.accent} strokeWidth={2} />
          <Text style={styles.badgeText}>DIGITAL ATELIER</Text>
        </View>

        <Text style={styles.wordmark}>{BRAND.wordmark}</Text>

        <View style={styles.dividerRow}>
          <View style={styles.hairline} />
          <View style={styles.diamond} />
          <View style={styles.hairline} />
        </View>

        <Text style={styles.tagline}>{BRAND.tagline}</Text>

        <View style={styles.loaderArea}>
          <ActivityIndicator size="small" color={colors.accent} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 154, 122, 0.14)',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 9999,
    marginBottom: spacing.md,
  },
  badgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  wordmark: {
    fontFamily: fonts.serif.medium,
    fontSize: 34,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wordmark,
    textAlign: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 80,
    marginVertical: 12,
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
    fontSize: 18,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.normal,
    textAlign: 'center',
  },
  loaderArea: {
    marginTop: spacing.xxl,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
