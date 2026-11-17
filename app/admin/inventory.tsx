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
  AlertTriangle,
  Boxes,
  Check,
  ChevronLeft,
  PackageX,
  RefreshCw,
  Search,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '../../src/context/AuthContext';
import { adminService } from '../../src/services/adminService';
import { InventoryItem } from '../../src/types/admin';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

export default function AdminInventoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [outOfStockCount, setOutOfStockCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'low' | 'out'>('all');

  // Local stock edit cache: Record<variantId, number>
  const [stockEdits, setStockEdits] = useState<Record<string, number>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchInventory = useCallback(async () => {
    try {
      const params: any = {};
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (activeFilter === 'low') {
        params.lowStockOnly = true;
      }

      const res = await adminService.getInventory(params);
      let list = res.inventory || [];

      if (activeFilter === 'out') {
        list = list.filter((item) => item.stock === 0);
      }

      setInventory(list);
      setLowStockCount(res.lowStockCount || 0);
      setOutOfStockCount(res.outOfStockCount || 0);

      // Initialize edit state
      const initialEdits: Record<string, number> = {};
      list.forEach((item) => {
        initialEdits[item.variantId] = item.stock;
      });
      setStockEdits(initialEdits);
    } catch (err: any) {
      console.error('[AdminInventory] Fetch error:', err);
      Alert.alert('Inventory Error', err?.message || 'Could not load inventory');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, activeFilter]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchInventory();
  };

  const handleStockChange = (variantId: string, val: number) => {
    const safeVal = Math.max(0, val);
    setStockEdits((prev) => ({
      ...prev,
      [variantId]: safeVal,
    }));
  };

  const handleSaveStock = async (item: InventoryItem) => {
    const newStock = stockEdits[item.variantId];
    if (newStock === undefined || newStock === item.stock) {
      return;
    }

    if (newStock < 0) {
      Alert.alert('Validation Error', 'Stock quantity cannot be negative.');
      return;
    }

    setUpdatingId(item.variantId);
    try {
      const res = await adminService.updateInventoryStock(item.variantId, newStock);
      // Update local item
      setInventory((prev) =>
        prev.map((i) =>
          i.variantId === item.variantId
            ? { ...i, stock: newStock, inStock: newStock > 0 }
            : i
        )
      );
      Alert.alert(
        'Stock Updated',
        `SKU ${item.sku} updated to ${newStock} units. (Total product stock: ${res.totalProductStock})`
      );
    } catch (err: any) {
      Alert.alert('Update Failed', err?.message || 'Failed to update stock');
    } finally {
      setUpdatingId(null);
    }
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
          <Text style={styles.headerTitle}>INVENTORY & SKUS</Text>
          <Text style={styles.headerSub}>STOCK CONTROL & RESTOCKING</Text>
        </View>

        <Pressable
          style={styles.headerIconBtn}
          onPress={onRefresh}
          accessibilityRole="button"
          accessibilityLabel="Refresh"
        >
          <RefreshCw size={18} color={colors.shopPrimaryText} />
        </Pressable>
      </View>

      {/* Metrics Banner */}
      <View style={styles.metricsBanner}>
        <View style={styles.metricCol}>
          <Text style={styles.metricVal}>{inventory.length}</Text>
          <Text style={styles.metricLbl}>TOTAL SKUS</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricCol}>
          <Text style={[styles.metricVal, lowStockCount > 0 && styles.valWarning]}>
            {lowStockCount}
          </Text>
          <Text style={styles.metricLbl}>LOW STOCK (&lt; 5)</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricCol}>
          <Text style={[styles.metricVal, outOfStockCount > 0 && styles.valDanger]}>
            {outOfStockCount}
          </Text>
          <Text style={styles.metricLbl}>OUT OF STOCK</Text>
        </View>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchBarWrap}>
        <Search size={16} color={colors.shopSecondaryText} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by SKU code or piece title..."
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
      <View style={styles.filterTabsRow}>
        <Pressable
          style={[styles.filterTab, activeFilter === 'all' && styles.filterTabActive]}
          onPress={() => setActiveFilter('all')}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'all' && styles.filterTabTextActive,
            ]}
          >
            ALL SKUS
          </Text>
        </Pressable>

        <Pressable
          style={[styles.filterTab, activeFilter === 'low' && styles.filterTabActive]}
          onPress={() => setActiveFilter('low')}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'low' && styles.filterTabTextActive,
            ]}
          >
            LOW STOCK (&lt; 5)
          </Text>
        </Pressable>

        <Pressable
          style={[styles.filterTab, activeFilter === 'out' && styles.filterTabActive]}
          onPress={() => setActiveFilter('out')}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'out' && styles.filterTabTextActive,
            ]}
          >
            OUT OF STOCK
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      {loading && !refreshing ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="small" color={colors.shopPrimaryText} />
          <Text style={styles.loadingText}>CHECKING INVENTORY LEVELS...</Text>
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
            {inventory.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Boxes size={36} color={colors.shopSecondaryText} />
                <Text style={styles.emptyTitle}>NO INVENTORY ITEMS</Text>
                <Text style={styles.emptySub}>
                  No SKUs match the selected criteria.
                </Text>
              </View>
            ) : (
              <View style={styles.itemsList}>
                {inventory.map((item) => {
                  const currentEditStock = stockEdits[item.variantId] ?? item.stock;
                  const isDirty = currentEditStock !== item.stock;
                  const isUpdating = updatingId === item.variantId;

                  const isOut = item.stock === 0;
                  const isLow = item.stock > 0 && item.stock < 5;

                  return (
                    <View key={item.variantId} style={styles.inventoryCard}>
                      <View style={styles.cardHeader}>
                        {item.productImage ? (
                          <Image
                            source={{ uri: item.productImage }}
                            style={styles.thumb}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={[styles.thumb, styles.thumbPlaceholder]} />
                        )}

                        <View style={styles.infoCol}>
                          <View style={styles.topBadgeRow}>
                            <Text style={styles.categoryLabel}>
                              {(item.category || 'PIECE').toUpperCase()}
                            </Text>
                            {isOut ? (
                              <View style={[styles.badge, styles.badgeOut]}>
                                <Text style={styles.badgeTextOut}>OUT OF STOCK</Text>
                              </View>
                            ) : isLow ? (
                              <View style={[styles.badge, styles.badgeLow]}>
                                <Text style={styles.badgeTextLow}>LOW STOCK</Text>
                              </View>
                            ) : (
                              <View style={[styles.badge, styles.badgeIn]}>
                                <Text style={styles.badgeTextIn}>IN STOCK</Text>
                              </View>
                            )}
                          </View>

                          <Text style={styles.productName} numberOfLines={1}>
                            {item.productName}
                          </Text>

                          <Text style={styles.skuText}>SKU: {item.sku}</Text>

                          <View style={styles.specsRow}>
                            <Text style={styles.specItem}>Color: {item.color}</Text>
                            <Text style={styles.specDot}>•</Text>
                            <Text style={styles.specItem}>Size: {item.size}</Text>
                            <Text style={styles.specDot}>•</Text>
                            <Text style={styles.specItem}>
                              ₹{(item.priceRupees || 0).toLocaleString('en-IN')}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* Stock Stepper & Quick Save */}
                      <View style={styles.cardFooter}>
                        <View style={styles.stepperWrap}>
                          <Text style={styles.stockLabel}>UNITS IN STOCK:</Text>
                          <View style={styles.stepper}>
                            <Pressable
                              style={styles.stepBtn}
                              onPress={() =>
                                handleStockChange(item.variantId, currentEditStock - 1)
                              }
                            >
                              <Text style={styles.stepBtnText}>-</Text>
                            </Pressable>
                            <TextInput
                              style={styles.stockInput}
                              keyboardType="numeric"
                              value={String(currentEditStock)}
                              onChangeText={(txt) =>
                                handleStockChange(item.variantId, parseInt(txt, 10) || 0)
                              }
                            />
                            <Pressable
                              style={styles.stepBtn}
                              onPress={() =>
                                handleStockChange(item.variantId, currentEditStock + 1)
                              }
                            >
                              <Text style={styles.stepBtnText}>+</Text>
                            </Pressable>
                          </View>
                        </View>

                        {isDirty && (
                          <Pressable
                            style={[styles.saveBtn, isUpdating && styles.saveBtnDisabled]}
                            onPress={() => handleSaveStock(item)}
                            disabled={isUpdating}
                          >
                            {isUpdating ? (
                              <ActivityIndicator size="small" color={colors.cardBackground} />
                            ) : (
                              <>
                                <Check size={14} color={colors.cardBackground} style={{ marginRight: 4 }} />
                                <Text style={styles.saveBtnText}>SAVE</Text>
                              </>
                            )}
                          </Pressable>
                        )}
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
  metricsBanner: {
    flexDirection: 'row',
    backgroundColor: colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    paddingVertical: spacing.sm,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricVal: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.shopPrimaryText,
  },
  valWarning: {
    color: '#D97706',
  },
  valDanger: {
    color: colors.error,
  },
  metricLbl: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    backgroundColor: colors.shopBorder,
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
  filterTabsRow: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    backgroundColor: colors.cardBackground,
  },
  filterTabActive: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  filterTabText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  filterTabTextActive: {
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
  itemsList: {
    gap: spacing.md,
  },
  inventoryCard: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
  },
  thumb: {
    width: 60,
    height: 75,
    borderRadius: 2,
    backgroundColor: colors.shopBorder,
    marginRight: spacing.md,
  },
  thumbPlaceholder: {
    backgroundColor: colors.shopBorder,
  },
  infoCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  badgeIn: {
    backgroundColor: '#ECFDF5',
  },
  badgeLow: {
    backgroundColor: '#FEF3C7',
  },
  badgeOut: {
    backgroundColor: '#FEE2E2',
  },
  badgeTextIn: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: '#065F46',
    letterSpacing: letterSpacing.wider,
  },
  badgeTextLow: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: '#92400E',
    letterSpacing: letterSpacing.wider,
  },
  badgeTextOut: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: '#991B1B',
    letterSpacing: letterSpacing.wider,
  },
  productName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
  },
  skuText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  specsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  specItem: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
  },
  specDot: {
    marginHorizontal: 4,
    color: colors.shopSecondaryText,
    fontSize: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stockLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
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
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 2,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.cardBackground,
    letterSpacing: letterSpacing.wider,
  },
});
