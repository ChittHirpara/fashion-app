import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Sparkles } from 'lucide-react-native';

import { useAuth } from '../src/context/AuthContext';
import { hasCompletedOnboarding } from '../src/services/onboardingStorage';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../src/theme';
import { BRAND } from '../src/constants';

/**
 * Root Application Entry & Intelligent Session Router
 * Determines user navigation state:
 * 1. If returning authenticated user -> /(tabs) Home Dashboard
 *    (or /style-profile if not yet completed)
 * 2. If first-time visitor -> /onboarding
 * 3. If returning unauthenticated visitor -> /welcome
 */
export default function EntryScreen() {
  const router = useRouter();
  const { isLoading: isAuthLoading, isAuthenticated, user } = useAuth();

  useEffect(() => {
    let isMounted = true;

    async function routeNavigation() {
      if (isAuthLoading) return;

      try {
        if (isAuthenticated && user) {
          if (!user.styleProfileCompleted) {
            router.replace('/style-profile');
          } else {
            router.replace('/(tabs)');
          }
          return;
        }

        const completedOnboarding = await hasCompletedOnboarding();
        if (!isMounted) return;

        if (completedOnboarding) {
          router.replace('/welcome');
        } else {
          router.replace('/onboarding');
        }
      } catch (error) {
        console.warn('[EntryScreen] Routing error:', error);
        if (isMounted) {
          router.replace('/welcome');
        }
      }
    }

    const timer = setTimeout(routeNavigation, 200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [isAuthLoading, isAuthenticated, user, router]);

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
