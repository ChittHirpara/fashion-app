import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, UserPlus } from 'lucide-react-native';

import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { PrimaryButton } from '../../src/components/common/PrimaryButton';
import { CustomIconButton } from '../../src/components/common/CustomIconButton';
import { PremiumCard } from '../../src/components/cards/PremiumCard';
import { colors, fonts, fontSizes, letterSpacing, lineHeights, spacing } from '../../src/theme';

export default function SignUpStubScreen() {
  const router = useRouter();

  return (
    <ScreenContainer padded backgroundColor={colors.background} statusBarStyle="dark">
      <View style={styles.header}>
        <CustomIconButton
          icon={<ArrowLeft size={20} color={colors.primaryText} strokeWidth={1.8} />}
          onPress={() => router.back()}
          variant="outline"
          accessibilityLabel="Go back"
        />
        <Text style={styles.brandWordmark}>REWEAR AI</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <UserPlus size={22} color={colors.accentDark} strokeWidth={1.8} />
        </View>

        <Text style={styles.overline}>EXCLUSIVE ACCESS</Text>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Begin curating your personal capsule wardrobe with intelligent styling assistance.
        </Text>

        <PremiumCard variant="tinted" style={styles.noticeCard}>
          <Text style={styles.cardHeader}>PHASE 02 ROUTE STUB</Text>
          <Text style={styles.cardBody}>
            Account registration, wardrobe onboarding questionnaire, and profile setup will be implemented in Phase 03.
          </Text>
        </PremiumCard>

        <View style={styles.actionGroup}>
          <PrimaryButton
            title="RETURN TO WELCOME"
            variant="primary"
            size="md"
            onPress={() => router.replace('/welcome')}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  brandWordmark: {
    fontFamily: fonts.serif.medium,
    fontSize: 18,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wordmark,
  },
  headerPlaceholder: {
    width: 42,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(180, 154, 122, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  overline: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  title: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h1,
    lineHeight: lineHeights.h1,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    lineHeight: lineHeights.body,
    color: colors.secondaryText,
    textAlign: 'center',
    maxWidth: 300,
    marginBottom: spacing.xl,
  },
  noticeCard: {
    width: '100%',
    marginBottom: spacing.xxl,
  },
  cardHeader: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
    marginBottom: 6,
  },
  cardBody: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.bodySmall,
    color: colors.secondaryText,
  },
  actionGroup: {
    width: '100%',
  },
});
