import React, { useCallback, useEffect, useState } from 'react';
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
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  PackageCheck,
  Plus,
  RefreshCw,
  Shield,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '../../src/context/AuthContext';
import { adminService } from '../../src/services/adminService';
import { AdminDashboardData } from '../../src/types/admin';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setError(null);
      const dashboardData = await adminService.getDashboard();
      setData(dashboardData);
    } catch (err: any) {
      console.error('[AdminDashboard] Fetch error:', err);
      setError(err?.message || 'Failed to load atelier dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  if (user?.role !== 'admin') {
    return (
      <View style={[styles.centerContainer, { paddingTop: insets.top }]}>
        <Shield size={48} color={colors.error} />
        <Text style={styles.deniedTitle}>RESTRICTED ACCESS</Text>
        <Text style={styles.deniedSub}>
          Administrative credentials are required to view this atelier workspace.
        </Text>
        <Pressable
          style={styles.returnButton}
          onPress={() => router.replace('/(tabs)/account')}
        >
          <Text style={styles.returnButtonText}>RETURN TO ACCOUNT</Text>
        </Pressable>
      </View>
    );
  }

  if (loading && !data) {
    return (
      <View style={[styles.centerContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.shopPrimaryText} />
        <Text style={styles.loadingText}>INITIALIZING ATELIER ADMIN...</Text>
      </View>
    );
  }

  const stats = data?.stats;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header */}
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
          <Text style={styles.headerBrand}>REWEAR ATELIER</Text>
          <Text style={styles.headerSub}>ADMINISTRATION CONSOLE</Text>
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
        <Animated.View entering={FadeIn.duration(300)}>
          {/* CRITICAL INVENTORY ALERT BANNER */}
          {stats && (stats.inventory.lowStockCount > 0 || stats.inventory.outOfStockCount > 0) && (
            <Pressable
              style={styles.alertBanner}
              onPress={() => router.push('/admin/inventory')}
            >
              <AlertTriangle size={18} color="#92400E" style={{ marginRight: 10 }} />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>INVENTORY RESTOCK ALERT</Text>
                <Text style={styles.alertDesc}>
                  {stats.inventory.lowStockCount} variant(s) below 5 units (
                  {stats.inventory.outOfStockCount} out of stock).
                </Text>
              </View>
              <ArrowRight size={16} color="#92400E" />
            </Pressable>
          )}

          {/* PRIMARY KPI METRICS GRID */}
          <View style={styles.kpiGrid}>
            {/* Metric 1: Verified Revenue */}
            <View style={[styles.kpiCard, styles.kpiCardPrimary]}>
              <View style={styles.kpiHeader}>
                <Text style={styles.kpiLabelPrimary}>VERIFIED REVENUE</Text>
                <DollarSign size={16} color={colors.cardBackground} />
              </View>
              <Text style={styles.kpiValuePrimary}>
                ₹{(stats?.revenue.totalRupees || 0).toLocaleString('en-IN')}
              </Text>
              <Text style={styles.kpiSubPrimary}>
                {stats?.revenue.paidOrdersCount || 0} confirmed paid orders
              </Text>
            </View>

            {/* Metric 2: Active Catalog */}
            <View style={styles.kpiCard}>
              <View style={styles.kpiHeader}>
                <Text style={styles.kpiLabel}>ACTIVE CATALOG</Text>
                <Boxes size={16} color={colors.shopSecondaryText} />
              </View>
              <Text style={styles.kpiValue}>
                {stats?.products.active || 0}
                <Text style={styles.kpiValueMuted}> / {stats?.products.total || 0}</Text>
              </Text>
              <Text style={styles.kpiSub}>
                {stats?.products.inactive || 0} archived pieces
              </Text>
            </View>

            {/* Metric 3: Orders Fulfillment */}
            <View style={styles.kpiCard}>
              <View style={styles.kpiHeader}>
                <Text style={styles.kpiLabel}>ORDERS PROGRESSION</Text>
                <Truck size={16} color={colors.shopSecondaryText} />
              </View>
              <Text style={styles.kpiValue}>{stats?.orders.total || 0}</Text>
              <Text style={styles.kpiSub}>
                {stats?.orders.pending || 0} awaiting delivery
              </Text>
            </View>

            {/* Metric 4: Registered Customers */}
            <View style={styles.kpiCard}>
              <View style={styles.kpiHeader}>
                <Text style={styles.kpiLabel}>CLIENT BASE</Text>
                <Users size={16} color={colors.shopSecondaryText} />
              </View>
              <Text style={styles.kpiValue}>{stats?.customers.total || 0}</Text>
              <Text style={styles.kpiSub}>
                +{stats?.customers.newThisMonth || 0} added this month
              </Text>
            </View>
          </View>

          {/* QUICK MANAGEMENT NAVIGATION CARDS */}
          <Text style={styles.sectionTitle}>MANAGEMENT MODULES</Text>
          <View style={styles.modulesGrid}>
            <Pressable
              style={styles.moduleCard}
              onPress={() => router.push('/admin/products')}
            >
              <View style={styles.moduleIconBox}>
                <ShoppingBag size={20} color={colors.shopPrimaryText} />
              </View>
              <View style={styles.moduleTextCol}>
                <Text style={styles.moduleTitle}>Product Catalog</Text>
                <Text style={styles.moduleSubtitle}>Add, edit, deactivate & curate</Text>
              </View>
              <ChevronRight size={18} color={colors.shopSecondaryText} />
            </Pressable>

            <Pressable
              style={styles.moduleCard}
              onPress={() => router.push('/admin/inventory')}
            >
              <View style={styles.moduleIconBox}>
                <Boxes size={20} color={colors.shopPrimaryText} />
              </View>
              <View style={styles.moduleTextCol}>
                <Text style={styles.moduleTitle}>Inventory & Stock</Text>
                <Text style={styles.moduleSubtitle}>SKU tracking, quantities & restocks</Text>
              </View>
              <ChevronRight size={18} color={colors.shopSecondaryText} />
            </Pressable>

            <Pressable
              style={styles.moduleCard}
              onPress={() => router.push('/admin/orders')}
            >
              <View style={styles.moduleIconBox}>
                <PackageCheck size={20} color={colors.shopPrimaryText} />
              </View>
              <View style={styles.moduleTextCol}>
                <Text style={styles.moduleTitle}>Order Fulfillment</Text>
                <Text style={styles.moduleSubtitle}>Track progression & dispatches</Text>
              </View>
              <ChevronRight size={18} color={colors.shopSecondaryText} />
            </Pressable>

            <Pressable
              style={styles.moduleCard}
              onPress={() => router.push('/admin/customers')}
            >
              <View style={styles.moduleIconBox}>
                <Users size={20} color={colors.shopPrimaryText} />
              </View>
              <View style={styles.moduleTextCol}>
                <Text style={styles.moduleTitle}>Client Directory</Text>
                <Text style={styles.moduleSubtitle}>Lifetime orders & verified spend</Text>
              </View>
              <ChevronRight size={18} color={colors.shopSecondaryText} />
            </Pressable>
          </View>

          {/* ACTION BUTTON: CREATE NEW PRODUCT */}
          <Pressable
            style={styles.createProductButton}
            onPress={() => router.push('/admin/add-product')}
          >
            <Plus size={18} color={colors.cardBackground} style={{ marginRight: 8 }} />
            <Text style={styles.createProductText}>ADD NEW PRODUCT</Text>
          </Pressable>

          {/* ORDER STATUS BREAKDOWN */}
          {stats?.orders.byStatus && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>ORDERS BY STATUS</Text>
              <View style={styles.statusCardsRow}>
                {['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(
                  (st) => {
                    const count = stats.orders.byStatus[st] || 0;
                    return (
                      <View key={st} style={styles.statusChip}>
                        <Text style={styles.statusChipLabel}>{st.toUpperCase()}</Text>
                        <Text style={styles.statusChipValue}>{count}</Text>
                      </View>
                    );
                  }
                )}
              </View>
            </View>
          )}

          {/* TOP CURATED BEST SELLERS */}
          {data?.bestSellers && data.bestSellers.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>TOP BEST SELLERS</Text>
              <View style={styles.cardContainer}>
                {data.bestSellers.map((item, idx) => (
                  <View key={item.productId} style={styles.bestSellerRow}>
                    <Text style={styles.rankText}>0{idx + 1}</Text>
                    {item.productImage ? (
                      <Image
                        source={{ uri: item.productImage }}
                        style={styles.bestSellerThumb}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[styles.bestSellerThumb, styles.placeholderThumb]} />
                    )}
                    <View style={styles.bestSellerInfo}>
                      <Text style={styles.bestSellerName} numberOfLines={1}>
                        {item.productName}
                      </Text>
                      <Text style={styles.bestSellerMeta}>
                        {item.totalQuantity} sold • ₹{item.totalRevenueRupees.toLocaleString('en-IN')}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* RECENT ORDERS PREVIEW */}
          {data?.recentOrders && data.recentOrders.length > 0 && (
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>RECENT ORDERS</Text>
                <Pressable onPress={() => router.push('/admin/orders')}>
                  <Text style={styles.viewAllText}>VIEW ALL</Text>
                </Pressable>
              </View>
              <View style={styles.cardContainer}>
                {data.recentOrders.slice(0, 4).map((order) => (
                  <Pressable
                    key={order._id}
                    style={styles.recentOrderRow}
                    onPress={() => router.push('/admin/orders')}
                  >
                    <View style={styles.recentOrderLeft}>
                      <Text style={styles.orderNumberText}>{order.orderNumber}</Text>
                      <Text style={styles.orderDateText}>
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        • {order.shippingAddress?.fullName || 'Client'}
                      </Text>
                    </View>
                    <View style={styles.recentOrderRight}>
                      <Text style={styles.orderAmountText}>
                        ₹{((order.totalAmount || 0) / 100).toLocaleString('en-IN')}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          order.paymentStatus === 'paid'
                            ? styles.badgePaid
                            : styles.badgePending,
                        ]}
                      >
                        <Text style={styles.statusBadgeText}>
                          {order.orderStatus.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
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
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  deniedTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.shopPrimaryText,
    marginTop: spacing.md,
    letterSpacing: letterSpacing.wider,
  },
  deniedSub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  returnButton: {
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 2,
  },
  returnButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.cardBackground,
    letterSpacing: letterSpacing.wider,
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
  headerBrand: {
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 4,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: '#92400E',
    letterSpacing: letterSpacing.wider,
  },
  alertDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: '#78350F',
    marginTop: 2,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  kpiCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.md,
    borderRadius: 2,
  },
  kpiCardPrimary: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  kpiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  kpiLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  kpiLabelPrimary: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: '#D4AF37',
    letterSpacing: letterSpacing.wider,
  },
  kpiValue: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.shopPrimaryText,
  },
  kpiValuePrimary: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.cardBackground,
  },
  kpiValueMuted: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.shopSecondaryText,
  },
  kpiSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    marginTop: 4,
  },
  kpiSubPrimary: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: '#E5E7EB',
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  viewAllText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  modulesGrid: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  moduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.md,
    borderRadius: 2,
  },
  moduleIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  moduleTextCol: {
    flex: 1,
  },
  moduleTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodyLarge,
    color: colors.shopPrimaryText,
  },
  moduleSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  createProductButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: spacing.md,
    borderRadius: 2,
    marginVertical: spacing.md,
  },
  createProductText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.cardBackground,
    letterSpacing: letterSpacing.wider,
  },
  sectionBlock: {
    marginTop: spacing.sm,
  },
  statusCardsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  statusChip: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.sm,
    alignItems: 'center',
  },
  statusChipLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  statusChipValue: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.shopPrimaryText,
    marginTop: 2,
  },
  cardContainer: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    overflow: 'hidden',
  },
  bestSellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  rankText: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.shopSecondaryText,
    width: 28,
  },
  bestSellerThumb: {
    width: 44,
    height: 52,
    borderRadius: 2,
    backgroundColor: colors.shopBorder,
    marginRight: spacing.md,
  },
  placeholderThumb: {
    backgroundColor: colors.shopBorder,
  },
  bestSellerInfo: {
    flex: 1,
  },
  bestSellerName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
  },
  bestSellerMeta: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  recentOrderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  recentOrderLeft: {
    flex: 1,
  },
  orderNumberText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  orderDateText: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  recentOrderRight: {
    alignItems: 'flex-end',
  },
  orderAmountText: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    marginTop: 4,
  },
  badgePaid: {
    backgroundColor: '#ECFDF5',
  },
  badgePending: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
});
