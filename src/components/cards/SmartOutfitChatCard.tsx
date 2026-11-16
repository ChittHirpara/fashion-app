import React, { useState } from 'react';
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
import { useRouter } from 'expo-router';
import { Bookmark, Check, Sparkles } from 'lucide-react-native';

import { StylistOutfit } from '../../types/stylist';
import { ClothingItem } from '../../types/wardrobe';
import { apiSaveOutfit } from '../../services/outfitService';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../theme';

interface SmartOutfitChatCardProps {
  outfit: StylistOutfit;
}

export function SmartOutfitChatCard({ outfit }: SmartOutfitChatCardProps) {
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (isSaved || isSaving) return;
    try {
      setIsSaving(true);
      const itemsToSave = outfit.items.map((it) => {
        const itemObj = it.clothingItemId as ClothingItem;
        const idStr = typeof itemObj === 'object' && itemObj ? itemObj._id : String(it.clothingItemId);
        return {
          clothingItemId: idStr,
          role: it.role,
        };
      });

      await apiSaveOutfit({
        name: outfit.name,
        description: outfit.description,
        style: outfit.style,
        occasion: outfit.occasion,
        matchScore: outfit.matchScore,
        stylingTips: outfit.stylingTips,
        clothingItems: itemsToSave,
      });

      setIsSaved(true);
    } catch (err) {
      console.warn('[SmartOutfitChatCard] Save error:', err);
      Alert.alert('Error', 'Unable to save look to your collection.');
    } finally {
      setIsSaving(false);
    }
  };

  const navigateToGarment = (clothingItemId: string) => {
    router.push({
      pathname: '/clothing/[id]',
      params: { id: clothingItemId },
    });
  };

  return (
    <View style={styles.cardContainer}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{outfit.name}</Text>
          <View style={styles.badgeRow}>
            {outfit.occasion ? (
              <View style={styles.badgePill}>
                <Text style={styles.badgeText}>{outfit.occasion.toUpperCase()}</Text>
              </View>
            ) : null}
            {outfit.style ? (
              <View style={styles.badgePill}>
                <Text style={styles.badgeText}>{outfit.style.toUpperCase()}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {outfit.matchScore ? (
          <View style={styles.matchScoreBadge}>
            <Sparkles size={11} color={colors.accent} style={{ marginRight: 3 }} />
            <Text style={styles.matchScoreText}>{outfit.matchScore}% Match</Text>
          </View>
        ) : null}
      </View>

      {/* Garments Horizontal Reel */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.garmentsRow}
      >
        {outfit.items.map((garmentItem, idx) => {
          const itemData = garmentItem.clothingItemId as ClothingItem;
          if (!itemData || !itemData.imageUrl) return null;

          return (
            <Pressable
              key={`garment-${idx}`}
              style={styles.garmentThumb}
              onPress={() => navigateToGarment(itemData._id)}
            >
              <Image
                source={{ uri: itemData.imageUrl }}
                style={styles.garmentImage}
                resizeMode="cover"
              />
              <View style={styles.roleOverlay}>
                <Text style={styles.roleText}>{garmentItem.role.toUpperCase()}</Text>
              </View>
              <Text style={styles.garmentName} numberOfLines={1}>
                {itemData.name}
              </Text>
              <Text style={styles.garmentColor} numberOfLines={1}>
                {itemData.primaryColor}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Description */}
      {outfit.description ? (
        <Text style={styles.descriptionText}>{outfit.description}</Text>
      ) : null}

      {/* Styling Tips */}
      {outfit.stylingTips && outfit.stylingTips.length > 0 && (
        <View style={styles.tipsBox}>
          {outfit.stylingTips.map((tip, idx) => (
            <View key={`tip-${idx}`} style={styles.tipRow}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Save Button */}
      <Pressable
        style={[styles.saveBtn, isSaved && styles.saveBtnActive]}
        onPress={handleSave}
        disabled={isSaved || isSaving}
      >
        {isSaving ? (
          <ActivityIndicator size="small" color={colors.white} />
        ) : isSaved ? (
          <>
            <Check size={14} color={colors.white} style={{ marginRight: 4 }} />
            <Text style={styles.saveBtnText}>Saved to Curated Looks</Text>
          </>
        ) : (
          <>
            <Bookmark size={14} color={colors.white} style={{ marginRight: 4 }} />
            <Text style={styles.saveBtnText}>Save Look</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FAF8F5',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    ...shadows.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs + 2,
  },
  title: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 4,
  },
  badgePill: {
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: colors.primaryText,
    letterSpacing: 0.8,
  },
  matchScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 154, 122, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  matchScoreText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.accent,
  },

  /* Garments Row */
  garmentsRow: {
    gap: spacing.xs + 2,
    paddingVertical: spacing.xs,
  },
  garmentThumb: {
    width: 80,
    backgroundColor: colors.white,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    paddingBottom: 4,
  },
  garmentImage: {
    width: '100%',
    height: 80,
    backgroundColor: colors.secondaryBackground,
  },
  roleOverlay: {
    position: 'absolute',
    top: 3,
    left: 3,
    backgroundColor: 'rgba(41, 39, 34, 0.85)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  roleText: {
    fontFamily: fonts.sans.medium,
    fontSize: 7,
    color: colors.white,
    letterSpacing: 0.5,
  },
  garmentName: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.primaryText,
    paddingHorizontal: 4,
    marginTop: 2,
  },
  garmentColor: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.secondaryText,
    paddingHorizontal: 4,
    textTransform: 'capitalize',
  },

  /* Description & Tips */
  descriptionText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
    lineHeight: 18,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  tipsBox: {
    backgroundColor: colors.white,
    padding: spacing.xs + 2,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    marginBottom: spacing.sm,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  tipBullet: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accent,
    marginRight: 4,
    lineHeight: 16,
  },
  tipText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
    lineHeight: 15,
  },

  /* Save Button */
  saveBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
  },
  saveBtnActive: {
    backgroundColor: colors.accent,
  },
  saveBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
});
