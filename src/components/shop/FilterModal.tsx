import React, { useState, useEffect } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, RotateCcw, X } from 'lucide-react-native';
import {
  ProductFilterParams,
  ProductSortOption,
  CategoryItem,
} from '../../types/shop';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../../theme';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: ProductFilterParams) => void;
  initialFilters: ProductFilterParams;
  categories: CategoryItem[];
}

const GENDER_OPTIONS: { label: string; value: 'all' | 'women' | 'men' | 'unisex' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Women', value: 'women' },
  { label: 'Men', value: 'men' },
  { label: 'Unisex', value: 'unisex' },
];

const PRICE_PRESETS: { label: string; min?: number; max?: number }[] = [
  { label: 'All Prices' },
  { label: 'Under ₹5,000', max: 5000 },
  { label: '₹5,000 – ₹10,000', min: 5000, max: 10000 },
  { label: 'Above ₹10,000', min: 10000 },
];

const SIZES_LIST = ['XS', 'S', 'M', 'L', 'XL', '39', '40', '41', '42', '43', '44'];

const COLORS_LIST = [
  { name: 'Black', hex: '#1A1A1A' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Beige', hex: '#E8E0D4' },
  { name: 'Grey', hex: '#5A5A5A' },
  { name: 'Camel', hex: '#C19A6B' },
  { name: 'Navy', hex: '#1C2833' },
  { name: 'Brown', hex: '#7A3E1D' },
];

const SORT_OPTIONS: { label: string; value: ProductSortOption }[] = [
  { label: 'Newest Additions', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Featured Atelier Curations', value: 'featured' },
];

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  onApply,
  initialFilters,
  categories,
}) => {
  const insets = useSafeAreaInsets();

  const [gender, setGender] = useState<'all' | 'women' | 'men' | 'unisex'>(
    initialFilters.gender || 'all'
  );
  const [category, setCategory] = useState<string>(initialFilters.category || 'all');
  const [subcategory, setSubcategory] = useState<string>(initialFilters.subcategory || '');
  const [selectedPricePreset, setSelectedPricePreset] = useState<number>(0);
  const [minPrice, setMinPrice] = useState<number | undefined>(initialFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(initialFilters.maxPrice);
  const [size, setSize] = useState<string>(initialFilters.size || '');
  const [color, setColor] = useState<string>(initialFilters.color || '');
  const [inStock, setInStock] = useState<boolean>(initialFilters.inStock || false);
  const [sort, setSort] = useState<ProductSortOption>(initialFilters.sort || 'newest');

  // Synchronize with external changes when modal opens
  useEffect(() => {
    if (visible) {
      setGender(initialFilters.gender || 'all');
      setCategory(initialFilters.category || 'all');
      setSubcategory(initialFilters.subcategory || '');
      setMinPrice(initialFilters.minPrice);
      setMaxPrice(initialFilters.maxPrice);
      setSize(initialFilters.size || '');
      setColor(initialFilters.color || '');
      setInStock(initialFilters.inStock || false);
      setSort(initialFilters.sort || 'newest');

      // Detect active price preset
      if (!initialFilters.minPrice && !initialFilters.maxPrice) {
        setSelectedPricePreset(0);
      } else if (!initialFilters.minPrice && initialFilters.maxPrice === 5000) {
        setSelectedPricePreset(1);
      } else if (initialFilters.minPrice === 5000 && initialFilters.maxPrice === 10000) {
        setSelectedPricePreset(2);
      } else if (initialFilters.minPrice === 10000 && !initialFilters.maxPrice) {
        setSelectedPricePreset(3);
      }
    }
  }, [visible, initialFilters]);

  // Derive available subcategories for selected category
  const activeCategoryObj = categories.find((c) => c.slug === category);
  const availableSubcategories = activeCategoryObj?.subcategories || [];

  // Count active non-default filters
  const activeFilterCount = [
    gender !== 'all',
    category !== 'all',
    Boolean(subcategory),
    minPrice !== undefined || maxPrice !== undefined,
    Boolean(size),
    Boolean(color),
    inStock,
    sort !== 'newest',
  ].filter(Boolean).length;

  const handlePricePreset = (index: number) => {
    setSelectedPricePreset(index);
    const preset = PRICE_PRESETS[index];
    setMinPrice(preset.min);
    setMaxPrice(preset.max);
  };

  const handleReset = () => {
    setGender('all');
    setCategory('all');
    setSubcategory('');
    setSelectedPricePreset(0);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setSize('');
    setColor('');
    setInStock(false);
    setSort('newest');
  };

  const handleApply = () => {
    const filters: ProductFilterParams = {
      gender: gender !== 'all' ? gender : undefined,
      category: category !== 'all' ? category : undefined,
      subcategory: subcategory ? subcategory : undefined,
      minPrice,
      maxPrice,
      size: size ? size : undefined,
      color: color ? color : undefined,
      inStock: inStock ? true : undefined,
      sort,
    };
    onApply(filters);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View
          style={[
            styles.sheetContainer,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          {/* Sheet Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.headerLeft}>
              <Text style={styles.sheetTitle}>FILTERS & SORTING</Text>
              {activeFilterCount > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{activeFilterCount}</Text>
                </View>
              )}
            </View>

            <Pressable
              onPress={onClose}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close filters"
            >
              <X size={22} color={colors.shopPrimaryText} strokeWidth={1.8} />
            </Pressable>
          </View>

          {/* Filter Body */}
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
          >
            {/* Sorting */}
            <View style={styles.filterSection}>
              <Text style={styles.sectionTitle}>SORT BY</Text>
              <View style={styles.optionsWrap}>
                {SORT_OPTIONS.map((opt) => {
                  const isSelected = sort === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      style={[styles.pillOption, isSelected && styles.pillSelected]}
                      onPress={() => setSort(opt.value)}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          isSelected && styles.pillTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Gender */}
            <View style={styles.filterSection}>
              <Text style={styles.sectionTitle}>GENDER</Text>
              <View style={styles.optionsWrap}>
                {GENDER_OPTIONS.map((g) => {
                  const isSelected = gender === g.value;
                  return (
                    <Pressable
                      key={g.value}
                      style={[styles.pillOption, isSelected && styles.pillSelected]}
                      onPress={() => setGender(g.value)}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          isSelected && styles.pillTextSelected,
                        ]}
                      >
                        {g.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Subcategories (if available for selected category) */}
            {availableSubcategories.length > 0 && (
              <View style={styles.filterSection}>
                <Text style={styles.sectionTitle}>SUBCATEGORY</Text>
                <View style={styles.optionsWrap}>
                  <Pressable
                    style={[
                      styles.pillOption,
                      !subcategory && styles.pillSelected,
                    ]}
                    onPress={() => setSubcategory('')}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        !subcategory && styles.pillTextSelected,
                      ]}
                    >
                      All Types
                    </Text>
                  </Pressable>
                  {availableSubcategories.map((sub) => {
                    const isSelected = subcategory === sub.slug;
                    return (
                      <Pressable
                        key={sub.slug}
                        style={[
                          styles.pillOption,
                          isSelected && styles.pillSelected,
                        ]}
                        onPress={() => setSubcategory(sub.slug)}
                      >
                        <Text
                          style={[
                            styles.pillText,
                            isSelected && styles.pillTextSelected,
                          ]}
                        >
                          {sub.name} {sub.count !== undefined ? `(${sub.count})` : ''}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Price Presets */}
            <View style={styles.filterSection}>
              <Text style={styles.sectionTitle}>PRICE RANGE (INR)</Text>
              <View style={styles.optionsWrap}>
                {PRICE_PRESETS.map((preset, idx) => {
                  const isSelected = selectedPricePreset === idx;
                  return (
                    <Pressable
                      key={preset.label}
                      style={[styles.pillOption, isSelected && styles.pillSelected]}
                      onPress={() => handlePricePreset(idx)}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          isSelected && styles.pillTextSelected,
                        ]}
                      >
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Sizes */}
            <View style={styles.filterSection}>
              <Text style={styles.sectionTitle}>SIZE</Text>
              <View style={styles.optionsWrap}>
                <Pressable
                  style={[styles.pillOption, !size && styles.pillSelected]}
                  onPress={() => setSize('')}
                >
                  <Text style={[styles.pillText, !size && styles.pillTextSelected]}>
                    All Sizes
                  </Text>
                </Pressable>
                {SIZES_LIST.map((s) => {
                  const isSelected = size === s;
                  return (
                    <Pressable
                      key={s}
                      style={[styles.pillOption, isSelected && styles.pillSelected]}
                      onPress={() => setSize(isSelected ? '' : s)}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          isSelected && styles.pillTextSelected,
                        ]}
                      >
                        {s}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Colors */}
            <View style={styles.filterSection}>
              <Text style={styles.sectionTitle}>COLOR</Text>
              <View style={styles.colorSwatchesWrap}>
                {COLORS_LIST.map((c) => {
                  const isSelected = color === c.name;
                  return (
                    <Pressable
                      key={c.name}
                      style={[
                        styles.colorItem,
                        isSelected && styles.colorItemSelected,
                      ]}
                      onPress={() => setColor(isSelected ? '' : c.name)}
                    >
                      <View
                        style={[
                          styles.colorCircle,
                          { backgroundColor: c.hex },
                          c.name === 'White' && styles.colorCircleWhite,
                        ]}
                      >
                        {isSelected && (
                          <Check
                            size={12}
                            color={c.name === 'White' ? colors.shopPrimaryText : colors.white}
                            strokeWidth={2.4}
                          />
                        )}
                      </View>
                      <Text style={styles.colorNameText}>{c.name}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* In-Stock Toggle */}
            <View style={[styles.filterSection, styles.toggleSection]}>
              <View style={styles.toggleTextWrap}>
                <Text style={styles.toggleTitle}>IN-STOCK ONLY</Text>
                <Text style={styles.toggleDesc}>
                  Hide atelier pieces currently awaiting replenishment
                </Text>
              </View>
              <Switch
                value={inStock}
                onValueChange={setInStock}
                trackColor={{ false: '#E0E0E0', true: colors.shopPrimaryText }}
                thumbColor={colors.white}
              />
            </View>
          </ScrollView>

          {/* Action Footer */}
          <View style={styles.footerRow}>
            <Pressable
              style={styles.resetButton}
              onPress={handleReset}
              accessibilityRole="button"
            >
              <RotateCcw size={15} color={colors.shopPrimaryText} />
              <Text style={styles.resetButtonText}>RESET</Text>
            </Pressable>

            <Pressable
              style={styles.applyButton}
              onPress={handleApply}
              accessibilityRole="button"
            >
              <Text style={styles.applyButtonText}>
                APPLY {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheetContainer: {
    backgroundColor: colors.shopBackground,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '85%',
    paddingTop: spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  countBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.shopPrimaryText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
  },
  closeButton: {
    padding: 4,
  },
  scrollView: {
    paddingHorizontal: spacing.lg,
  },
  filterSection: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  sectionTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: spacing.sm,
  },
  optionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pillOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    backgroundColor: colors.white,
  },
  pillSelected: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  pillText: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.shopPrimaryText,
  },
  pillTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },
  colorSwatchesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorItem: {
    alignItems: 'center',
    gap: 4,
  },
  colorItemSelected: {
    opacity: 1,
  },
  colorCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  colorCircleWhite: {
    borderColor: '#CCCCCC',
  },
  colorNameText: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
  },
  toggleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleTextWrap: {
    flex: 1,
    paddingRight: spacing.md,
  },
  toggleTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: 2,
  },
  toggleDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.shopSecondaryText,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: 12,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    backgroundColor: colors.white,
  },
  resetButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  applyButton: {
    flex: 1,
    height: 48,
    backgroundColor: colors.shopPrimaryText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
