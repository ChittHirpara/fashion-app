import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  Edit3,
  Eye,
  EyeOff,
  Filter,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '../../src/context/AuthContext';
import { adminService } from '../../src/services/adminService';
import { Product } from '../../src/types/shop';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

const CATEGORY_TABS = [
  { id: 'all', label: 'ALL' },
  { id: 'clothing', label: 'CLOTHING' },
  { id: 'shoes', label: 'SHOES' },
  { id: 'accessories', label: 'ACCESSORIES' },
  { id: 'active', label: 'ACTIVE' },
  { id: 'inactive', label: 'ARCHIVED' },
];

export default function AdminProductsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState('all');
  const [totalCount, setTotalCount] = useState(0);

  const fetchProducts = useCallback(async () => {
    try {
      const params: any = { limit: 50 };
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (selectedTab === 'clothing' || selectedTab === 'shoes' || selectedTab === 'accessories') {
        params.category = selectedTab;
      } else if (selectedTab === 'active') {
        params.isActive = true;
      } else if (selectedTab === 'inactive') {
        params.isActive = false;
      }

      const res = await adminService.getProducts(params);
      setProducts(res.products || []);
      setTotalCount(res.total || 0);
    } catch (err: any) {
      console.error('[AdminProducts] Fetch error:', err);
      Alert.alert('Catalog Error', err?.message || 'Could not load products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, selectedTab]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const handleToggleActive = async (product: Product) => {
    const prodId = product._id || product.id;
    const newStatus = !(product.isActive !== false);

    try {
      await adminService.updateProduct(prodId, { isActive: newStatus });
      setProducts((prev) =>
        prev.map((p) =>
          (p._id || p.id) === prodId ? { ...p, isActive: newStatus } : p
        )
      );
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to update product status');
    }
  };

  const handleDeleteProduct = (product: Product) => {
    const prodId = product._id || product.id;
    Alert.alert(
      'Archive Product',
      `Are you sure you want to archive "${product.name}"? It will no longer appear in the customer storefront.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminService.deleteProduct(prodId);
              // Refresh or update state
              setProducts((prev) =>
                prev.map((p) =>
                  (p._id || p.id) === prodId ? { ...p, isActive: false } : p
                )
              );
              Alert.alert('Archived', 'Product deactivated successfully');
            } catch (err: any) {
              Alert.alert('Error', err?.message || 'Failed to archive product');
            }
          },
        },
      ]
    );
  };

  if (user?.role !== 'admin') {
    return (
      <View style={[styles.centerContainer, { paddingTop: insets.top }]}>
        <Text style={styles.deniedText}>Access restricted to administrators.</Text>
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
          <Text style={styles.headerTitle}>PRODUCT CATALOG</Text>
          <Text style={styles.headerSub}>
            {totalCount} {totalCount === 1 ? 'PIECE' : 'PIECES'} IN ATELIER
          </Text>
        </View>

        <Pressable
          style={styles.headerIconBtn}
          onPress={() => router.push('/admin/add-product')}
          accessibilityRole="button"
          accessibilityLabel="Add Product"
        >
          <Plus size={22} color={colors.shopPrimaryText} />
        </Pressable>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchBarWrap}>
        <Search size={16} color={colors.shopSecondaryText} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by piece title or description..."
          placeholderTextColor={colors.shopSecondaryText}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          autoCapitalize="none"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} style={styles.clearBtn}>
            <X size={14} color={colors.shopSecondaryText} />
          </Pressable>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}
        >
          {CATEGORY_TABS.map((tab) => {
            const isSelected = selectedTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                style={[styles.tabChip, isSelected && styles.tabChipActive]}
                onPress={() => setSelectedTab(tab.id)}
              >
                <Text
                  style={[
                    styles.tabChipText,
                    isSelected && styles.tabChipTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Products Content */}
      {loading && !refreshing ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="small" color={colors.shopPrimaryText} />
          <Text style={styles.loadingText}>LOADING CATALOG...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + spacing.xxxl },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.shopPrimaryText}
            />
          }
        >
          <Animated.View entering={FadeIn.duration(200)}>
            {products.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Archive size={36} color={colors.shopSecondaryText} />
                <Text style={styles.emptyTitle}>NO PIECES FOUND</Text>
                <Text style={styles.emptySub}>
                  No products matched your search or filter filters.
                </Text>
              </View>
            ) : (
              <View style={styles.productsList}>
                {products.map((item) => {
                  const prodId = item._id || item.id;
                  const isActive = item.isActive !== false;
                  const totalStock = item.stock ?? (item.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0);

                  return (
                    <View key={prodId} style={styles.productCard}>
                      <View style={styles.cardMainRow}>
                        {/* Thumbnail */}
                        {item.imageUrl ? (
                          <Image
                            source={{ uri: item.imageUrl }}
                            style={styles.productThumb}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={[styles.productThumb, styles.thumbPlaceholder]} />
                        )}

                        {/* Details */}
                        <View style={styles.productDetails}>
                          <View style={styles.categoryBadgeRow}>
                            <Text style={styles.categoryText}>
                              {(item.category || 'CLOTHING').toUpperCase()}
                            </Text>
                            <View
                              style={[
                                styles.statusPill,
                                isActive ? styles.pillActive : styles.pillArchived,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusPillText,
                                  isActive ? styles.pillActiveText : styles.pillArchivedText,
                                ]}
                              >
                                {isActive ? 'ACTIVE' : 'ARCHIVED'}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.productName} numberOfLines={2}>
                            {item.name}
                          </Text>

                          <View style={styles.priceRow}>
                            <Text style={styles.priceText}>
                              ₹{(item.price || 0).toLocaleString('en-IN')}
                            </Text>
                            {item.compareAtPrice && item.compareAtPrice > item.price && (
                              <Text style={styles.comparePriceText}>
                                ₹{item.compareAtPrice.toLocaleString('en-IN')}
                              </Text>
                            )}
                          </View>

                          <View style={styles.stockRow}>
                            <Text
                              style={[
                                styles.stockText,
                                totalStock === 0 && styles.stockZeroText,
                                totalStock > 0 && totalStock < 5 && styles.stockLowText,
                              ]}
                            >
                              {totalStock === 0
                                ? 'OUT OF STOCK'
                                : `${totalStock} units • ${item.variants?.length || 0} SKUs`}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* Action Bar */}
                      <View style={styles.cardActionsRow}>
                        {/* Edit */}
                        <Pressable
                          style={styles.actionBtn}
                          onPress={() => router.push({ pathname: '/admin/add-product', params: { id: prodId } })}
                        >
                          <Edit3 size={14} color={colors.shopPrimaryText} />
                          <Text style={styles.actionBtnText}>EDIT</Text>
                        </Pressable>

                        {/* Toggle Active/Inactive */}
                        <Pressable
                          style={styles.actionBtn}
                          onPress={() => handleToggleActive(item)}
                        >
                          {isActive ? (
                            <>
                              <EyeOff size={14} color={colors.shopSecondaryText} />
                              <Text style={styles.actionBtnText}>HIDE</Text>
                            </>
                          ) : (
                            <>
                              <Eye size={14} color={colors.shopPrimaryText} />
                              <Text style={styles.actionBtnText}>SHOW</Text>
                            </>
                          )}
                        </Pressable>

                        {/* Archive / Delete */}
                        <Pressable
                          style={styles.actionBtn}
                          onPress={() => handleDeleteProduct(item)}
                        >
                          <Trash2 size={14} color={colors.error} />
                          <Text style={[styles.actionBtnText, { color: colors.error }]}>
                            ARCHIVE
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </Animated.View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  deniedText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.shopSecondaryText,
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
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
    paddingVertical: 4,
  },
  clearBtn: {
    padding: 6,
  },
  tabsWrap: {
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    backgroundColor: colors.background,
  },
  tabsContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  tabChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 2,
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
  },
  tabChipActive: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  tabChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  tabChipTextActive: {
    color: colors.cardBackground,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.shopPrimaryText,
    marginTop: spacing.md,
    letterSpacing: letterSpacing.wider,
  },
  emptySub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.shopSecondaryText,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  productsList: {
    gap: spacing.md,
  },
  productCard: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    padding: spacing.md,
  },
  cardMainRow: {
    flexDirection: 'row',
  },
  productThumb: {
    width: 80,
    height: 100,
    backgroundColor: colors.shopBorder,
    borderRadius: 2,
    marginRight: spacing.md,
  },
  thumbPlaceholder: {
    backgroundColor: colors.shopBorder,
  },
  productDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  categoryBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  statusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  pillActive: {
    backgroundColor: '#ECFDF5',
  },
  pillArchived: {
    backgroundColor: '#F3F4F6',
  },
  statusPillText: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    letterSpacing: letterSpacing.wider,
  },
  pillActiveText: {
    color: '#065F46',
  },
  pillArchivedText: {
    color: '#6B7280',
  },
  productName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
    marginTop: 2,
  },
  priceText: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.shopPrimaryText,
  },
  comparePriceText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.shopSecondaryText,
    textDecorationLine: 'line-through',
  },
  stockRow: {
    marginTop: 4,
  },
  stockText: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
  },
  stockZeroText: {
    color: colors.error,
    fontWeight: '600',
  },
  stockLowText: {
    color: '#D97706',
    fontWeight: '600',
  },
  cardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.lg,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  actionBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
});
