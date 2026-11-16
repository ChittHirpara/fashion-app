import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Calendar,
  Check,
  Heart,
  Palette,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import {
  apiDeleteOutfit,
  apiGetOutfitById,
  apiMarkOutfitWorn,
  apiToggleOutfitFavorite,
} from '../../src/services/outfitService';
import { Outfit } from '../../src/types/outfit';
import { ClothingItem } from '../../src/types/wardrobe';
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

export default function OutfitDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [wornToday, setWornToday] = useState(false);
  const [loggingWear, setLoggingWear] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;

    let mounted = true;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiGetOutfitById(id);
        if (mounted) {
          setOutfit(data);
        }
      } catch (err: any) {
        console.error('[OutfitDetail] Fetch error:', err);
        if (mounted) {
          setError(err?.response?.data?.message || 'Could not load outfit details.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchDetail();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleToggleFavorite = async () => {
    if (!outfit || togglingFav) return;
    try {
      setTogglingFav(true);
      const res = await apiToggleOutfitFavorite(outfit._id);
      setOutfit((prev) => (prev ? { ...prev, isFavorite: res.isFavorite } : null));
    } catch (err) {
      console.warn('[OutfitDetail] Favorite error:', err);
    } finally {
      setTogglingFav(false);
    }
  };

  const handleRecordWear = async () => {
    if (!outfit || loggingWear) return;
    try {
      setLoggingWear(true);
      await apiMarkOutfitWorn(outfit._id);
      setWornToday(true);
      Alert.alert(
        'Look Worn Today',
        'Wear count and rotation metrics have been incremented for every piece in this look.'
      );
    } catch (err) {
      console.warn('[OutfitDetail] Wear error:', err);
      Alert.alert('Error', 'Unable to record outfit wear.');
    } finally {
      setLoggingWear(false);
    }
  };

  const handleDelete = () => {
    if (!outfit) return;

    Alert.alert(
      'Remove Saved Look',
      'Are you sure you want to remove this look from your curated collection?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleting(true);
              await apiDeleteOutfit(outfit._id);
              router.back();
            } catch (err) {
              console.error('[OutfitDetail] Delete error:', err);
              Alert.alert('Error', 'Failed to delete outfit.');
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const navigateToGarment = (clothingItemId: string) => {
    router.push({
      pathname: '/clothing/[id]',
      params: { id: clothingItemId },
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Loading curated look...</Text>
      </View>
    );
  }

  if (error || !outfit) {
    return (
      <View style={[styles.container, styles.centerContent, { paddingTop: insets.top, paddingHorizontal: spacing.xl }]}>
        <Text style={styles.errorTitle}>Look Not Found</Text>
        <Text style={styles.errorSubtitle}>
          {error || 'This outfit combination could not be found.'}
        </Text>
        <Pressable style={styles.returnButton} onPress={() => router.back()}>
          <Text style={styles.returnButtonText}>Return to Saved Looks</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Floating Navigation Bar */}
      <View style={[styles.topNavBar, { paddingTop: insets.top + spacing.xs }]}>
        <Pressable
          style={styles.iconCircleButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <ArrowLeft size={20} color={colors.primaryText} />
        </Pressable>

        <View style={styles.topRightActions}>
          {/* Favorite Toggle */}
          <Pressable
            style={[styles.iconCircleButton, outfit.isFavorite && styles.favoriteActiveCircle]}
            onPress={handleToggleFavorite}
          >
            <Heart
              size={18}
              color={outfit.isFavorite ? colors.accent : colors.primaryText}
              fill={outfit.isFavorite ? colors.accent : 'transparent'}
            />
          </Pressable>

          {/* Delete Button */}
          <Pressable
            style={[styles.iconCircleButton, styles.deleteCircleButton]}
            onPress={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <ActivityIndicator size="small" color="#C0392B" />
            ) : (
              <Trash2 size={18} color="#C0392B" />
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 60, paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Section */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.headerSection}>
          <Text style={styles.outfitName}>{outfit.name}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>{outfit.occasion.toUpperCase()}</Text>
            </View>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>{outfit.style.toUpperCase()}</Text>
            </View>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>{outfit.mood.toUpperCase()}</Text>
            </View>
            <View style={styles.matchScoreBadge}>
              <Sparkles size={12} color={colors.accent} style={{ marginRight: 3 }} />
              <Text style={styles.matchScoreText}>{outfit.matchScore}% Match</Text>
            </View>
          </View>
        </Animated.View>

        {/* Garment Grid / Cards */}
        <Animated.View entering={FadeInDown.delay(100).duration(450)} style={styles.sectionContainer}>
          <Text style={styles.sectionHeading}>CURATED CONSTITUENT PIECES</Text>
          <View style={styles.garmentsGrid}>
            {outfit.clothingItems.map((ci, idx) => {
              const itemData = ci.clothingItemId as ClothingItem;
              if (!itemData || !itemData.imageUrl) return null;

              return (
                <Pressable
                  key={`piece-${idx}`}
                  style={styles.garmentCard}
                  onPress={() => navigateToGarment(itemData._id)}
                >
                  <Image
                    source={{ uri: itemData.imageUrl }}
                    style={styles.garmentCardImage}
                    resizeMode="cover"
                  />
                  <View style={styles.garmentRoleBadge}>
                    <Text style={styles.garmentRoleText}>{ci.role.toUpperCase()}</Text>
                  </View>
                  <View style={styles.garmentInfo}>
                    <Text style={styles.garmentCardName} numberOfLines={1}>
                      {itemData.name}
                    </Text>
                    <Text style={styles.garmentCardSub} numberOfLines={1}>
                      {itemData.primaryColor} · {itemData.subcategory || itemData.category}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>

        {/* Editorial Explanation */}
        {outfit.description ? (
          <Animated.View entering={FadeInDown.delay(200).duration(450)} style={styles.sectionContainer}>
            <Text style={styles.sectionHeading}>EDITORIAL STYLING NOTES</Text>
            <View style={styles.descriptionCard}>
              <Text style={styles.descriptionBody}>{outfit.description}</Text>
            </View>
          </Animated.View>
        ) : null}

        {/* Color Harmony */}
        {outfit.colorHarmony ? (
          <Animated.View entering={FadeInDown.delay(250).duration(450)} style={styles.sectionContainer}>
            <Text style={styles.sectionHeading}>COLOR HARMONY</Text>
            <View style={styles.harmonyCard}>
              <Palette size={16} color={colors.accent} style={{ marginRight: spacing.sm }} />
              <Text style={styles.harmonyText}>{outfit.colorHarmony}</Text>
            </View>
          </Animated.View>
        ) : null}

        {/* Styling Tips */}
        {outfit.stylingTips && outfit.stylingTips.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).duration(450)} style={styles.sectionContainer}>
            <Text style={styles.sectionHeading}>ACTIONABLE TIPS</Text>
            <View style={styles.tipsCard}>
              {outfit.stylingTips.map((tip, idx) => (
                <View key={`tip-${idx}`} style={styles.tipRow}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Mark as Worn Today Action */}
        <Animated.View entering={FadeInDown.delay(350).duration(450)} style={styles.wearActionCard}>
          <Text style={styles.wearCardTitle}>LOG TO ROTATION</Text>
          <Text style={styles.wearCardSub}>
            Confirming wear increments the wear count and records rotation history for all garments in this outfit.
          </Text>

          <Pressable
            style={[styles.wearButton, (wornToday || loggingWear) && styles.wearButtonActive]}
            onPress={handleRecordWear}
            disabled={loggingWear}
          >
            {loggingWear ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : wornToday ? (
              <>
                <Check size={16} color={colors.white} style={{ marginRight: 6 }} />
                <Text style={styles.wearButtonText}>Marked as Worn Today</Text>
              </>
            ) : (
              <>
                <Sparkles size={16} color={colors.white} style={{ marginRight: 6 }} />
                <Text style={styles.wearButtonText}>Wear This Look Today</Text>
              </>
            )}
          </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
  },
  errorTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.primaryText,
    marginBottom: spacing.xs,
  },
  errorSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.secondaryText,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  returnButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primaryText,
    borderRadius: borderRadius.full,
  },
  returnButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },

  /* Top Navigation Bar */
  topNavBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconCircleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  favoriteActiveCircle: {
    backgroundColor: '#FFF2F2',
  },
  deleteCircleButton: {
    backgroundColor: 'rgba(255, 240, 240, 0.95)',
  },

  /* Scroll Content */
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  /* Header Section */
  headerSection: {
    marginBottom: spacing.xl,
  },
  outfitName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h1,
    lineHeight: 40,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: spacing.xs + 2,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    alignItems: 'center',
  },
  badgePill: {
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  badgePillText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wider,
  },
  matchScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 154, 122, 0.12)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  matchScoreText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.accent,
  },

  /* Sections */
  sectionContainer: {
    marginBottom: spacing.xl,
  },
  sectionHeading: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs + 2,
  },

  /* Garments Grid */
  garmentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  garmentCard: {
    width: (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm) / 2,
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  garmentCardImage: {
    width: '100%',
    height: 140,
    backgroundColor: colors.secondaryBackground,
  },
  garmentRoleBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(41, 39, 34, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  garmentRoleText: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: colors.white,
    letterSpacing: 0.8,
  },
  garmentInfo: {
    padding: spacing.sm,
  },
  garmentCardName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  garmentCardSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
    marginTop: 2,
    textTransform: 'capitalize',
  },

  /* Cards */
  descriptionCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.sm,
  },
  descriptionBody: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    lineHeight: 22,
  },
  harmonyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.sm,
  },
  harmonyText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  tipsCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.sm,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  tipBullet: {
    fontFamily: fonts.sans.bold,
    fontSize: 14,
    color: colors.accent,
    marginRight: 6,
    lineHeight: 20,
  },
  tipText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    lineHeight: 20,
  },

  /* Wear Action Card */
  wearActionCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.xxl,
    ...shadows.sm,
  },
  wearCardTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 4,
  },
  wearCardSub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  wearButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingVertical: spacing.sm + 4,
    borderRadius: borderRadius.full,
  },
  wearButtonActive: {
    backgroundColor: colors.accent,
  },
  wearButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
});
