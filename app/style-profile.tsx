import React, { useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { PrimaryButton } from '../src/components/common/PrimaryButton';
import { CustomIconButton } from '../src/components/common/CustomIconButton';
import { useAuth } from '../src/context/AuthContext';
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const FASHION_STYLES = [
  'Casual',
  'Streetwear',
  'Minimalist',
  'Formal',
  'Ethnic',
  'Sporty',
  'Old Money',
];

const FAVORITE_COLORS: { name: string; hex: string; border?: boolean }[] = [
  { name: 'Black', hex: '#1C1B1A' },
  { name: 'White', hex: '#FFFFFF', border: true },
  { name: 'Beige', hex: '#D8C7B5' },
  { name: 'Brown', hex: '#634832' },
  { name: 'Navy', hex: '#1F2A44' },
  { name: 'Grey', hex: '#8C8E91' },
  { name: 'Pastels', hex: '#E7D5C9' },
  { name: 'Other', hex: '#B49A7A' },
];

const OCCASIONS = [
  'Everyday',
  'College',
  'Office',
  'Party',
  'Wedding',
  'Travel',
  'Special events',
];

const FASHION_PREFERENCES: ('Men' | 'Women' | 'Unisex')[] = ['Men', 'Women', 'Unisex'];

export default function StyleProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { updateStyleProfile } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedGender, setSelectedGender] = useState<'Men' | 'Women' | 'Unisex' | ''>('');
  const [saving, setSaving] = useState(false);

  const toggleSelection = (item: string, list: string[], setList: (val: string[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSaveProfile();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSaveProfile();
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateStyleProfile({
        stylePreferences: selectedStyles,
        favoriteColors: selectedColors,
        preferredOccasions: selectedOccasions,
        fashionPreferences: selectedGender,
      });
    } catch (error) {
      console.warn('Failed to save style profile:', error);
    } finally {
      setSaving(false);
      // Navigate to Home Dashboard
      router.replace('/(tabs)');
    }
  };

  // Animated progress bar
  const progressStyle = useAnimatedStyle(() => {
    const percentage = (currentStep / 4) * 100;
    return {
      width: withTiming(`${percentage}%`, { duration: 300 }),
    };
  }, [currentStep]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          {currentStep > 1 ? (
            <CustomIconButton
              icon={<ArrowLeft size={18} color={colors.primaryText} strokeWidth={1.8} />}
              onPress={handleBack}
              variant="outline"
              size="sm"
              accessibilityLabel="Previous step"
            />
          ) : (
            <View style={styles.badgePill}>
              <Sparkles size={10} color={colors.accent} strokeWidth={2} />
              <Text style={styles.badgePillText}>ATELIER SETUP</Text>
            </View>
          )}
        </View>

        <Pressable
          onPress={handleSkip}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
          accessibilityRole="button"
        >
          <Text style={styles.skipText}>SKIP</Text>
        </Pressable>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarTrack}>
          <Animated.View style={[styles.progressBarFill, progressStyle]} />
        </View>
        <Text style={styles.stepCounterText}>STEP 0{currentStep} OF 04</Text>
      </View>

      {/* Step Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {currentStep === 1 && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.stepBox}>
            <Text style={styles.stepOverline}>AESTHETIC IDENTITY</Text>
            <Text style={styles.stepTitle}>Preferred Fashion Styles</Text>
            <Text style={styles.stepSubtitle}>
              Select the silhouettes and styling moods you gravitate towards. Choose as many as you like.
            </Text>

            <View style={styles.chipsGrid}>
              {FASHION_STYLES.map((style) => {
                const isSelected = selectedStyles.includes(style);
                return (
                  <Pressable
                    key={style}
                    onPress={() => toggleSelection(style, selectedStyles, setSelectedStyles)}
                    style={({ pressed }) => [
                      styles.chip,
                      isSelected && styles.chipActive,
                      { opacity: pressed ? 0.85 : 1 },
                    ]}
                  >
                    <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                      {style}
                    </Text>
                    {isSelected && (
                      <Check size={14} color={colors.white} strokeWidth={2.5} style={styles.chipCheck} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        )}

        {currentStep === 2 && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.stepBox}>
            <Text style={styles.stepOverline}>COLOR HARMONY</Text>
            <Text style={styles.stepTitle}>Favorite Colors</Text>
            <Text style={styles.stepSubtitle}>
              Which hues anchor your wardrobe? We will prioritize these palette tones in your recommendations.
            </Text>

            <View style={styles.colorsGrid}>
              {FAVORITE_COLORS.map((col) => {
                const isSelected = selectedColors.includes(col.name);
                return (
                  <Pressable
                    key={col.name}
                    onPress={() => toggleSelection(col.name, selectedColors, setSelectedColors)}
                    style={({ pressed }) => [
                      styles.colorCard,
                      isSelected && styles.colorCardActive,
                      { opacity: pressed ? 0.85 : 1 },
                    ]}
                  >
                    <View
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: col.hex },
                        col.border && styles.colorSwatchBorder,
                      ]}
                    />
                    <Text
                      style={[
                        styles.colorCardText,
                        isSelected && styles.colorCardTextActive,
                      ]}
                    >
                      {col.name}
                    </Text>
                    {isSelected && (
                      <View style={styles.colorCheckBadge}>
                        <Check size={11} color={colors.white} strokeWidth={2.5} />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        )}

        {currentStep === 3 && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.stepBox}>
            <Text style={styles.stepOverline}>LIFESTYLE & OCCASIONS</Text>
            <Text style={styles.stepTitle}>Preferred Occasions</Text>
            <Text style={styles.stepSubtitle}>
              Where do you spend most of your time dressing with intention?
            </Text>

            <View style={styles.chipsGrid}>
              {OCCASIONS.map((occasion) => {
                const isSelected = selectedOccasions.includes(occasion);
                return (
                  <Pressable
                    key={occasion}
                    onPress={() =>
                      toggleSelection(occasion, selectedOccasions, setSelectedOccasions)
                    }
                    style={({ pressed }) => [
                      styles.chip,
                      isSelected && styles.chipActive,
                      { opacity: pressed ? 0.85 : 1 },
                    ]}
                  >
                    <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                      {occasion}
                    </Text>
                    {isSelected && (
                      <Check size={14} color={colors.white} strokeWidth={2.5} style={styles.chipCheck} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        )}

        {currentStep === 4 && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.stepBox}>
            <Text style={styles.stepOverline}>STYLING FOCUS</Text>
            <Text style={styles.stepTitle}>Fashion Department</Text>
            <Text style={styles.stepSubtitle}>
              Select the collection department that best aligns with your personal styling needs.
            </Text>

            <View style={styles.genderCardsContainer}>
              {FASHION_PREFERENCES.map((pref) => {
                const isSelected = selectedGender === pref;
                return (
                  <Pressable
                    key={pref}
                    onPress={() => setSelectedGender(pref)}
                    style={({ pressed }) => [
                      styles.genderCard,
                      isSelected && styles.genderCardActive,
                      { opacity: pressed ? 0.9 : 1 },
                    ]}
                  >
                    <View style={styles.genderCardLeft}>
                      <View
                        style={[
                          styles.radioCircle,
                          isSelected && styles.radioCircleActive,
                        ]}
                      >
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                      <Text
                        style={[
                          styles.genderCardTitle,
                          isSelected && styles.genderCardTitleActive,
                        ]}
                      >
                        {pref}
                      </Text>
                    </View>
                    <Text style={styles.genderCardDesc}>
                      {pref === 'Men' && 'Tailored menswear, relaxed silhouettes & essentials'}
                      {pref === 'Women' && 'Womenswear styling, dresses, capsules & elevated pieces'}
                      {pref === 'Unisex' && 'Fluid styling, androgynous cuts & versatile items'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* Bottom Action CTA */}
      <View style={styles.bottomBar}>
        <PrimaryButton
          title={currentStep === 4 ? 'COMPLETE PROFILE' : 'CONTINUE'}
          variant="primary"
          size="lg"
          loading={saving}
          icon={<ArrowRight size={17} color={colors.white} strokeWidth={2} />}
          iconPosition="right"
          onPress={handleNext}
        />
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.md,
  },
  topBarLeft: {
    flex: 1,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 154, 122, 0.14)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: borderRadius.pill,
    alignSelf: 'flex-start',
  },
  badgePillText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 5,
    textTransform: 'uppercase',
  },
  skipText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
  },
  progressBarContainer: {
    paddingHorizontal: spacing.screenPadding,
    marginBottom: spacing.md,
  },
  progressBarTrack: {
    height: 3,
    backgroundColor: colors.border,
    borderRadius: 1.5,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  stepCounterText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
  },
  scrollContent: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xxl,
  },
  stepBox: {
    width: '100%',
    paddingTop: spacing.sm,
  },
  stepOverline: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  stepTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 30,
    lineHeight: 36,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.body,
    color: colors.secondaryText,
    marginBottom: spacing.xl,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.pill,
    paddingVertical: 10,
    paddingHorizontal: 16,
    ...(shadows.subtle as object),
  },
  chipActive: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  chipText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  chipTextActive: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },
  chipCheck: {
    marginLeft: 6,
  },
  colorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorCard: {
    width: (SCREEN_WIDTH - spacing.screenPadding * 2 - 12) / 2,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.card,
    padding: 12,
    position: 'relative',
    ...(shadows.subtle as object),
  },
  colorCardActive: {
    borderColor: colors.accentDark,
    backgroundColor: '#FAF7F2',
  },
  colorSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 10,
  },
  colorSwatchBorder: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  colorCardText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    flex: 1,
  },
  colorCardTextActive: {
    fontFamily: fonts.sans.bold,
    color: colors.primaryText,
  },
  colorCheckBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 6,
    right: 6,
  },
  genderCardsContainer: {
    gap: 14,
  },
  genderCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.card,
    padding: 16,
    ...(shadows.subtle as object),
  },
  genderCardActive: {
    borderColor: colors.accentDark,
    backgroundColor: '#FAF7F2',
  },
  genderCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioCircleActive: {
    borderColor: colors.accentDark,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accentDark,
  },
  genderCardTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 20,
    color: colors.primaryText,
  },
  genderCardTitleActive: {
    color: colors.primaryText,
  },
  genderCardDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    lineHeight: lineHeights.caption + 2,
    color: colors.secondaryText,
    paddingLeft: 30,
  },
  bottomBar: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
});
