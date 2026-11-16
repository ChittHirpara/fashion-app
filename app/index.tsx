import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import {
  Sparkles,
  Layers,
  Bookmark,
  Compass,
  ArrowRight,
  ShieldCheck,
  Check,
  Palette,
} from 'lucide-react-native';

import { ScreenContainer } from '../src/components/common/ScreenContainer';
import { PrimaryButton } from '../src/components/common/PrimaryButton';
import { SecondaryButton } from '../src/components/common/SecondaryButton';
import { SectionHeader } from '../src/components/common/SectionHeader';
import { CustomIconButton } from '../src/components/common/CustomIconButton';
import { PremiumCard } from '../src/components/cards/PremiumCard';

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
import { BRAND } from '../src/constants';

export default function SplashScreen() {
  const [showTokensPreview, setShowTokensPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'system' | 'palette'>('system');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const handleAction = (label: string) => {
    setFeedbackMessage(label);
    setTimeout(() => setFeedbackMessage(null), 2500);
  };

  return (
    <ScreenContainer
      scrollable
      padded={false}
      backgroundColor={colors.background}
      statusBarStyle="dark"
      contentContainerStyle={styles.scrollContainer}
    >
      {/* Editorial Decorative Framing */}
      <View style={styles.outerFrame}>
        <View style={styles.cornerTopLeft} />
        <View style={styles.cornerTopRight} />

        {/* Top Editorial Monogram & Edition Badge */}
        <Animated.View
          entering={FadeInDown.duration(900).delay(200)}
          style={styles.editorialHeader}
        >
          <View style={styles.badgePill}>
            <Sparkles size={11} color={colors.accent} strokeWidth={2} />
            <Text style={styles.badgeText}>AUTUMN / WINTER 2026</Text>
          </View>
          <Text style={styles.editionLabel}>EDITION 01 • ATELIER FOUNDATION</Text>
        </Animated.View>

        {/* Wordmark & Brand Centerpiece */}
        <Animated.View
          entering={FadeIn.duration(1100).delay(350)}
          style={styles.brandHero}
        >
          <Text style={styles.superTitle}>THE DIGITAL WARDROBE</Text>

          <Text style={styles.wordmarkTitle}>REWEAR AI</Text>

          {/* Ornamental Hairline Accent Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.hairline} />
            <View style={styles.diamondEmblem} />
            <View style={styles.hairline} />
          </View>

          {/* Editorial Tagline */}
          <Text style={styles.tagline}>{BRAND.tagline}</Text>

          <Text style={styles.missionBrief}>
            Luxury fashion curation meets intelligent wardrobe sustainability.
            Curate timeless silhouettes, style existing garments, and rediscover your personal aesthetic.
          </Text>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View
          entering={FadeInUp.duration(900).delay(600)}
          style={styles.actionGroup}
        >
          <PrimaryButton
            title="EXPLORE ATELIER"
            variant="primary"
            size="lg"
            icon={<ArrowRight size={17} color={colors.white} strokeWidth={2} />}
            iconPosition="right"
            onPress={() => handleAction('Primary action triggered')}
          />

          <View style={styles.buttonSpacer} />

          <SecondaryButton
            title={showTokensPreview ? 'HIDE DESIGN SYSTEM' : 'INSPECT DESIGN SYSTEM'}
            variant="outline"
            size="md"
            icon={<Palette size={15} color={colors.primaryText} strokeWidth={1.8} />}
            onPress={() => setShowTokensPreview(!showTokensPreview)}
          />
        </Animated.View>

        {/* Feedback Banner */}
        {feedbackMessage && (
          <Animated.View entering={FadeIn.duration(300)} style={styles.toastBanner}>
            <Check size={14} color={colors.success} strokeWidth={2.2} />
            <Text style={styles.toastText}>{feedbackMessage}</Text>
          </Animated.View>
        )}

        {/* Expandable Design System Foundation Showcase */}
        {showTokensPreview && (
          <Animated.View
            entering={FadeInUp.duration(700)}
            style={styles.showcaseSection}
          >
            {/* Tab Selector */}
            <View style={styles.tabBar}>
              <Pressable
                onPress={() => setActiveTab('system')}
                style={[styles.tabItem, activeTab === 'system' && styles.tabItemActive]}
              >
                <Text
                  style={[
                    styles.tabItemText,
                    activeTab === 'system' && styles.tabItemTextActive,
                  ]}
                >
                  COMPONENTS
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab('palette')}
                style={[styles.tabItem, activeTab === 'palette' && styles.tabItemActive]}
              >
                <Text
                  style={[
                    styles.tabItemText,
                    activeTab === 'palette' && styles.tabItemTextActive,
                  ]}
                >
                  PALETTE & TOKENS
                </Text>
              </Pressable>
            </View>

            {activeTab === 'system' ? (
              <View style={styles.tabContent}>
                <SectionHeader
                  overline="FOUNDATION SYSTEM"
                  title="Design Components"
                  subtitle="Reusable, high-tactile mobile components"
                  actionText="SPECS"
                  onActionPress={() => handleAction('Component specs verified')}
                />

                {/* Card Showcase 1: Elevated */}
                <PremiumCard variant="elevated" style={styles.showcaseCard}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardOverline}>ELEVATED CARD COMPONENT</Text>
                    <View style={styles.statusDot} />
                  </View>
                  <Text style={styles.cardTitle}>Luxury Wardrobe Capsule</Text>
                  <Text style={styles.cardBody}>
                    Crafted with crisp white surface, 1px warm border (#E7E0D6), and soft ambient shadows.
                  </Text>

                  {/* Icon Buttons Row */}
                  <View style={styles.iconButtonsRow}>
                    <CustomIconButton
                      icon={<Bookmark size={17} color={colors.primaryText} strokeWidth={1.8} />}
                      onPress={() => handleAction('Bookmark button pressed')}
                      variant="outline"
                      accessibilityLabel="Save outfit"
                    />
                    <CustomIconButton
                      icon={<Compass size={17} color={colors.primaryText} strokeWidth={1.8} />}
                      onPress={() => handleAction('Compass button pressed')}
                      variant="tinted"
                      accessibilityLabel="Discover styles"
                    />
                    <CustomIconButton
                      icon={<Layers size={17} color={colors.primaryText} strokeWidth={1.8} />}
                      onPress={() => handleAction('Layers button pressed')}
                      variant="outline"
                      badge={3}
                      accessibilityLabel="Active wardrobe items"
                    />
                    <CustomIconButton
                      icon={<Sparkles size={17} color={colors.accent} strokeWidth={1.8} />}
                      onPress={() => handleAction('AI Stylist button pressed')}
                      variant="ghost"
                      accessibilityLabel="AI recommendations"
                    />
                  </View>
                </PremiumCard>

                {/* Card Showcase 2: Tinted & Outlined */}
                <View style={styles.cardsGrid}>
                  <PremiumCard variant="tinted" style={styles.gridHalfCard}>
                    <Text style={styles.gridCardLabel}>TINTED CARD</Text>
                    <Text style={styles.gridCardDesc}>
                      Warm oatmeal secondary background (#E8E0D4)
                    </Text>
                  </PremiumCard>

                  <PremiumCard variant="outlined" style={styles.gridHalfCard}>
                    <Text style={styles.gridCardLabel}>OUTLINED CARD</Text>
                    <Text style={styles.gridCardDesc}>
                      Minimalist hairline framing
                    </Text>
                  </PremiumCard>
                </View>

                {/* Button Variants Demo */}
                <View style={styles.buttonsDemo}>
                  <PrimaryButton
                    title="ACCENT VARIANT BUTTON"
                    variant="accent"
                    size="md"
                    onPress={() => handleAction('Accent button pressed')}
                    style={styles.demoButton}
                  />

                  <SecondaryButton
                    title="GHOST VARIANT BUTTON"
                    variant="ghost"
                    size="md"
                    onPress={() => handleAction('Ghost button pressed')}
                    style={styles.demoButton}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.tabContent}>
                <SectionHeader
                  overline="COLOR SYSTEM"
                  title="Curated Palette"
                  subtitle="Atmospheric tones inspired by luxury fashion ateliers"
                />

                {/* Palette Swatches List */}
                <View style={styles.swatchList}>
                  {[
                    {
                      name: 'Background Canvas',
                      hex: '#F7F4EE',
                      role: 'Warm ivory canvas',
                      border: true,
                    },
                    {
                      name: 'Secondary Background',
                      hex: '#E8E0D4',
                      role: 'Oatmeal / secondary surfaces',
                      border: false,
                    },
                    {
                      name: 'Accent Gold Bronze',
                      hex: '#B49A7A',
                      role: 'Champagne bronze luxury accents',
                      border: false,
                    },
                    {
                      name: 'Primary Text',
                      hex: '#292722',
                      role: 'Deep charcoal espresso',
                      border: false,
                    },
                    {
                      name: 'Secondary Text',
                      hex: '#888176',
                      role: 'Mineral warm taupe',
                      border: false,
                    },
                    {
                      name: 'Crisp White',
                      hex: '#FFFFFF',
                      role: 'Card surfaces & highlights',
                      border: true,
                    },
                    {
                      name: 'Hairline Border',
                      hex: '#E7E0D6',
                      role: 'Subtle structural separation',
                      border: false,
                    },
                  ].map((swatch, idx) => (
                    <View key={idx} style={styles.swatchRow}>
                      <View
                        style={[
                          styles.swatchBlock,
                          { backgroundColor: swatch.hex },
                          swatch.border && styles.swatchBordered,
                        ]}
                      />
                      <View style={styles.swatchInfo}>
                        <View style={styles.swatchHeader}>
                          <Text style={styles.swatchName}>{swatch.name}</Text>
                          <Text style={styles.swatchHex}>{swatch.hex}</Text>
                        </View>
                        <Text style={styles.swatchRole}>{swatch.role}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </Animated.View>
        )}

        {/* Verification Footer Badge */}
        <Animated.View
          entering={FadeIn.duration(800).delay(800)}
          style={styles.footerVerification}
        >
          <View style={styles.verifiedRow}>
            <ShieldCheck size={14} color={colors.accentDark} strokeWidth={2} />
            <Text style={styles.verifiedText}>
              PHASE 01 FOUNDATION ARCHITECTURE VERIFIED
            </Text>
          </View>
          <Text style={styles.footerTechStack}>
            Expo SDK 58 • React Native 0.88 • Expo Router • Reanimated • TypeScript
          </Text>
        </Animated.View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
  },
  outerFrame: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(231, 224, 214, 0.7)',
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
    backgroundColor: colors.background,
    position: 'relative',
  },
  cornerTopLeft: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 14,
    height: 14,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: colors.accent,
  },
  cornerTopRight: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 14,
    height: 14,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: colors.accent,
  },
  editorialHeader: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 154, 122, 0.14)',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: borderRadius.pill,
    marginBottom: 8,
  },
  badgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  editionLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
  },
  brandHero: {
    alignItems: 'center',
    textAlign: 'center',
    marginVertical: spacing.lg,
  },
  superTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  wordmarkTitle: {
    fontFamily: fonts.serif.medium,
    fontSize: 48,
    lineHeight: 56,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wordmark,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '60%',
    marginVertical: spacing.md,
  },
  hairline: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderStrong,
  },
  diamondEmblem: {
    width: 6,
    height: 6,
    backgroundColor: colors.accent,
    transform: [{ rotate: '45deg' }],
    marginHorizontal: 10,
  },
  tagline: {
    fontFamily: fonts.serif.medium,
    fontSize: 22,
    lineHeight: 30,
    color: colors.primaryText,
    letterSpacing: letterSpacing.normal,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  missionBrief: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.body,
    color: colors.secondaryText,
    textAlign: 'center',
    maxWidth: 320,
    marginTop: spacing.xs,
  },
  actionGroup: {
    width: '100%',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  buttonSpacer: {
    height: 12,
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: borderRadius.pill,
    alignSelf: 'center',
    marginVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...(shadows.subtle as object),
  },
  toastText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
    marginLeft: 6,
  },
  showcaseSection: {
    width: '100%',
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.secondaryBackground,
    borderRadius: borderRadius.button,
    padding: 3,
    marginBottom: spacing.lg,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.button - 2,
  },
  tabItemActive: {
    backgroundColor: colors.white,
    ...(shadows.subtle as object),
  },
  tabItemText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
  },
  tabItemTextActive: {
    color: colors.primaryText,
    fontFamily: fonts.sans.bold,
  },
  tabContent: {
    width: '100%',
  },
  showcaseCard: {
    marginBottom: spacing.base,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardOverline: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.success,
  },
  cardTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h3,
    lineHeight: lineHeights.h3,
    color: colors.primaryText,
    marginBottom: 6,
  },
  cardBody: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.bodySmall,
    color: colors.secondaryText,
    marginBottom: 16,
  },
  iconButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  cardsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
    gap: 12,
  },
  gridHalfCard: {
    flex: 1,
    padding: spacing.md,
  },
  gridCardLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: 4,
  },
  gridCardDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    lineHeight: lineHeights.caption,
    color: colors.secondaryText,
  },
  buttonsDemo: {
    marginTop: spacing.sm,
    gap: 10,
  },
  demoButton: {
    width: '100%',
  },
  swatchList: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  swatchBlock: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.sm,
    marginRight: 14,
  },
  swatchBordered: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  swatchInfo: {
    flex: 1,
  },
  swatchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  swatchName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  swatchHex: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  swatchRole: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.tertiaryText,
    marginTop: 2,
  },
  footerVerification: {
    alignItems: 'center',
    marginTop: spacing.xxl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  verifiedText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 6,
  },
  footerTechStack: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption - 1,
    color: colors.tertiaryText,
    letterSpacing: letterSpacing.normal,
    textAlign: 'center',
    marginTop: 2,
  },
});
