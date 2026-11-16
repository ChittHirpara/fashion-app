import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  Sparkles,
  Check,
  RefreshCw,
  Plus,
  AlertCircle,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { InputField } from '../src/components/common/InputField';
import { PrimaryButton } from '../src/components/common/PrimaryButton';
import { SecondaryButton } from '../src/components/common/SecondaryButton';
import { CustomIconButton } from '../src/components/common/CustomIconButton';
import {
  apiAnalyzeClothing,
  apiCreateClothingItem,
} from '../src/services/wardrobeService';
import { ClothingCategory } from '../src/types/wardrobe';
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

const CATEGORIES: { key: ClothingCategory; label: string }[] = [
  { key: 'tops', label: 'Tops' },
  { key: 'bottoms', label: 'Bottoms' },
  { key: 'dresses', label: 'Dresses' },
  { key: 'outerwear', label: 'Outerwear' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'accessories', label: 'Accessories' },
];

const PATTERNS = ['solid', 'striped', 'plaid', 'floral', 'textured', 'geometric'];
const OCCASIONS = ['casual', 'office', 'formal', 'party', 'wedding', 'travel'];
const STYLE_TAGS = ['minimalist', 'classic', 'old money', 'streetwear', 'relaxed', 'sporty'];

export default function AddClothingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('tops');
  const [subcategory, setSubcategory] = useState('');
  const [primaryColor, setPrimaryColor] = useState('');
  const [secondaryColorsText, setSecondaryColorsText] = useState('');
  const [pattern, setPattern] = useState('solid');
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>(['casual']);
  const [selectedStyleTags, setSelectedStyleTags] = useState<string[]>(['minimalist']);

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aiSuccessBadge, setAiSuccessBadge] = useState<string | null>(null);

  // Pick image from gallery
  const pickFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Needed',
          'Please allow access to your photos to select clothing images.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        setUploadedImageUrl(null);
        setCloudinaryPublicId(null);
        setErrorMessage(null);
        // Automatically trigger AI analysis on image selection
        analyzeImageWithAI(uri);
      }
    } catch (err: any) {
      console.warn('[ImagePicker] Error:', err);
      setErrorMessage(err.message || 'Failed to select image');
    }
  };

  // Capture photo with camera
  const captureWithCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Needed',
          'Please allow camera access to photograph your clothes.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        setUploadedImageUrl(null);
        setCloudinaryPublicId(null);
        setErrorMessage(null);
        // Trigger AI analysis on photo capture
        analyzeImageWithAI(uri);
      }
    } catch (err: any) {
      console.warn('[Camera] Error:', err);
      setErrorMessage(err.message || 'Failed to capture photo');
    }
  };

  // Run AI analysis
  const analyzeImageWithAI = async (uri: string) => {
    setAnalyzing(true);
    setErrorMessage(null);
    setAiSuccessBadge(null);

    try {
      const response = await apiAnalyzeClothing(uri);

      if (response.success) {
        setUploadedImageUrl(response.imageUrl);
        setCloudinaryPublicId(response.cloudinaryPublicId);

        const { analysis } = response;
        if (analysis.name) setName(analysis.name);
        if (analysis.category) setCategory(analysis.category);
        if (analysis.subcategory) setSubcategory(analysis.subcategory);
        if (analysis.primaryColor) setPrimaryColor(analysis.primaryColor);
        if (analysis.secondaryColors && analysis.secondaryColors.length > 0) {
          setSecondaryColorsText(analysis.secondaryColors.join(', '));
        }
        if (analysis.pattern) setPattern(analysis.pattern);
        if (analysis.occasions && analysis.occasions.length > 0) {
          setSelectedOccasions(analysis.occasions);
        }
        if (analysis.styleTags && analysis.styleTags.length > 0) {
          setSelectedStyleTags(analysis.styleTags);
        }

        setAiSuccessBadge(
          analysis.isAiGenerated
            ? 'Gemini AI identified garment details'
            : 'Prepopulated smart garment attributes'
        );
      }
    } catch (err: any) {
      console.warn('[AI Analyze] Error:', err);
      setErrorMessage(
        'AI recognition was unable to reach server. You can still fill details and save manually.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleOccasion = (occ: string) => {
    if (selectedOccasions.includes(occ)) {
      setSelectedOccasions(selectedOccasions.filter((o) => o !== occ));
    } else {
      setSelectedOccasions([...selectedOccasions, occ]);
    }
  };

  const toggleStyleTag = (tag: string) => {
    if (selectedStyleTags.includes(tag)) {
      setSelectedStyleTags(selectedStyleTags.filter((t) => t !== tag));
    } else {
      setSelectedStyleTags([...selectedStyleTags, tag]);
    }
  };

  // Submit and save item
  const handleSave = async () => {
    if (!imageUri && !uploadedImageUrl) {
      setErrorMessage('Please capture or select an image of your clothing piece');
      return;
    }

    if (!name.trim()) {
      setErrorMessage('Please give your clothing item a name');
      return;
    }

    setSaving(true);
    setErrorMessage(null);

    try {
      const secondaryColors = secondaryColorsText
        ? secondaryColorsText.split(',').map((c) => c.trim()).filter(Boolean)
        : [];

      await apiCreateClothingItem({
        name: name.trim(),
        category,
        subcategory: subcategory.trim(),
        primaryColor: primaryColor.trim(),
        secondaryColors,
        pattern,
        occasions: selectedOccasions,
        styleTags: selectedStyleTags,
        imageUrl: uploadedImageUrl || undefined,
        cloudinaryPublicId: cloudinaryPublicId || undefined,
        imageUri: !uploadedImageUrl ? imageUri! : undefined,
      });

      // Navigate back to wardrobe
      router.back();
    } catch (err: any) {
      console.warn('[AddClothing] Save error:', err);
      setErrorMessage(err.message || 'Failed to save clothing item. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <CustomIconButton
              icon={<ArrowLeft size={18} color={colors.primaryText} strokeWidth={1.8} />}
              onPress={() => router.back()}
              variant="outline"
              size="sm"
              accessibilityLabel="Cancel and go back"
            />
            <Text style={styles.topBarTitle}>NEW WARDROBE PIECE</Text>
            <View style={styles.placeholderWidth} />
          </View>

          {/* Heading */}
          <View style={styles.headingBlock}>
            <Text style={styles.overline}>DIGITAL ATELIER</Text>
            <Text style={styles.mainHeading}>Add Clothing Item</Text>
            <Text style={styles.subHeading}>
              Photograph or upload any garment. Gemini AI will automatically detect category, colors, and styling attributes.
            </Text>
          </View>

          {/* Error Banner */}
          {errorMessage && (
            <Animated.View entering={FadeIn.duration(300)} style={styles.errorBanner}>
              <AlertCircle size={16} color={colors.error} strokeWidth={2} />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </Animated.View>
          )}

          {/* Image Picker / Camera Preview Area */}
          <View style={styles.photoSection}>
            {imageUri ? (
              <View style={styles.previewContainer}>
                <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />

                {analyzing && (
                  <View style={styles.analyzingOverlay}>
                    <ActivityIndicator size="large" color={colors.accent} />
                    <View style={styles.aiTagPill}>
                      <Sparkles size={12} color={colors.accentDark} strokeWidth={2} />
                      <Text style={styles.aiTagText}>ANALYZING WITH GEMINI AI...</Text>
                    </View>
                  </View>
                )}

                {/* Retake / Replace Controls */}
                <View style={styles.imageActionButtons}>
                  <Pressable
                    onPress={captureWithCamera}
                    style={styles.imageActionButton}
                    accessibilityRole="button"
                  >
                    <Camera size={14} color={colors.primaryText} strokeWidth={1.8} />
                    <Text style={styles.imageActionText}>Retake</Text>
                  </Pressable>

                  <Pressable
                    onPress={pickFromGallery}
                    style={styles.imageActionButton}
                    accessibilityRole="button"
                  >
                    <ImageIcon size={14} color={colors.primaryText} strokeWidth={1.8} />
                    <Text style={styles.imageActionText}>Replace</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => analyzeImageWithAI(imageUri)}
                    style={[styles.imageActionButton, styles.reAnalyzeButton]}
                    accessibilityRole="button"
                  >
                    <RefreshCw size={13} color={colors.accentDark} strokeWidth={2} />
                    <Text style={[styles.imageActionText, { color: colors.accentDark }]}>Re-Analyze</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.uploadOptionsBox}>
                <View style={styles.uploadIconCircle}>
                  <Sparkles size={24} color={colors.accent} strokeWidth={1.8} />
                </View>
                <Text style={styles.uploadPromptTitle}>Capture or Upload Garment</Text>
                <Text style={styles.uploadPromptSubtitle}>
                  For best AI results, place piece on a neutral flat surface or hanger.
                </Text>

                <View style={styles.pickerButtonsRow}>
                  <Pressable
                    onPress={captureWithCamera}
                    style={styles.pickerTile}
                    accessibilityRole="button"
                  >
                    <Camera size={20} color={colors.primaryText} strokeWidth={1.8} />
                    <Text style={styles.pickerTileText}>TAKE PHOTO</Text>
                  </Pressable>

                  <Pressable
                    onPress={pickFromGallery}
                    style={styles.pickerTile}
                    accessibilityRole="button"
                  >
                    <ImageIcon size={20} color={colors.primaryText} strokeWidth={1.8} />
                    <Text style={styles.pickerTileText}>CHOOSE PHOTO</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>

          {/* AI Success Badge */}
          {aiSuccessBadge && (
            <Animated.View entering={FadeIn.duration(400)} style={styles.aiBadgeBox}>
              <Check size={14} color={colors.success} strokeWidth={2.2} />
              <Text style={styles.aiBadgeText}>{aiSuccessBadge}</Text>
            </Animated.View>
          )}

          {/* Form Fields Section */}
          <View style={styles.formSection}>
            <InputField
              label="Item Name *"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Cream Linen Tailored Blazer"
            />

            {/* Category Select Pills */}
            <View style={styles.formGroup}>
              <Text style={styles.fieldLabel}>Category *</Text>
              <View style={styles.pillsRow}>
                {CATEGORIES.map((cat) => {
                  const isSelected = category === cat.key;
                  return (
                    <Pressable
                      key={cat.key}
                      onPress={() => setCategory(cat.key)}
                      style={[
                        styles.selectPill,
                        isSelected && styles.selectPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectPillText,
                          isSelected && styles.selectPillTextActive,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <InputField
              label="Subcategory / Style"
              value={subcategory}
              onChangeText={setSubcategory}
              placeholder="e.g. Blazer, Trousers, Oxford Shirt, Trench"
            />

            <View style={styles.dualFieldsRow}>
              <View style={styles.halfField}>
                <InputField
                  label="Primary Color"
                  value={primaryColor}
                  onChangeText={setPrimaryColor}
                  placeholder="e.g. Beige"
                />
              </View>
              <View style={styles.halfField}>
                <InputField
                  label="Secondary Colors"
                  value={secondaryColorsText}
                  onChangeText={setSecondaryColorsText}
                  placeholder="e.g. White, Cream"
                />
              </View>
            </View>

            {/* Pattern Select Pills */}
            <View style={styles.formGroup}>
              <Text style={styles.fieldLabel}>Pattern</Text>
              <View style={styles.pillsRow}>
                {PATTERNS.map((pat) => {
                  const isSelected = pattern === pat;
                  return (
                    <Pressable
                      key={pat}
                      onPress={() => setPattern(pat)}
                      style={[
                        styles.selectPill,
                        isSelected && styles.selectPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectPillText,
                          isSelected && styles.selectPillTextActive,
                        ]}
                      >
                        {pat.charAt(0).toUpperCase() + pat.slice(1)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Occasions Multi-select */}
            <View style={styles.formGroup}>
              <Text style={styles.fieldLabel}>Suitable Occasions</Text>
              <View style={styles.pillsRow}>
                {OCCASIONS.map((occ) => {
                  const isSelected = selectedOccasions.includes(occ);
                  return (
                    <Pressable
                      key={occ}
                      onPress={() => toggleOccasion(occ)}
                      style={[
                        styles.selectPill,
                        isSelected && styles.selectPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectPillText,
                          isSelected && styles.selectPillTextActive,
                        ]}
                      >
                        {occ.charAt(0).toUpperCase() + occ.slice(1)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Style Tags Multi-select */}
            <View style={styles.formGroup}>
              <Text style={styles.fieldLabel}>Aesthetic Style Tags</Text>
              <View style={styles.pillsRow}>
                {STYLE_TAGS.map((tag) => {
                  const isSelected = selectedStyleTags.includes(tag);
                  return (
                    <Pressable
                      key={tag}
                      onPress={() => toggleStyleTag(tag)}
                      style={[
                        styles.selectPill,
                        isSelected && styles.selectPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectPillText,
                          isSelected && styles.selectPillTextActive,
                        ]}
                      >
                        #{tag}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Save CTA Button */}
            <View style={styles.submitContainer}>
              <PrimaryButton
                title="SAVE TO WARDROBE"
                variant="primary"
                size="lg"
                loading={saving || analyzing}
                icon={<Plus size={16} color={colors.white} strokeWidth={2.2} />}
                onPress={handleSave}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xxl * 2,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginBottom: spacing.xs,
  },
  topBarTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.primaryText,
    letterSpacing: letterSpacing.editorial,
  },
  placeholderWidth: {
    width: 34,
  },
  headingBlock: {
    marginBottom: spacing.lg,
  },
  overline: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  mainHeading: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 30,
    lineHeight: 36,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 6,
  },
  subHeading: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.body,
    color: colors.secondaryText,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(158, 67, 56, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(158, 67, 56, 0.25)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: borderRadius.md,
    marginBottom: spacing.base,
  },
  errorBannerText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.error,
    marginLeft: 8,
    flex: 1,
  },
  photoSection: {
    marginBottom: spacing.lg,
  },
  uploadOptionsBox: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
    borderRadius: borderRadius.card,
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(180, 154, 122, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  uploadPromptTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 18,
    color: colors.primaryText,
    marginBottom: 4,
  },
  uploadPromptSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    lineHeight: lineHeights.caption + 2,
    color: colors.secondaryText,
    textAlign: 'center',
    maxWidth: 260,
    marginBottom: 16,
  },
  pickerButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  pickerTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryBackground,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    borderRadius: borderRadius.button,
  },
  pickerTileText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wide,
    marginLeft: 8,
  },
  previewContainer: {
    borderRadius: borderRadius.card,
    overflow: 'hidden',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
    ...(shadows.soft as object),
  },
  previewImage: {
    width: '100%',
    height: SCREEN_WIDTH * 0.9,
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(41, 39, 34, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: borderRadius.pill,
    marginTop: 12,
  },
  aiTagText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginLeft: 6,
  },
  imageActionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  imageActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  reAnalyzeButton: {
    backgroundColor: 'rgba(180, 154, 122, 0.12)',
    borderRadius: borderRadius.pill,
    paddingHorizontal: 10,
  },
  imageActionText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
    marginLeft: 5,
  },
  aiBadgeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 105, 83, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(74, 105, 83, 0.25)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: borderRadius.pill,
    marginBottom: spacing.base,
    alignSelf: 'flex-start',
  },
  aiBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.success,
    letterSpacing: letterSpacing.wide,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  formSection: {
    width: '100%',
  },
  formGroup: {
    marginBottom: spacing.base,
  },
  fieldLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.primaryText,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectPill: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectPillActive: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  selectPillText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  selectPillTextActive: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },
  dualFieldsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  submitContainer: {
    marginTop: spacing.md,
  },
});
