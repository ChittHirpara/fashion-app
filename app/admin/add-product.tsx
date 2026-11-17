import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Check,
  ChevronLeft,
  Image as ImageIcon,
  Layers,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '../../src/context/AuthContext';
import { adminService } from '../../src/services/adminService';
import { productService } from '../../src/services/productService';
import { ProductFormData } from '../../src/types/admin';
import { ProductVariant } from '../../src/types/shop';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

const STANDARD_COLORS = [
  { name: 'Noir', hex: '#111111' },
  { name: 'Ivory', hex: '#FAF9F6' },
  { name: 'Charcoal', hex: '#2C2C2C' },
  { name: 'Taupe', hex: '#8C857B' },
  { name: 'Navy', hex: '#1A2434' },
  { name: 'Camel', hex: '#C19A6B' },
  { name: 'Olive', hex: '#556B2F' },
  { name: 'Espresso', hex: '#3D2817' },
];

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const CATEGORIES = ['clothing', 'shoes', 'accessories'];

const SUBCATEGORIES: Record<string, string[]> = {
  clothing: ['t-shirts', 'shirts', 'trousers', 'jeans', 'jackets', 'dresses', 'skirts'],
  shoes: ['sneakers', 'formal-shoes'],
  accessories: ['bags', 'accessories'],
};

const COLLECTIONS = [
  'Everyday Essentials',
  'Urban Minimal',
  'Quiet Luxury',
  'Modern Classics',
  'Seasonal Edit',
];

