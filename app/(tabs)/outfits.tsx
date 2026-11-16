import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  Palette,
  RotateCw,
  Shirt,
  Sparkles,
  Sun,
  Tag,
  Wand2,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { apiGenerateOutfits, apiSaveOutfit } from '../../src/services/outfitService';
import { GeneratedOutfit, GeneratedOutfitItem } from '../../src/types/outfit';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const OCCASIONS = [
  'College',
  'Office',
  'Party',
  'Date',
  'Travel',
  'Wedding',
  'Everyday',
  'Formal Event',
];

const STYLES = [
  'Minimalist',
  'Old Money',
  'Streetwear',
  'Casual',
  'Formal',
  'Smart Casual',
  'Ethnic',
];

const MOODS = ['Effortless', 'Elegant', 'Bold', 'Relaxed', 'Sophisticated'];

const WEATHERS = ['Mild', 'Warm', 'Cool', 'Cold'];

const COLOR_OPTIONS = [
  'Beige',
  'Black',
  'White',
  'Navy',
  'Camel',
  'Olive',
  'Grey',
  'Cream',
  'Burgundy',
];

export default function OutfitGeneratorScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Styling Preferences State
  const [selectedOccasion, setSelectedOccasion] = useState('Everyday');
  const [selectedStyle, setSelectedStyle] = useState('Minimalist');
  const [selectedMood, setSelectedMood] = useState('Effortless');
  const [selectedWeather, setSelectedWeather] = useState('Mild');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [includeAccessories, setIncludeAccessories] = useState(true);
  const [excludeRecentlyWorn, setExcludeRecentlyWorn] = useState(false);

  // UI Flow State
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [outfits, setOutfits] = useState<GeneratedOutfit[]>([]);
  const [savedOutfitNames, setSavedOutfitNames] = useState<Set<string>>(new Set());
  const [savingOutfitIndex, setSavingOutfitIndex] = useState<number | null>(null);
  const [errorState, setErrorState] = useState<{
    code?: string;
    message: string;
  } | null>(null);

  const toggleColorSelection = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setErrorState(null);
      setGenerationStep('Scanning your capsule wardrobe...');

      const stepTimer1 = setTimeout(() => {
        setGenerationStep('Harmonizing silhouettes & colors...');
      }, 1200);

      const stepTimer2 = setTimeout(() => {
        setGenerationStep('Curating editorial styling tips...');
      }, 2400);

      const response = await apiGenerateOutfits({
        occasion: selectedOccasion,
        style: selectedStyle,
        mood: selectedMood,
        weather: selectedWeather,
        preferredColors: selectedColors.length > 0 ? selectedColors : undefined,
        includeAccessories,
        excludeRecentlyWorn,
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      if (response.success && response.outfits && response.outfits.length > 0) {
        setOutfits(response.outfits);
        setIsPreferencesOpen(false); // Collapse preferences to showcase looks
      } else {
        setErrorState({
          code: response.code || 'NO_OUTFITS',
          message:
            response.message ||
            'Could not style outfits with the selected criteria. Try adjusting your preferences.',
        });
      }
    } catch (err: any) {
      console.error('[OutfitGenerator] Error:', err);
      const code = err?.response?.data?.code;
      const message =
        err?.response?.data?.message ||
        'Unable to generate outfits at this time. Please verify network connection.';
      setErrorState({ code, message });
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveLook = async (outfit: GeneratedOutfit, index: number) => {
    try {
      setSavingOutfitIndex(index);
      await apiSaveOutfit({
        name: outfit.name,
        description: outfit.description,
        style: outfit.style,
        occasion: outfit.occasion,
        mood: outfit.mood,
        clothingItems: outfit.items.map((i) => ({
          clothingItemId: i.clothingItemId,
          role: i.role,
        })),
        stylingTips: outfit.stylingTips,
        colorHarmony: outfit.colorHarmony,
        matchScore: outfit.matchScore,
      });

      setSavedOutfitNames((prev) => new Set(prev).add(outfit.name));
    } catch (err) {
      console.error('[OutfitGenerator] Save error:', err);
      Alert.alert('Error', 'Unable to save look to your collection.');
    } finally {
      setSavingOutfitIndex(null);
    }
  };

  const navigateToGarment = (clothingItemId: string) => {
    router.push({
      pathname: '/clothing/[id]',
      params: { id: clothingItemId },
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Title */}
        <View style={styles.header}>
          <Text style={styles.headerSubtitle}>REWEAR AI STYLIST</Text>
          <Text style={styles.headerTitle}>Curate Your Look</Text>
          <Text style={styles.headerDescription}>
            Personalized outfit combinations curated exclusively from the pieces you already own.
          </Text>
        </View>

        {/* Preferences Collapsible Header */}
        <Pressable
          style={styles.preferencesToggleHeader}
          onPress={() => setIsPreferencesOpen((prev) => !prev)}
        >
          <View style={styles.preferencesToggleLeft}>
            <Wand2 size={18} color={colors.accent} style={{ marginRight: spacing.xs }} />
            <Text style={styles.preferencesToggleText}>Styling Preferences</Text>
          </View>
          <View style={styles.preferencesToggleRight}>
            <Text style={styles.preferencesSummaryText}>
              {selectedOccasion} · {selectedStyle}
            </Text>
            {isPreferencesOpen ? (
              <ChevronUp size={18} color={colors.secondaryText} />
            ) : (
              <ChevronDown size={18} color={colors.secondaryText} />
            )}
          </View>
        </Pressable>

        {/* Preferences Selection Section */}
        {isPreferencesOpen && (
          <Animated.View entering={FadeInDown.duration(300)} style={styles.preferencesBox}>
            {/* Occasion Selection */}
            <View style={styles.prefGroup}>
              <Text style={styles.prefLabel}>OCCASION</Text>
              <View style={styles.chipsRow}>
                {OCCASIONS.map((occ) => {
                  const isSelected = selectedOccasion === occ;
                  return (
                    <Pressable
                      key={occ}
                      style={[styles.prefChip, isSelected && styles.prefChipSelected]}
                      onPress={() => setSelectedOccasion(occ)}
                    >
                      <Text style={[styles.prefChipText, isSelected && styles.prefChipTextSelected]}>
                        {occ}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Style Aesthetic */}
            <View style={styles.prefGroup}>
              <Text style={styles.prefLabel}>STYLE AESTHETIC</Text>
              <View style={styles.chipsRow}>
                {STYLES.map((st) => {
                  const isSelected = selectedStyle === st;
                  return (
                    <Pressable
                      key={st}
                      style={[styles.prefChip, isSelected && styles.prefChipSelected]}
                      onPress={() => setSelectedStyle(st)}
                    >
                      <Text style={[styles.prefChipText, isSelected && styles.prefChipTextSelected]}>
                        {st}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Mood */}
            <View style={styles.prefGroup}>
              <Text style={styles.prefLabel}>MOOD</Text>
              <View style={styles.chipsRow}>
                {MOODS.map((md) => {
                  const isSelected = selectedMood === md;
                  return (
                    <Pressable
                      key={md}
                      style={[styles.prefChip, isSelected && styles.prefChipSelected]}
                      onPress={() => setSelectedMood(md)}
                    >
                      <Text style={[styles.prefChipText, isSelected && styles.prefChipTextSelected]}>
                        {md}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Weather */}
            <View style={styles.prefGroup}>
              <Text style={styles.prefLabel}>WEATHER</Text>
              <View style={styles.chipsRow}>
                {WEATHERS.map((w) => {
                  const isSelected = selectedWeather === w;
                  return (
                    <Pressable
                      key={w}
                      style={[styles.prefChip, isSelected && styles.prefChipSelected]}
                      onPress={() => setSelectedWeather(w)}
                    >
                      <Text style={[styles.prefChipText, isSelected && styles.prefChipTextSelected]}>
                        {w}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Preferred Colors */}
            <View style={styles.prefGroup}>
              <Text style={styles.prefLabel}>PREFERRED PALETTE (OPTIONAL)</Text>
              <View style={styles.chipsRow}>
                {COLOR_OPTIONS.map((col) => {
                  const isSelected = selectedColors.includes(col);
                  return (
                    <Pressable
                      key={col}
                      style={[styles.prefChip, isSelected && styles.prefChipSelected]}
                      onPress={() => toggleColorSelection(col)}
                    >
                      <Text style={[styles.prefChipText, isSelected && styles.prefChipTextSelected]}>
                        {col}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Toggle Switches */}
            <View style={styles.toggleRow}>
              <View style={styles.toggleTextGroup}>
                <Text style={styles.toggleTitle}>Include Accessories</Text>
                <Text style={styles.toggleSubtitle}>Add matching jewelry, bags, or belts</Text>
              </View>
              <Switch
                value={includeAccessories}
                onValueChange={setIncludeAccessories}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.white}
              />
            </View>

            <View style={[styles.toggleRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <View style={styles.toggleTextGroup}>
                <Text style={styles.toggleTitle}>Exclude Recently Worn</Text>
                <Text style={styles.toggleSubtitle}>Rotate away from items worn in the last 3 days</Text>
              </View>
              <Switch
                value={excludeRecentlyWorn}
                onValueChange={setExcludeRecentlyWorn}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.white}
              />
            </View>

            {/* Generate Outfits Button */}
            <Pressable
              style={[styles.generateButton, generating && styles.generateButtonDisabled]}
              onPress={handleGenerate}
              disabled={generating}
            >
              {generating ? (
                <View style={styles.generatingInnerRow}>
                  <ActivityIndicator size="small" color={colors.white} style={{ marginRight: spacing.sm }} />
                  <Text style={styles.generateButtonText}>Curating Looks...</Text>
                </View>
              ) : (
                <View style={styles.generatingInnerRow}>
                  <Sparkles size={18} color={colors.white} style={{ marginRight: spacing.xs }} />
                  <Text style={styles.generateButtonText}>Generate Outfits</Text>
                </View>
              )}
            </Pressable>
          </Animated.View>
        )}

        {/* Loading Indicator State */}
        {generating && (
          <Animated.View entering={FadeIn.duration(300)} style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.loadingStepText}>{generationStep}</Text>
          </Animated.View>
        )}

        {/* Error / Empty Wardrobe State */}
        {!generating && errorState && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.errorBox}>
            <Shirt size={32} color={colors.accent} style={{ marginBottom: spacing.sm }} />
            <Text style={styles.errorBoxTitle}>
              {errorState.code === 'EMPTY_WARDROBE'
                ? 'Your Wardrobe is Empty'
                : errorState.code === 'INSUFFICIENT_WARDROBE'
                ? 'More Pieces Needed'
                : 'Styling Assistance'}
            </Text>
            <Text style={styles.errorBoxMessage}>{errorState.message}</Text>
            <Pressable
              style={styles.addGarmentsButton}
              onPress={() => router.push('/add-clothing')}
            >
              <Text style={styles.addGarmentsButtonText}>Add Garments to Wardrobe</Text>
            </Pressable>
          </Animated.View>
        )}

        {/* Outfits Result Display */}
        {!generating && outfits.length > 0 && (
          <View style={styles.resultsContainer}>
            <View style={styles.resultsHeaderRow}>
              <Text style={styles.resultsHeading}>RECOMMENDED LOOKS ({outfits.length})</Text>
              <Pressable style={styles.regenerateButton} onPress={handleGenerate}>
                <RotateCw size={14} color={colors.accent} style={{ marginRight: 4 }} />
                <Text style={styles.regenerateButtonText}>Regenerate</Text>
              </Pressable>
            </View>

            {outfits.map((outfit, index) => {
              const isSaved = savedOutfitNames.has(outfit.name);
              const isSaving = savingOutfitIndex === index;

              return (
                <Animated.View
                  key={`outfit-${index}`}
                  entering={FadeInDown.delay(index * 150).duration(450)}
                  style={styles.outfitCard}
                >
                  {/* Outfit Card Header */}
                  <View style={styles.cardTopRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.outfitName}>{outfit.name}</Text>
                      <View style={styles.metaBadgeRow}>
                        <View style={styles.metaPill}>
                          <Text style={styles.metaPillText}>{outfit.occasion.toUpperCase()}</Text>
                        </View>
                        <View style={styles.metaPill}>
                          <Text style={styles.metaPillText}>{outfit.style.toUpperCase()}</Text>
                        </View>
                      </View>
                    </View>

                    {/* AI-Estimated Style Match Badge */}
                    <View style={styles.matchScoreBadge}>
                      <Sparkles size={12} color={colors.accent} style={{ marginRight: 3 }} />
                      <Text style={styles.matchScoreText}>{outfit.matchScore}% Match</Text>
                    </View>
                  </View>

                  {/* Clothing Items Grid / Row */}
                  <Text style={styles.garmentListTitle}>CURATED GARMENTS</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.garmentsScrollRow}
                  >
                    {outfit.items.map((garmentItem, gIdx) => {
                      const itemData = garmentItem.item;
                      if (!itemData) return null;

                      return (
                        <Pressable
                          key={`g-${gIdx}`}
                          style={styles.garmentThumbCard}
                          onPress={() => navigateToGarment(garmentItem.clothingItemId)}
                        >
                          <Image
                            source={{ uri: itemData.imageUrl }}
                            style={styles.garmentImage}
                            resizeMode="cover"
                          />
                          <View style={styles.roleOverlayBadge}>
                            <Text style={styles.roleOverlayText}>
                              {garmentItem.role.toUpperCase()}
                            </Text>
                          </View>
                          <Text style={styles.garmentName} numberOfLines={1}>
                            {itemData.name}
                          </Text>
                          <Text style={styles.garmentSub} numberOfLines={1}>
                            {itemData.primaryColor || itemData.category}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  {/* Editorial Description & Color Harmony */}
                  <Text style={styles.outfitDescription}>{outfit.description}</Text>
                  <View style={styles.colorHarmonyBox}>
                    <Palette size={14} color={colors.accent} style={{ marginRight: 6 }} />
                    <Text style={styles.colorHarmonyText}>
                      Harmony: {outfit.colorHarmony}
                    </Text>
                  </View>

                  {/* Styling Tips */}
                  {outfit.stylingTips && outfit.stylingTips.length > 0 && (
                    <View style={styles.tipsSection}>
                      <Text style={styles.tipsHeading}>STYLIST TIPS</Text>
                      {outfit.stylingTips.map((tip, tIdx) => (
                        <View key={`tip-${tIdx}`} style={styles.tipItemRow}>
                          <Text style={styles.tipBullet}>•</Text>
                          <Text style={styles.tipText}>{tip}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Save Look Button */}
                  <Pressable
                    style={[styles.saveLookButton, isSaved && styles.saveLookButtonSaved]}
                    onPress={() => handleSaveLook(outfit, index)}
                    disabled={isSaved || isSaving}
                  >
                    {isSaving ? (
                      <ActivityIndicator size="small" color={colors.white} />
                    ) : isSaved ? (
                      <>
                        <Check size={16} color={colors.white} style={{ marginRight: 6 }} />
                        <Text style={styles.saveLookButtonText}>Saved to Curated Looks</Text>
                      </>
                    ) : (
                      <>
                        <Bookmark size={16} color={colors.white} style={{ marginRight: 6 }} />
                        <Text style={styles.saveLookButtonText}>Save Look</Text>
                      </>
                    )}
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  /* Header */
  header: {
    marginBottom: spacing.lg,
  },
  headerSubtitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 4,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h1,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: spacing.xs,
  },
  headerDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    lineHeight: 20,
  },

  /* Preferences Collapsible Header */
  preferencesToggleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  preferencesToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  preferencesToggleText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wide,
  },
  preferencesToggleRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  preferencesSummaryText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },

  /* Preferences Box */
  preferencesBox: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  prefGroup: {
    marginBottom: spacing.lg,
  },
  prefLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs + 2,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  prefChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  prefChipSelected: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  prefChipText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  prefChipTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.medium,
  },

  /* Toggle Row */
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.sm,
  },
  toggleTextGroup: {
    flex: 1,
    paddingRight: spacing.md,
  },
  toggleTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  toggleSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: 2,
  },

  /* Generate Button */
  generateButton: {
    backgroundColor: colors.primaryText,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  generateButtonDisabled: {
    opacity: 0.7,
  },
  generatingInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  generateButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },

  /* Loading State */
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  loadingStepText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginTop: spacing.md,
    letterSpacing: letterSpacing.wide,
  },

  /* Error / Empty Wardrobe Box */
  errorBox: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginVertical: spacing.lg,
    ...shadows.sm,
  },
  errorBoxTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginBottom: spacing.xs,
  },
  errorBoxMessage: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  addGarmentsButton: {
    backgroundColor: colors.primaryText,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 4,
    borderRadius: borderRadius.full,
  },
  addGarmentsButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },

  /* Results Container */
  resultsContainer: {
    marginTop: spacing.sm,
  },
  resultsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  resultsHeading: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  regenerateButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accent,
  },

  /* Outfit Card */
  outfitCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  outfitName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 4,
  },
  metaBadgeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  metaPill: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  metaPillText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wider,
  },
  matchScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 154, 122, 0.12)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  matchScoreText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accent,
  },

  /* Garments Scroll */
  garmentListTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
  },
  garmentsScrollRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  garmentThumbCard: {
    width: 104,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    paddingBottom: 6,
  },
  garmentImage: {
    width: '100%',
    height: 104,
    backgroundColor: colors.secondaryBackground,
  },
  roleOverlayBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(41, 39, 34, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleOverlayText: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: colors.white,
    letterSpacing: 1,
  },
  garmentName: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.primaryText,
    paddingHorizontal: 6,
    marginTop: 4,
  },
  garmentSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
    paddingHorizontal: 6,
    textTransform: 'capitalize',
  },

  /* Description & Color Harmony */
  outfitDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    lineHeight: 20,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  colorHarmonyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
  },
  colorHarmonyText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },

  /* Styling Tips */
  tipsSection: {
    backgroundColor: '#FCFAF7',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    marginBottom: spacing.lg,
  },
  tipsHeading: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
  },
  tipItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  tipBullet: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.accent,
    marginRight: 6,
    lineHeight: 18,
  },
  tipText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
    lineHeight: 18,
  },

  /* Save Look Button */
  saveLookButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingVertical: spacing.sm + 4,
    borderRadius: borderRadius.full,
  },
  saveLookButtonSaved: {
    backgroundColor: colors.accent,
  },
  saveLookButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
});
