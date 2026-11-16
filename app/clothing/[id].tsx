import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Calendar,
  Check,
  Edit3,
  Heart,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import {
  apiDeleteClothingItem,
  apiGetClothingItem,
  apiRecordWear,
  apiToggleFavorite,
  apiUpdateClothingItem,
} from '../../src/services/wardrobeService';
import { ClothingCategory, ClothingItem } from '../../src/types/wardrobe';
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

const CATEGORIES: { key: ClothingCategory; label: string }[] = [
  { key: 'tops', label: 'Tops' },
  { key: 'bottoms', label: 'Bottoms' },
  { key: 'dresses', label: 'Dresses' },
  { key: 'outerwear', label: 'Outerwear' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'accessories', label: 'Accessories' },
];

const AVAILABLE_OCCASIONS = [
  'Casual',
  'Work',
  'Evening',
  'Formal',
  'Weekend',
  'Date Night',
  'Party',
  'Vacation',
  'Lounge',
];

// Helper to resolve color names to CSS hex colors for swatches
function resolveColorHex(colorName?: string): string {
  if (!colorName) return colors.accent;
  const normalized = colorName.toLowerCase().trim();
  const colorMap: Record<string, string> = {
    black: '#1A1A1A',
    white: '#FFFFFF',
    ivory: '#FFFFF0',
    cream: '#FFFDD0',
    beige: '#F5F5DC',
    taupe: '#B49A7A',
    tan: '#D2B48C',
    sand: '#E8E0D4',
    brown: '#6B4423',
    camel: '#C19A6B',
    charcoal: '#36454F',
    grey: '#808080',
    gray: '#808080',
    'light blue': '#ADD8E6',
    blue: '#2B547E',
    navy: '#000080',
    'navy blue': '#1B263B',
    sky: '#87CEEB',
    indigo: '#4B0082',
    olive: '#556B2F',
    green: '#2E8B57',
    sage: '#9CAF88',
    emerald: '#50C878',
    forest: '#228B22',
    khaki: '#C3B091',
    burgundy: '#800020',
    maroon: '#800000',
    red: '#B22222',
    crimson: '#DC143C',
    pink: '#FFB6C1',
    blush: '#DE5D83',
    rose: '#FF007F',
    rust: '#B7410E',
    orange: '#D35400',
    terracotta: '#E2725B',
    yellow: '#E6B800',
    mustard: '#FFDB58',
    gold: '#D4AF37',
    purple: '#663399',
    lavender: '#E6E6FA',
    lilac: '#C8A2C8',
  };
  return colorMap[normalized] || colors.accent;
}

