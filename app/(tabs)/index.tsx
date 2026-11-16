import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Sparkles,
  LogOut,
  SlidersHorizontal,
  Compass,
  Shirt,
  Layers,
  CheckCircle2,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { PrimaryButton } from '../../src/components/common/PrimaryButton';
import { SecondaryButton } from '../../src/components/common/SecondaryButton';
import { PremiumCard } from '../../src/components/cards/PremiumCard';
import { SectionHeader } from '../../src/components/common/SectionHeader';
import { useAuth } from '../../src/context/AuthContext';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  lineHeights,
  borderRadius,
  spacing,
  shadows,
} from '../../src/theme';

export default function HomeDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace('/welcome');
  };

  const handleEditProfile = () => {
    router.push('/style-profile');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header Bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.brandTitle}>REWEAR AI</Text>
            <Text style={styles.brandSubtitle}>DIGITAL ATELIER</Text>
          </View>

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Sign out of account"
          >
            <LogOut size={16} color={colors.primaryText} strokeWidth={1.8} />
            <Text style={styles.logoutText}>SIGN OUT</Text>
          </Pressable>
        </View>

        {/* Member Greeting Banner */}
        <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.greetingCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'A'}
            </Text>
          </View>

          <View style={styles.greetingTextGroup}>
            <View style={styles.memberPill}>
              <Sparkles size={10} color={colors.accent} strokeWidth={2} />
              <Text style={styles.memberPillText}>AUTHENTICATED MEMBER</Text>
            </View>
            <Text style={styles.greetingName}>{user?.fullName || 'Atelier Member'}</Text>
            <Text style={styles.greetingEmail}>{user?.email || 'member@rewear.ai'}</Text>
          </View>
        </Animated.View>

        {/* Style Profile Summary Card */}
        <Animated.View entering={FadeInDown.duration(600).delay(200)}>
          <SectionHeader
            overline="TAILORED IDENTITY"
            title="Your Style Profile"
            actionText="EDIT"
            onActionPress={handleEditProfile}
          />

          <PremiumCard variant="elevated" style={styles.profileSummaryCard}>
            {/* Preferred Styles */}
            <View style={styles.profileSection}>
              <Text style={styles.profileLabel}>Aesthetic Preferences</Text>
              <View style={styles.tagsRow}>
                {user?.stylePreferences && user.stylePreferences.length > 0 ? (
                  user.stylePreferences.map((style) => (
                    <View key={style} style={styles.tagPill}>
                      <Text style={styles.tagText}>{style}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyNote}>No styles selected yet</Text>
                )}
              </View>
            </View>

            {/* Favorite Colors */}
            <View style={styles.profileSection}>
              <Text style={styles.profileLabel}>Anchor Palette</Text>
              <View style={styles.tagsRow}>
                {user?.favoriteColors && user.favoriteColors.length > 0 ? (
                  user.favoriteColors.map((color) => (
                    <View key={color} style={styles.colorPill}>
                      <View style={styles.colorDot} />
                      <Text style={styles.colorText}>{color}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyNote}>No palette colors selected</Text>
                )}
              </View>
            </View>

            {/* Occasions & Department */}
            <View style={styles.profileMetaGrid}>
              <View style={styles.profileMetaCol}>
                <Text style={styles.profileLabel}>Department</Text>
                <Text style={styles.metaValue}>
                  {user?.fashionPreferences || 'Unspecified'}
                </Text>
              </View>

              <View style={styles.profileMetaCol}>
                <Text style={styles.profileLabel}>Frequent Occasions</Text>
                <Text style={styles.metaValue} numberOfLines={1}>
                  {user?.preferredOccasions && user.preferredOccasions.length > 0
                    ? user.preferredOccasions.join(', ')
                    : 'All Occasions'}
                </Text>
              </View>
            </View>
          </PremiumCard>
        </Animated.View>

        {/* Phase 04 Teaser Card */}
        <Animated.View entering={FadeInDown.duration(600).delay(300)} style={styles.teaserSection}>
          <PremiumCard variant="tinted" style={styles.teaserCard}>
            <View style={styles.teaserHeader}>
              <View style={styles.teaserBadge}>
                <CheckCircle2 size={12} color={colors.accentDark} strokeWidth={2} />
                <Text style={styles.teaserBadgeText}>PHASE 03 VERIFIED</Text>
              </View>
            </View>
            <Text style={styles.teaserTitle}>Wardrobe & AI Stylist Coming in Phase 04</Text>
            <Text style={styles.teaserBody}>
              Authentication and personalized style profiling are fully integrated. The digital closet photo cataloger, AI outfit generation engine, and capsule recommendations are set for Phase 04.
            </Text>

            <View style={styles.teaserActions}>
              <SecondaryButton
                title="UPDATE STYLE PREFERENCES"
                variant="outline"
                size="md"
                icon={<SlidersHorizontal size={14} color={colors.primaryText} strokeWidth={1.8} />}
                onPress={handleEditProfile}
              />
            </View>
          </PremiumCard>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xxl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    marginBottom: spacing.base,
  },
  brandTitle: {
    fontFamily: fonts.serif.medium,
    fontSize: 20,
    letterSpacing: letterSpacing.wordmark,
    color: colors.primaryText,
  },
  brandSubtitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    letterSpacing: letterSpacing.editorial,
    color: colors.accentDark,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: borderRadius.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  logoutText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wide,
    marginLeft: 5,
  },
  greetingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.xl,
    ...(shadows.subtle as object),
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.secondaryBackground,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarInitial: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 22,
    color: colors.primaryText,
  },
  greetingTextGroup: {
    flex: 1,
  },
  memberPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 154, 122, 0.14)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: borderRadius.pill,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  memberPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8.5,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  greetingName: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 20,
    color: colors.primaryText,
    lineHeight: 24,
  },
  greetingEmail: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  profileSummaryCard: {
    marginBottom: spacing.xl,
  },
  profileSection: {
    marginBottom: spacing.md,
  },
  profileLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPill: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: borderRadius.pill,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  colorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
    marginRight: 6,
  },
  colorText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  emptyNote: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.tertiaryText,
    fontStyle: 'italic',
  },
  profileMetaGrid: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: 12,
    marginTop: 4,
    gap: 16,
  },
  profileMetaCol: {
    flex: 1,
  },
  metaValue: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  teaserSection: {
    marginBottom: spacing.xl,
  },
  teaserCard: {
    padding: spacing.md,
  },
  teaserHeader: {
    marginBottom: 6,
  },
  teaserBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teaserBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 5,
  },
  teaserTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginBottom: 6,
  },
  teaserBody: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.bodySmall + 2,
    color: colors.secondaryText,
    marginBottom: 14,
  },
  teaserActions: {
    width: '100%',
  },
});
