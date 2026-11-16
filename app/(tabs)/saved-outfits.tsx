import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bookmark,
  Check,
  Heart,
  RotateCw,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import {
  apiDeleteOutfit,
  apiGetSavedOutfits,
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

const OCCASION_FILTERS = [
  'All',
  'Favorites',
  'Everyday',
  'Office',
  'Party',
  'Date',
  'College',
  'Travel',
];

export default function SavedOutfitsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [savedOutfits, setSavedOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [wornOutfitIds, setWornOutfitIds] = useState<Set<string>>(new Set());

  const fetchOutfits = async (filter: string = activeFilter, isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);

      const params: { favorite?: boolean; occasion?: string } = {};
      if (filter === 'Favorites') {
        params.favorite = true;
      } else if (filter !== 'All') {
        params.occasion = filter;
      }

      const res = await apiGetSavedOutfits(params);
      if (res.success) {
        setSavedOutfits(res.outfits);
      }
    } catch (err) {
      console.warn('[SavedOutfits] Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOutfits(activeFilter, false);
    }, [activeFilter])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOutfits(activeFilter, true);
  };

  const handleFilterSelect = (filter: string) => {
    setActiveFilter(filter);
    fetchOutfits(filter, false);
  };

  const handleToggleFavorite = async (id: string) => {
    try {
      const res = await apiToggleOutfitFavorite(id);
      setSavedOutfits((prev) =>
        prev.map((o) => (o._id === id ? { ...o, isFavorite: res.isFavorite } : o))
      );
    } catch (err) {
      console.warn('[SavedOutfits] Favorite error:', err);
    }
  };

  const handleMarkWorn = async (id: string) => {
    try {
      await apiMarkOutfitWorn(id);
      setWornOutfitIds((prev) => new Set(prev).add(id));
      Alert.alert(
        'Look Worn Today',
        'Wear count and rotation metrics have been updated for all pieces in this outfit.'
      );
    } catch (err) {
      console.warn('[SavedOutfits] Wear error:', err);
      Alert.alert('Error', 'Unable to record outfit wear.');
    }
  };

  const handleDeleteOutfit = (id: string, name: string) => {
    Alert.alert(
      'Remove Saved Look',
      `Are you sure you want to remove "${name}" from your saved collection?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiDeleteOutfit(id);
              setSavedOutfits((prev) => prev.filter((o) => o._id !== id));
            } catch (err) {
              console.warn('[SavedOutfits] Delete error:', err);
              Alert.alert('Error', 'Failed to delete outfit.');
            }
          },
        },
      ]
    );
  };

  const navigateToDetail = (outfitId: string) => {
    router.push({
      pathname: '/outfit/[id]',
      params: { id: outfitId },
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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerSubtitle}>CURATED CAPSULE</Text>
          <Text style={styles.headerTitle}>Saved Looks</Text>
          <Text style={styles.headerDescription}>
            Your library of favorite outfit combinations ready for every moment.
          </Text>
        </View>

        {/* Filter Chips Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {OCCASION_FILTERS.map((filter) => {
            const isSelected = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                style={[styles.filterChip, isSelected && styles.filterChipSelected]}
                onPress={() => handleFilterSelect(filter)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isSelected && styles.filterChipTextSelected,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Loading Spinner */}
        {loading && !refreshing && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.loadingText}>Loading saved looks...</Text>
          </View>
        )}

        {/* Empty State */}
        {!loading && savedOutfits.length === 0 && (
          <View style={styles.emptyBox}>
            <Bookmark size={36} color={colors.accent} style={{ marginBottom: spacing.sm }} />
            <Text style={styles.emptyTitle}>No Saved Looks</Text>
            <Text style={styles.emptySubtitle}>
              {activeFilter !== 'All'
                ? `No saved looks found matching "${activeFilter}".`
                : 'You have not saved any curated outfit combinations yet.'}
            </Text>
            <Pressable
              style={styles.goToStylistButton}
              onPress={() => router.push('/(tabs)/outfits')}
            >
              <Sparkles size={16} color={colors.white} style={{ marginRight: 6 }} />
              <Text style={styles.goToStylistButtonText}>Generate Outfits</Text>
            </Pressable>
          </View>
        )}

        {/* Outfits List */}
        {!loading &&
          savedOutfits.map((outfit, index) => {
            const hasWornToday = wornOutfitIds.has(outfit._id);

            return (
              <Animated.View
                key={outfit._id}
                entering={FadeInDown.delay(index * 100).duration(400)}
                style={styles.outfitCard}
              >
                {/* Header Row */}
                <Pressable onPress={() => navigateToDetail(outfit._id)}>
                  <View style={styles.cardHeaderRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.outfitName}>{outfit.name}</Text>
                      <Text style={styles.outfitMeta}>
                        {outfit.occasion.toUpperCase()} · {outfit.style.toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.matchScoreBadge}>
                      <Text style={styles.matchScoreText}>{outfit.matchScore}% Match</Text>
                    </View>
                  </View>
                </Pressable>

                {/* Clothing Garments Thumbnails */}
                <Pressable
                  onPress={() => navigateToDetail(outfit._id)}
                  style={styles.garmentsRow}
                >
                  {outfit.clothingItems.map((ci, idx) => {
                    const itemData = ci.clothingItemId as ClothingItem;
                    if (!itemData || !itemData.imageUrl) return null;

                    return (
                      <View key={`thumb-${idx}`} style={styles.thumbWrapper}>
                        <Image
                          source={{ uri: itemData.imageUrl }}
                          style={styles.thumbImage}
                          resizeMode="cover"
                        />
                        <View style={styles.roleTag}>
                          <Text style={styles.roleTagText}>{ci.role.toUpperCase()}</Text>
                        </View>
                      </View>
                    );
                  })}
                </Pressable>

                {/* Description */}
                {outfit.description ? (
                  <Text style={styles.descriptionText} numberOfLines={2}>
                    {outfit.description}
                  </Text>
                ) : null}

                {/* Card Action Footer */}
                <View style={styles.cardActionFooter}>
                  {/* Wear Button */}
                  <Pressable
                    style={[
                      styles.wearActionBtn,
                      hasWornToday && styles.wearActionBtnActive,
                    ]}
                    onPress={() => handleMarkWorn(outfit._id)}
                  >
                    {hasWornToday ? (
                      <>
                        <Check size={14} color={colors.white} style={{ marginRight: 4 }} />
                        <Text style={styles.wearActionText}>Worn Today</Text>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} color={colors.primaryText} style={{ marginRight: 4 }} />
                        <Text style={[styles.wearActionText, { color: colors.primaryText }]}>
                          Wear Today
                        </Text>
                      </>
                    )}
                  </Pressable>

                  <View style={styles.footerIconActions}>
                    {/* Favorite Toggle */}
                    <Pressable
                      style={[
                        styles.iconActionBtn,
                        outfit.isFavorite && styles.favoriteActiveBtn,
                      ]}
                      onPress={() => handleToggleFavorite(outfit._id)}
                    >
                      <Heart
                        size={18}
                        color={outfit.isFavorite ? colors.accent : colors.primaryText}
                        fill={outfit.isFavorite ? colors.accent : 'transparent'}
                      />
                    </Pressable>

                    {/* Delete Action */}
                    <Pressable
                      style={[styles.iconActionBtn, styles.deleteActionBtn]}
                      onPress={() => handleDeleteOutfit(outfit._id, outfit.name)}
                    >
                      <Trash2 size={16} color="#C0392B" />
                    </Pressable>
                  </View>
                </View>
              </Animated.View>
            );
          })}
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
    marginBottom: spacing.md,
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

  /* Filter Scroll */
  filterScroll: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipSelected: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  filterChipText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  filterChipTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.medium,
  },

  /* Loading State */
  loadingBox: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  loadingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginTop: spacing.sm,
  },

  /* Empty State */
  emptyBox: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginVertical: spacing.xl,
    ...shadows.sm,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  goToStylistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 4,
    borderRadius: borderRadius.full,
  },
  goToStylistButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },

  /* Outfit Card */
  outfitCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  outfitName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 2,
  },
  outfitMeta: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.accent,
    letterSpacing: letterSpacing.wider,
  },
  matchScoreBadge: {
    backgroundColor: 'rgba(180, 154, 122, 0.12)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  matchScoreText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accent,
  },

  /* Garments Row */
  garmentsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  thumbWrapper: {
    width: 68,
    height: 68,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    backgroundColor: colors.secondaryBackground,
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  roleTag: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    right: 2,
    backgroundColor: 'rgba(41, 39, 34, 0.85)',
    paddingVertical: 1,
    borderRadius: 2,
    alignItems: 'center',
  },
  roleTagText: {
    fontFamily: fonts.sans.medium,
    fontSize: 7,
    color: colors.white,
    letterSpacing: 0.5,
  },

  descriptionText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    lineHeight: 18,
    marginBottom: spacing.md,
  },

  /* Footer Actions */
  cardActionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  wearActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  wearActionBtnActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  wearActionText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.white,
  },
  footerIconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteActiveBtn: {
    backgroundColor: '#FFF2F2',
  },
  deleteActionBtn: {
    backgroundColor: 'rgba(255, 240, 240, 0.95)',
  },
});