export default function AdminAddProductScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const isEditing = Boolean(params.id);

  const { user } = useAuth();

  // Form State
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [category, setCategory] = useState('clothing');
  const [subcategory, setSubcategory] = useState('t-shirts');
  const [gender, setGender] = useState<'men' | 'women' | 'unisex'>('unisex');
  const [collection, setCollection] = useState('Quiet Luxury');
  const [imageUrl, setImageUrl] = useState('');
  const [additionalImages, setAdditionalImages] = useState('');
  const [description, setDescription] = useState('');
  const [composition, setComposition] = useState('');
  const [material, setMaterial] = useState('');
  const [care, setCare] = useState('');
  const [fitInformation, setFitInformation] = useState('');

  // Variants Generator State
  const [selectedColors, setSelectedColors] = useState<{ name: string; hex: string }[]>([
    { name: 'Noir', hex: '#111111' },
  ]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['S', 'M', 'L']);
  const [variants, setVariants] = useState<Partial<ProductVariant>[]>([]);

  // Flags
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load existing product if editing
  useEffect(() => {
    if (params.id) {
      setLoading(true);
      productService
        .getProductById(params.id)
        .then((product) => {
          if (product) {
            setName(product.name || '');
            setSubtitle(product.subtitle || '');
            setPrice(product.price ? product.price.toString() : '');
            setCompareAtPrice(product.compareAtPrice ? product.compareAtPrice.toString() : '');
            setCategory(product.category || 'clothing');
            setSubcategory(product.subcategory || '');
            setGender((product.gender as any) || 'unisex');
            setCollection(product.collection || 'Quiet Luxury');
            setImageUrl(product.imageUrl || '');
            setAdditionalImages(
              product.images && product.images.length > 0 ? product.images.join('\n') : ''
            );
            setDescription(product.description || '');
            setComposition(product.composition || product.material || '');
            setCare(product.care || product.careInstructions || '');
            setFitInformation(product.fitInformation || '');
            setIsNewArrival(Boolean(product.isNewArrival));
            setIsBestSeller(Boolean(product.isBestSeller));
            setIsFeatured(Boolean(product.isFeatured));
            setIsActive(product.isActive !== false);

            if (product.colors && product.colors.length > 0) {
              setSelectedColors(product.colors);
            }
            if (product.sizes && product.sizes.length > 0) {
              setSelectedSizes(product.sizes);
            }
            if (product.variants && product.variants.length > 0) {
              setVariants(product.variants);
            }
          }
        })
        .catch((err) => {
          Alert.alert('Load Error', err?.message || 'Failed to fetch piece for editing');
        })
        .finally(() => setLoading(false));
    }
  }, [params.id]);

  const toggleColor = (c: { name: string; hex: string }) => {
    if (selectedColors.some((sc) => sc.name === c.name)) {
      if (selectedColors.length === 1) {
        Alert.alert('Validation', 'At least one color must remain selected.');
        return;
      }
      setSelectedColors(selectedColors.filter((sc) => sc.name !== c.name));
    } else {
      setSelectedColors([...selectedColors, c]);
    }
  };

  const toggleSize = (sz: string) => {
    if (selectedSizes.includes(sz)) {
      if (selectedSizes.length === 1) {
        Alert.alert('Validation', 'At least one size must remain selected.');
        return;
      }
      setSelectedSizes(selectedSizes.filter((s) => s !== sz));
    } else {
      setSelectedSizes([...selectedSizes, sz]);
    }
  };

  const handleGenerateVariants = () => {
    const numPrice = parseFloat(price) || 0;
    const baseSku = (name.trim() || 'PIECE')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 5);

    const generated: Partial<ProductVariant>[] = [];

    for (const c of selectedColors) {
      for (const sz of selectedSizes) {
        const sku = `RW-${baseSku}-${c.name.slice(0, 3).toUpperCase()}-${sz}`;
        // Preserve stock if already exists
        const existing = variants.find((v) => v.color === c.name && v.size === sz);
        generated.push({
          sku,
          color: c.name,
          colorCode: c.hex,
          size: sz,
          price: numPrice,
          priceInPaise: Math.round(numPrice * 100),
          stock: existing ? existing.stock : 10,
          inStock: existing ? (existing.stock || 0) > 0 : true,
          images: imageUrl ? [imageUrl] : [],
        });
      }
    }

    setVariants(generated);
    Alert.alert('Matrix Generated', `Generated ${generated.length} variant SKUs.`);
  };

  const updateVariantStock = (index: number, newStock: number) => {
    const updated = [...variants];
    const val = Math.max(0, newStock);
    updated[index] = {
      ...updated[index],
      stock: val,
      inStock: val > 0,
    };
    setVariants(updated);
  };

  const handleSaveProduct = async () => {
    if (!name.trim()) {
      Alert.alert('Required Field', 'Please provide a product title.');
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      Alert.alert('Required Field', 'Please provide a valid price.');
      return;
    }
    if (!imageUrl.trim()) {
      Alert.alert('Required Field', 'Please provide a primary image URL.');
      return;
    }

    const addImgs = additionalImages
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    // If variants were not generated, generate default from selected sizes & colors
    let finalVariants = variants;
    if (finalVariants.length === 0) {
      const baseSku = name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
      finalVariants = [];
      for (const c of selectedColors) {
        for (const sz of selectedSizes) {
          finalVariants.push({
            sku: `RW-${baseSku}-${c.name.slice(0, 3).toUpperCase()}-${sz}`,
            color: c.name,
            colorCode: c.hex,
            size: sz,
            price: numPrice,
            stock: 10,
            inStock: true,
            images: [imageUrl],
          });
        }
      }
    }

    const payload: ProductFormData = {
      name: name.trim(),
      subtitle: subtitle.trim() || undefined,
      price: numPrice,
      compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : undefined,
      category,
      subcategory: subcategory || undefined,
      gender,
      collection,
      imageUrl: imageUrl.trim(),
      additionalImages: addImgs,
      description: description.trim() || 'A finely tailored atelier creation by ReWear AI.',
      composition: composition.trim() || undefined,
      material: composition.trim() || undefined,
      care: care.trim() || undefined,
      fitInformation: fitInformation.trim() || undefined,
      sizes: selectedSizes,
      colors: selectedColors,
      variants: finalVariants,
      isNewArrival,
      isBestSeller,
      isFeatured,
      isActive,
    };

    setSaving(true);
    try {
      if (isEditing && params.id) {
        await adminService.updateProduct(params.id, payload);
        Alert.alert('Success', 'Product updated successfully in the atelier catalog.', [
          { text: 'Done', onPress: () => router.back() },
        ]);
      } else {
        await adminService.createProduct(payload);
        Alert.alert('Success', 'New product published to the atelier catalog.', [
          { text: 'Done', onPress: () => router.back() },
        ]);
      }
    } catch (err: any) {
      Alert.alert('Save Failed', err?.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="small" color={colors.shopPrimaryText} />
        <Text style={styles.loadingText}>LOADING PIECE DETAILS...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.headerIconBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <ChevronLeft size={22} color={colors.shopPrimaryText} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {isEditing ? 'EDIT PIECE' : 'NEW PIECE DRAFT'}
          </Text>
          <Text style={styles.headerSub}>REWEAR ATELIER CURATION</Text>
        </View>

        <Pressable
          style={styles.saveHeaderBtn}
          onPress={handleSaveProduct}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Save"
        >
          {saving ? (
            <ActivityIndicator size="small" color={colors.cardBackground} />
          ) : (
            <Text style={styles.saveHeaderBtnText}>SAVE</Text>
          )}
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + spacing.xxxl },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeIn.duration(200)}>
            {/* SECTION: BASIC METADATA */}
            <Text style={styles.sectionHeading}>PRIMARY ATTRIBUTES</Text>
            <View style={styles.cardBox}>
              <Text style={styles.fieldLabel}>PIECE NAME *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Oversized Linen Blend Blazer"
                placeholderTextColor={colors.shopSecondaryText}
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.fieldLabel}>SUBTITLE / DESIGN NOTE</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Pure tailoring with structured silhouette"
                placeholderTextColor={colors.shopSecondaryText}
                value={subtitle}
                onChangeText={setSubtitle}
              />

              <View style={styles.rowTwoCols}>
                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>PRICE (₹) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="4990"
                    placeholderTextColor={colors.shopSecondaryText}
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>COMPARE AT PRICE (₹)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="6990"
                    placeholderTextColor={colors.shopSecondaryText}
                    value={compareAtPrice}
                    onChangeText={setCompareAtPrice}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            {/* SECTION: CLASSIFICATION */}
            <Text style={styles.sectionHeading}>CLASSIFICATION & COLLECTION</Text>
            <View style={styles.cardBox}>
              {/* Category */}
              <Text style={styles.fieldLabel}>CATEGORY</Text>
              <View style={styles.chipsRow}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    style={[styles.chip, category === cat && styles.chipActive]}
                    onPress={() => {
                      setCategory(cat);
                      if (SUBCATEGORIES[cat] && SUBCATEGORIES[cat][0]) {
                        setSubcategory(SUBCATEGORIES[cat][0]);
                      }
                    }}
                  >
                    <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                      {cat.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Subcategory */}
              {SUBCATEGORIES[category] && (
                <>
                  <Text style={styles.fieldLabel}>SUBCATEGORY</Text>
                  <View style={styles.chipsRow}>
                    {SUBCATEGORIES[category].map((sub) => (
                      <Pressable
                        key={sub}
                        style={[styles.chip, subcategory === sub && styles.chipActive]}
                        onPress={() => setSubcategory(sub)}
                      >
                        <Text style={[styles.chipText, subcategory === sub && styles.chipTextActive]}>
                          {sub.replace('-', ' ').toUpperCase()}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}

              {/* Gender */}
              <Text style={styles.fieldLabel}>GENDER</Text>
              <View style={styles.chipsRow}>
                {(['unisex', 'men', 'women'] as const).map((g) => (
                  <Pressable
                    key={g}
                    style={[styles.chip, gender === g && styles.chipActive]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={[styles.chipText, gender === g && styles.chipTextActive]}>
                      {g.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Collection */}
              <Text style={styles.fieldLabel}>COLLECTION</Text>
              <View style={styles.chipsRow}>
                {COLLECTIONS.map((c) => (
                  <Pressable
                    key={c}
                    style={[styles.chip, collection === c && styles.chipActive]}
                    onPress={() => setCollection(c)}
                  >
                    <Text style={[styles.chipText, collection === c && styles.chipTextActive]}>
                      {c.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* SECTION: VISUAL ASSETS */}
            <Text style={styles.sectionHeading}>EDITORIAL IMAGERY</Text>
            <View style={styles.cardBox}>
              <Text style={styles.fieldLabel}>PRIMARY IMAGE URL *</Text>
              <TextInput
                style={styles.input}
                placeholder="https://images.unsplash.com/..."
                placeholderTextColor={colors.shopSecondaryText}
                value={imageUrl}
                onChangeText={setImageUrl}
                autoCapitalize="none"
              />

              {/* Live Preview */}
              {imageUrl ? (
                <View style={styles.imagePreviewWrap}>
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.imagePreview}
                    resizeMode="cover"
                  />
                  <Text style={styles.imagePreviewLabel}>PRIMARY SHOWCASE PREVIEW</Text>
                </View>
              ) : null}

              <Text style={styles.fieldLabel}>ADDITIONAL IMAGE URLS (ONE PER LINE)</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="https://images.unsplash.com/photo-2...&#10;https://images.unsplash.com/photo-3..."
                placeholderTextColor={colors.shopSecondaryText}
                value={additionalImages}
                onChangeText={setAdditionalImages}
                multiline
                numberOfLines={3}
                autoCapitalize="none"
              />
            </View>

            {/* SECTION: EDITORIAL STORY & SPECS */}
            <Text style={styles.sectionHeading}>STORY & FABRIC SPECIFICATIONS</Text>
            <View style={styles.cardBox}>
              <Text style={styles.fieldLabel}>EDITORIAL DESCRIPTION</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="Write a bespoke editorial summary describing the piece..."
                placeholderTextColor={colors.shopSecondaryText}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
              />

              <Text style={styles.fieldLabel}>COMPOSITION & MATERIAL</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 100% GOTS Certified Organic Cotton"
                placeholderTextColor={colors.shopSecondaryText}
                value={composition}
                onChangeText={setComposition}
              />

              <Text style={styles.fieldLabel}>CARE INSTRUCTIONS</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Delicate machine wash 30°C, do not tumble dry"
                placeholderTextColor={colors.shopSecondaryText}
                value={care}
                onChangeText={setCare}
              />

              <Text style={styles.fieldLabel}>FIT & SILHOUETTE</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Intentionally oversized. Take true size for intended drape."
                placeholderTextColor={colors.shopSecondaryText}
                value={fitInformation}
                onChangeText={setFitInformation}
              />
            </View>

            {/* SECTION: VARIANTS & SKU MATRIX */}
            <Text style={styles.sectionHeading}>COLOR PALETTES & SIZES</Text>
            <View style={styles.cardBox}>
              <Text style={styles.fieldLabel}>AVAILABLE PALETTES (MULTI-SELECT)</Text>
              <View style={styles.colorPaletteGrid}>
                {STANDARD_COLORS.map((col) => {
                  const isSelected = selectedColors.some((c) => c.name === col.name);
                  return (
                    <Pressable
                      key={col.name}
                      style={[
                        styles.colorSelectChip,
                        isSelected && styles.colorSelectChipActive,
                      ]}
                      onPress={() => toggleColor(col)}
                    >
                      <View style={[styles.swatchDot, { backgroundColor: col.hex }]} />
                      <Text style={styles.swatchName}>{col.name}</Text>
                      {isSelected && <Check size={12} color={colors.shopPrimaryText} />}
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>
                SIZES (MULTI-SELECT)
              </Text>
              <View style={styles.chipsRow}>
                {STANDARD_SIZES.map((sz) => {
                  const isSelected = selectedSizes.includes(sz);
                  return (
                    <Pressable
                      key={sz}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() => toggleSize(sz)}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                        {sz}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                style={styles.generateMatrixBtn}
                onPress={handleGenerateVariants}
              >
                <Layers size={16} color={colors.shopPrimaryText} style={{ marginRight: 6 }} />
                <Text style={styles.generateMatrixText}>
                  GENERATE SKU MATRIX ({selectedColors.length * selectedSizes.length} VARIANTS)
                </Text>
              </Pressable>

              {/* Generated Variants Table */}
              {variants.length > 0 && (
                <View style={styles.variantsTable}>
                  <Text style={styles.variantsTableTitle}>
                    ACTIVE SKUS & QUANTITIES ({variants.length})
                  </Text>
                  {variants.map((v, idx) => (
                    <View key={v.sku || idx} style={styles.variantRow}>
                      <View style={styles.variantInfo}>
                        <Text style={styles.variantSku}>{v.sku}</Text>
                        <Text style={styles.variantMeta}>
                          {v.color} • {v.size}
                        </Text>
                      </View>

                      {/* Stock Stepper */}
                      <View style={styles.stockStepper}>
                        <Pressable
                          style={styles.stepBtn}
                          onPress={() => updateVariantStock(idx, (v.stock || 0) - 1)}
                        >
                          <Text style={styles.stepBtnText}>-</Text>
                        </Pressable>
                        <TextInput
                          style={styles.stockInput}
                          keyboardType="numeric"
                          value={String(v.stock ?? 0)}
                          onChangeText={(txt) =>
                            updateVariantStock(idx, parseInt(txt, 10) || 0)
                          }
                        />
                        <Pressable
                          style={styles.stepBtn}
                          onPress={() => updateVariantStock(idx, (v.stock || 0) + 1)}
                        >
                          <Text style={styles.stepBtnText}>+</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* SECTION: MERCHANDISING FLAGS */}
            <Text style={styles.sectionHeading}>MERCHANDISING FLAGS</Text>
            <View style={styles.cardBox}>
              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchTitle}>New Arrival</Text>
                  <Text style={styles.switchSub}>Display in New Arrivals curated feed</Text>
                </View>
                <Switch
                  value={isNewArrival}
                  onValueChange={setIsNewArrival}
                  trackColor={{ false: colors.shopBorder, true: colors.shopPrimaryText }}
                />
              </View>

              <View style={styles.dividerLine} />

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchTitle}>Best Seller</Text>
                  <Text style={styles.switchSub}>Feature in Best Seller highlights</Text>
                </View>
                <Switch
                  value={isBestSeller}
                  onValueChange={setIsBestSeller}
                  trackColor={{ false: colors.shopBorder, true: colors.shopPrimaryText }}
                />
              </View>

              <View style={styles.dividerLine} />

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchTitle}>Featured Editorial</Text>
                  <Text style={styles.switchSub}>Feature prominently on homepage hero</Text>
                </View>
                <Switch
                  value={isFeatured}
                  onValueChange={setIsFeatured}
                  trackColor={{ false: colors.shopBorder, true: colors.shopPrimaryText }}
                />
              </View>

              <View style={styles.dividerLine} />

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchTitle}>Storefront Active</Text>
                  <Text style={styles.switchSub}>Available for clients to browse and buy</Text>
                </View>
                <Switch
                  value={isActive}
                  onValueChange={setIsActive}
                  trackColor={{ false: colors.shopBorder, true: colors.shopPrimaryText }}
                />
              </View>
            </View>

            {/* PUBLISH CTA */}
            <Pressable
              style={styles.publishBtn}
              onPress={handleSaveProduct}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.cardBackground} />
              ) : (
                <>
                  <Save size={16} color={colors.cardBackground} style={{ marginRight: 8 }} />
                  <Text style={styles.publishBtnText}>
                    {isEditing ? 'UPDATE ATELIER PIECE' : 'PUBLISH PIECE TO ATELIER'}
                  </Text>
                </>
              )}
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex1: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.shopSecondaryText,
    marginTop: spacing.md,
    letterSpacing: letterSpacing.wider,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    backgroundColor: colors.background,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  headerSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: 1,
  },
  saveHeaderBtn: {
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 2,
    minWidth: 54,
    alignItems: 'center',
  },
  saveHeaderBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.cardBackground,
    letterSpacing: letterSpacing.wider,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  sectionHeading: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  cardBox: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  fieldLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: spacing.sm,
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
  },
  multilineInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  rowTwoCols: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  colHalf: {
    flex: 1,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
  },
  chipActive: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  chipText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  chipTextActive: {
    color: colors.cardBackground,
  },
  imagePreviewWrap: {
    alignItems: 'center',
    marginVertical: spacing.md,
    padding: spacing.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
  },
  imagePreview: {
    width: 140,
    height: 180,
    borderRadius: 2,
    backgroundColor: colors.shopBorder,
  },
  imagePreviewLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: spacing.xs,
  },
  colorPaletteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  colorSelectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    backgroundColor: colors.background,
    gap: 6,
  },
  colorSelectChipActive: {
    borderColor: colors.shopPrimaryText,
    backgroundColor: colors.cardBackground,
  },
  swatchDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#CCCCCC',
  },
  swatchName: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopPrimaryText,
  },
  generateMatrixBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.shopPrimaryText,
    paddingVertical: spacing.sm,
    borderRadius: 2,
    marginTop: spacing.md,
  },
  generateMatrixText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  variantsTable: {
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
    paddingTop: spacing.sm,
  },
  variantsTableTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: spacing.xs,
  },
  variantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  variantInfo: {
    flex: 1,
  },
  variantSku: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopPrimaryText,
  },
  variantMeta: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
  },
  stockStepper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  stepBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 14,
    color: colors.shopPrimaryText,
  },
  stockInput: {
    width: 44,
    height: 28,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.shopBorder,
    textAlign: 'center',
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.shopPrimaryText,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  switchTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
  },
  switchSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  dividerLine: {
    height: 1,
    backgroundColor: colors.shopBorder,
    marginVertical: spacing.xs,
  },
  publishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: spacing.md,
    borderRadius: 2,
    marginTop: spacing.md,
  },
  publishBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.cardBackground,
    letterSpacing: letterSpacing.wider,
  },
});