export default function ClothingDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [item, setItem] = useState<ClothingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Action states
  const [isWornToday, setIsWornToday] = useState(false);
  const [recordingWear, setRecordingWear] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit Modal State
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState<ClothingCategory>('tops');
  const [editSubcategory, setEditSubcategory] = useState('');
  const [editPrimaryColor, setEditPrimaryColor] = useState('');
  const [editPattern, setEditPattern] = useState('');
  const [editOccasions, setEditOccasions] = useState<string[]>([]);
  const [editStyleTags, setEditStyleTags] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Fetch clothing item details
  useEffect(() => {
    if (!id) return;

    let mounted = true;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiGetClothingItem(id);
        if (mounted) {
          setItem(data);
          populateEditState(data);
        }
      } catch (err: any) {
        console.error('[ClothingDetail] Fetch error:', err);
        if (mounted) {
          setError(err?.response?.data?.message || 'Could not load clothing item details.');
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

  const populateEditState = (clothing: ClothingItem) => {
    setEditName(clothing.name || '');
    setEditCategory(clothing.category);
    setEditSubcategory(clothing.subcategory || '');
    setEditPrimaryColor(clothing.primaryColor || '');
    setEditPattern(clothing.pattern || '');
    setEditOccasions(clothing.occasions || []);
    setEditStyleTags((clothing.styleTags || []).join(', '));
  };

  // Toggle Favorite
  const handleToggleFavorite = async () => {
    if (!item || togglingFav) return;
    try {
      setTogglingFav(true);
      const res = await apiToggleFavorite(item._id);
      setItem((prev) => (prev ? { ...prev, isFavorite: res.isFavorite } : null));
    } catch (err) {
      console.warn('[ClothingDetail] Favorite error:', err);
    } finally {
      setTogglingFav(false);
    }
  };

  // Record Wear Event (+1)
  const handleRecordWear = async () => {
    if (!item || recordingWear) return;
    try {
      setRecordingWear(true);
      const res = await apiRecordWear(item._id);
      setItem((prev) =>
        prev
          ? {
              ...prev,
              wearCount: res.wearCount,
              lastWornAt: new Date().toISOString(),
            }
          : null
      );
      setIsWornToday(true);
    } catch (err) {
      console.warn('[ClothingDetail] Wear count error:', err);
    } finally {
      setRecordingWear(false);
    }
  };

  // Delete Item Confirmation
  const handleDelete = () => {
    if (!item) return;

    const performDelete = async () => {
      try {
        setDeleting(true);
        await apiDeleteClothingItem(item._id);
        router.back();
      } catch (err) {
        console.error('[ClothingDetail] Delete error:', err);
        Alert.alert('Error', 'Unable to delete clothing piece. Please try again.');
        setDeleting(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to remove this piece from your digital wardrobe?')) {
        performDelete();
      }
    } else {
      Alert.alert(
        'Archive Piece',
        'Are you sure you want to remove this piece from your digital wardrobe? This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: performDelete,
          },
        ]
      );
    }
  };

  // Save Edit Form
  const handleSaveEdit = async () => {
    if (!item) return;
    if (!editName.trim()) {
      Alert.alert('Required Field', 'Please provide a name for this piece.');
      return;
    }

    try {
      setSavingEdit(true);
      const parsedTags = editStyleTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const updated = await apiUpdateClothingItem(item._id, {
        name: editName.trim(),
        category: editCategory,
        subcategory: editSubcategory.trim() || undefined,
        primaryColor: editPrimaryColor.trim() || undefined,
        pattern: editPattern.trim() || undefined,
        occasions: editOccasions,
        styleTags: parsedTags,
      });

      setItem(updated);
      populateEditState(updated);
      setEditModalVisible(false);
    } catch (err) {
      console.error('[ClothingDetail] Update error:', err);
      Alert.alert('Error', 'Failed to update item details. Please try again.');
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleOccasionSelection = (occasion: string) => {
    setEditOccasions((prev) =>
      prev.includes(occasion) ? prev.filter((o) => o !== occasion) : [...prev, occasion]
    );
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return 'Never logged';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Recently';
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Loading wardrobe piece...</Text>
      </View>
    );
  }

  // Error Screen
  if (error || !item) {
    return (
      <View style={[styles.container, styles.centerContent, { paddingTop: insets.top, paddingHorizontal: spacing.xl }]}>
        <Text style={styles.errorTitle}>Piece Not Found</Text>
        <Text style={styles.errorSubtitle}>
          {error || 'This item could not be retrieved from your wardrobe.'}
        </Text>
        <Pressable style={styles.returnButton} onPress={() => router.back()}>
          <Text style={styles.returnButtonText}>Return to Wardrobe</Text>
        </Pressable>
      </View>
    );
  }

  const primaryColorHex = resolveColorHex(item.primaryColor);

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
            style={[styles.iconCircleButton, item.isFavorite && styles.favoriteActiveCircle]}
            onPress={handleToggleFavorite}
            accessibilityRole="button"
            accessibilityLabel="Favorite"
          >
            <Heart
              size={18}
              color={item.isFavorite ? colors.accent : colors.primaryText}
              fill={item.isFavorite ? colors.accent : 'transparent'}
            />
          </Pressable>

          {/* Edit Button */}
          <Pressable
            style={styles.iconCircleButton}
            onPress={() => setEditModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Edit details"
          >
            <Edit3 size={18} color={colors.primaryText} />
          </Pressable>

          {/* Delete Button */}
          <Pressable
            style={[styles.iconCircleButton, styles.deleteCircleButton]}
            onPress={handleDelete}
            disabled={deleting}
            accessibilityRole="button"
            accessibilityLabel="Delete piece"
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
        {/* Large Hero Image */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.heroImageWrapper}>
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>
              {item.category.toUpperCase()}
            </Text>
          </View>
        </Animated.View>

        {/* Piece Title & Subcategory */}
        <Animated.View entering={FadeInDown.delay(100).duration(450)} style={styles.titleSection}>
          <Text style={styles.itemName}>{item.name}</Text>
          {item.subcategory ? (
            <Text style={styles.itemSubcategory}>
              {item.subcategory.toUpperCase()}
              {item.pattern ? ` · ${item.pattern.toUpperCase()}` : ''}
            </Text>
          ) : (
            item.pattern && <Text style={styles.itemSubcategory}>{item.pattern.toUpperCase()}</Text>
          )}
        </Animated.View>

        {/* Wear Metrics & "Mark as Worn Today" Card */}
        <Animated.View entering={FadeInDown.delay(180).duration(450)} style={styles.wearCard}>
          <View style={styles.wearHeader}>
            <View>
              <Text style={styles.wearLabel}>WARDROBE ROTATION</Text>
              <Text style={styles.wearCountValue}>
                Worn {item.wearCount || 0} {item.wearCount === 1 ? 'time' : 'times'}
              </Text>
            </View>
            <View style={styles.wearLastContainer}>
              <Calendar size={14} color={colors.secondaryText} style={{ marginRight: 4 }} />
              <Text style={styles.wearLastText}>
                {item.wearCount ? `Last: ${formatDate(item.lastWornAt)}` : 'Not worn yet'}
              </Text>
            </View>
          </View>

          <Pressable
            style={[styles.markWornButton, (isWornToday || recordingWear) && styles.markWornButtonActive]}
            onPress={handleRecordWear}
            disabled={recordingWear}
          >
            {recordingWear ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : isWornToday ? (
              <>
                <Check size={16} color={colors.white} style={{ marginRight: 6 }} />
                <Text style={styles.markWornButtonText}>Marked as Worn Today</Text>
              </>
            ) : (
              <>
                <Sparkles size={16} color={colors.white} style={{ marginRight: 6 }} />
                <Text style={styles.markWornButtonText}>Log Wear Today</Text>
              </>
            )}
          </Pressable>
        </Animated.View>

        {/* Color Palette Section */}
        <Animated.View entering={FadeInDown.delay(240).duration(450)} style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>COLOR PALETTE</Text>
          <View style={styles.colorPaletteRow}>
            {item.primaryColor ? (
              <View style={styles.colorChip}>
                <View
                  style={[
                    styles.colorSwatchCircle,
                    { backgroundColor: primaryColorHex },
                    primaryColorHex.toLowerCase() === '#ffffff' && styles.whiteSwatchBorder,
                  ]}
                />
                <Text style={styles.colorChipLabel}>
                  {item.primaryColor} (Primary)
                </Text>
              </View>
            ) : (
              <Text style={styles.emptyAttributeText}>No primary color specified</Text>
            )}

            {item.secondaryColors?.map((secColor, idx) => (
              <View key={`sec-${idx}`} style={styles.colorChip}>
                <View
                  style={[
                    styles.colorSwatchCircle,
                    { backgroundColor: resolveColorHex(secColor) },
                    resolveColorHex(secColor).toLowerCase() === '#ffffff' && styles.whiteSwatchBorder,
                  ]}
                />
                <Text style={styles.colorChipLabel}>{secColor}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Occasions Section */}
        {item.occasions && item.occasions.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).duration(450)} style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>SUITABLE OCCASIONS</Text>
            <View style={styles.tagsContainer}>
              {item.occasions.map((occasion, idx) => (
                <View key={`occ-${idx}`} style={styles.occasionPill}>
                  <Text style={styles.occasionPillText}>{occasion}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Style Tags Section */}
        {item.styleTags && item.styleTags.length > 0 && (
          <Animated.View entering={FadeInDown.delay(360).duration(450)} style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>STYLE AESTHETICS</Text>
            <View style={styles.tagsContainer}>
              {item.styleTags.map((tag, idx) => (
                <View key={`tag-${idx}`} style={styles.styleTagPill}>
                  <Tag size={12} color={colors.accent} style={{ marginRight: 4 }} />
                  <Text style={styles.styleTagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* EDIT MODAL */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setEditModalVisible(false)}
            >
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={styles.modalTitle}>Edit Piece</Text>
            <Pressable
              style={[styles.modalSaveButton, savingEdit && { opacity: 0.6 }]}
              onPress={handleSaveEdit}
              disabled={savingEdit}
            >
              {savingEdit ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : (
                <Text style={styles.modalSaveButtonText}>Save</Text>
              )}
            </Pressable>
          </View>

          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>PIECE NAME *</Text>
              <TextInput
                style={styles.textInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="e.g. Classic Trench Coat"
                placeholderTextColor={colors.secondaryText}
              />
            </View>

            {/* Category Selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CATEGORY *</Text>
              <View style={styles.modalCategoryRow}>
                {CATEGORIES.map((cat) => {
                  const isSelected = editCategory === cat.key;
                  return (
                    <Pressable
                      key={cat.key}
                      style={[
                        styles.modalCatChip,
                        isSelected && styles.modalCatChipSelected,
                      ]}
                      onPress={() => setEditCategory(cat.key)}
                    >
                      <Text
                        style={[
                          styles.modalCatChipText,
                          isSelected && styles.modalCatChipTextSelected,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Subcategory */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>SUBCATEGORY</Text>
              <TextInput
                style={styles.textInput}
                value={editSubcategory}
                onChangeText={setEditSubcategory}
                placeholder="e.g. Linen Button Down, Chelsea Boots"
                placeholderTextColor={colors.secondaryText}
              />
            </View>

            {/* Primary Color */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>PRIMARY COLOR</Text>
              <TextInput
                style={styles.textInput}
                value={editPrimaryColor}
                onChangeText={setEditPrimaryColor}
                placeholder="e.g. Navy, Cream, Camel"
                placeholderTextColor={colors.secondaryText}
              />
            </View>

            {/* Pattern */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>PATTERN</Text>
              <TextInput
                style={styles.textInput}
                value={editPattern}
                onChangeText={setEditPattern}
                placeholder="e.g. Solid, Striped, Houndstooth"
                placeholderTextColor={colors.secondaryText}
              />
            </View>

            {/* Occasions */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>OCCASIONS</Text>
              <View style={styles.modalOccasionsWrap}>
                {AVAILABLE_OCCASIONS.map((occ) => {
                  const isSelected = editOccasions.includes(occ);
                  return (
                    <Pressable
                      key={occ}
                      style={[
                        styles.modalOccasionChip,
                        isSelected && styles.modalOccasionChipSelected,
                      ]}
                      onPress={() => toggleOccasionSelection(occ)}
                    >
                      <Text
                        style={[
                          styles.modalOccasionChipText,
                          isSelected && styles.modalOccasionChipTextSelected,
                        ]}
                      >
                        {occ}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Style Tags */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>STYLE TAGS (COMMA SEPARATED)</Text>
              <TextInput
                style={styles.textInput}
                value={editStyleTags}
                onChangeText={setEditStyleTags}
                placeholder="e.g. Minimalist, Classic, Old Money"
                placeholderTextColor={colors.secondaryText}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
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

  /* Floating Top Bar */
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
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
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

  /* Hero Image */
  heroImageWrapper: {
    width: '100%',
    height: SCREEN_WIDTH * 1.05,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    backgroundColor: colors.secondaryBackground,
    marginBottom: spacing.lg,
    ...shadows.md,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    backgroundColor: 'rgba(41, 39, 34, 0.85)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  categoryBadgeText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.white,
    letterSpacing: letterSpacing.editorial,
  },

  /* Title & Subcategory */
  titleSection: {
    marginBottom: spacing.lg,
  },
  itemName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h1,
    lineHeight: 38,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: spacing.xs,
  },
  itemSubcategory: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
  },

  /* Wear Card */
  wearCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  wearHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  wearLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 2,
  },
  wearCountValue: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
  },
  wearLastContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  wearLastText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  markWornButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingVertical: spacing.sm + 4,
    borderRadius: borderRadius.full,
  },
  markWornButtonActive: {
    backgroundColor: colors.accent,
  },
  markWornButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },

  /* Sections */
  sectionContainer: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.sm,
  },
  colorPaletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  colorSwatchCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: spacing.xs,
  },
  whiteSwatchBorder: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  colorChipLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
    textTransform: 'capitalize',
  },
  emptyAttributeText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    fontStyle: 'italic',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  occasionPill: {
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  occasionPillText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  styleTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  styleTagText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.accent,
  },

  /* Modal Styles */
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
  },
  modalSaveButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  modalSaveButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.accent,
    letterSpacing: letterSpacing.wide,
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
  },
  textInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.primaryText,
  },
  modalCategoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  modalCatChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalCatChipSelected: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  modalCatChipText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  modalCatChipTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.medium,
  },
  modalOccasionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  modalOccasionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalOccasionChipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  modalOccasionChipText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  modalOccasionChipTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.medium,
  },
});
