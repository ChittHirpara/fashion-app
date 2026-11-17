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
  ArrowRight,
  CheckCircle,
  ChevronLeft,
  Clock,
  MapPin,
  Package,
  PackageCheck,
  RefreshCw,
  Search,
  Truck,
  X,
  XCircle,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '../../src/context/AuthContext';
import { adminService } from '../../src/services/adminService';
import { Order, OrderStatus } from '../../src/types/order';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

const STATUS_FILTERS = [
  'all',
  'placed',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const NEXT_STATUS: Record<string, OrderStatus | null> = {
  placed: 'confirmed',
  confirmed: 'processing',
  processing: 'shipped',
  shipped: 'delivered',
  delivered: null,
  cancelled: null,
};

const NEXT_ACTION_LABELS: Record<string, string> = {
  placed: 'CONFIRM ORDER',
  confirmed: 'START PROCESSING',
  processing: 'MARK SHIPPED',
  shipped: 'MARK DELIVERED',
};

export default function AdminOrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalCount, setTotalCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const params: any = { limit: 50 };
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (selectedStatus !== 'all') {
        params.status = selectedStatus;
      }

      const res = await adminService.getOrders(params);
      setOrders(res.orders || []);
      setTotalCount(res.total || 0);
    } catch (err: any) {
      console.error('[AdminOrders] Fetch error:', err);
      Alert.alert('Orders Error', err?.message || 'Could not fetch orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, selectedStatus]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const handleAdvanceStatus = async (order: Order) => {
    const next = NEXT_STATUS[order.orderStatus];
    if (!next) return;

    const label = NEXT_ACTION_LABELS[order.orderStatus];

    Alert.alert(
      'Update Fulfillment',
      `Advance order ${order.orderNumber} to "${next.toUpperCase()}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: label,
          onPress: async () => {
            setUpdatingOrderId(order._id);
            try {
              const updated = await adminService.updateOrderStatus(order._id, next);
              setOrders((prev) =>
                prev.map((o) => (o._id === order._id ? updated : o))
              );
              Alert.alert('Status Updated', `Order marked as ${next}.`);
            } catch (err: any) {
              Alert.alert('Update Failed', err?.message || 'Failed to update order status');
            } finally {
              setUpdatingOrderId(null);
            }
          },
        },
      ]
    );
  };

  const handleCancelOrder = (order: Order) => {
    Alert.prompt
      ? Alert.prompt(
          'Cancel Order',
          `Provide reason for cancelling order ${order.orderNumber}:`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Confirm Cancel',
              style: 'destructive',
              onPress: async (reason?: string) => {
                cancelOrderWithReason(order, reason || 'Cancelled by Atelier Administrator');
              },
            },
          ]
        )
      : Alert.alert(
          'Cancel Order',
          `Are you sure you want to cancel order ${order.orderNumber}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Cancel Order',
              style: 'destructive',
              onPress: () =>
                cancelOrderWithReason(order, 'Cancelled by Atelier Administrator'),
            },
          ]
        );
  };

  const cancelOrderWithReason = async (order: Order, reason: string) => {
    setUpdatingOrderId(order._id);
    try {
      const updated = await adminService.updateOrderStatus(order._id, 'cancelled', reason);
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? updated : o))
      );
      Alert.alert('Order Cancelled', `Order ${order.orderNumber} has been cancelled.`);
    } catch (err: any) {
      Alert.alert('Cancellation Failed', err?.message || 'Failed to cancel order');
    } finally {
      setUpdatingOrderId(null);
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
          <Text style={styles.headerTitle}>ORDER FULFILLMENT</Text>
          <Text style={styles.headerSub}>
            {totalCount} {totalCount === 1 ? 'ORDER' : 'ORDERS'}
          </Text>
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

      {/* Search Input Bar */}
      <View style={styles.searchBarWrap}>
        <Search size={16} color={colors.shopSecondaryText} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by Order # or client name..."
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

      {/* Status Filter Tabs */}
      <View style={styles.tabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}
        >
          {STATUS_FILTERS.map((st) => {
            const isSelected = selectedStatus === st;
            return (
              <Pressable
                key={st}
                style={[styles.tabChip, isSelected && styles.tabChipActive]}
                onPress={() => setSelectedStatus(st)}
              >
                <Text
                  style={[
                    styles.tabChipText,
                    isSelected && styles.tabChipTextActive,
                  ]}
                >
                  {st.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Orders List Content */}
      {loading && !refreshing ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="small" color={colors.shopPrimaryText} />
          <Text style={styles.loadingText}>FETCHING ORDERS...</Text>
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
            {orders.length === 0 ? (
              <View style={styles.emptyContainer}>
                <PackageCheck size={36} color={colors.shopSecondaryText} />
                <Text style={styles.emptyTitle}>NO ORDERS FOUND</Text>
                <Text style={styles.emptySub}>
                  No customer orders match the current filter.
                </Text>
              </View>
            ) : (
              <View style={styles.ordersList}>
                {orders.map((order) => {
                  const isUpdating = updatingOrderId === order._id;
                  const nextStatus = NEXT_STATUS[order.orderStatus];
                  const actionLabel = NEXT_ACTION_LABELS[order.orderStatus];
                  const isTerminal =
                    order.orderStatus === 'delivered' || order.orderStatus === 'cancelled';

                  const isPaid = order.paymentStatus === 'paid';
                  const dateStr = new Date(order.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <View key={order._id} style={styles.orderCard}>
                      {/* Top Bar: Order Number & Date */}
                      <View style={styles.orderCardHeader}>
                        <View>
                          <Text style={styles.orderNumberText}>{order.orderNumber}</Text>
                          <Text style={styles.orderDateText}>{dateStr}</Text>
                        </View>
                        <View style={styles.badgesCol}>
                          <View
                            style={[
                              styles.paymentBadge,
                              isPaid ? styles.badgePaid : styles.badgeUnpaid,
                            ]}
                          >
                            <Text
                              style={[
                                styles.paymentBadgeText,
                                isPaid ? styles.badgePaidText : styles.badgeUnpaidText,
                              ]}
                            >
                              {order.paymentStatus.toUpperCase()}
                            </Text>
                          </View>

                          <View style={styles.statusBadge}>
                            <Text style={styles.statusBadgeText}>
                              {order.orderStatus.toUpperCase()}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* Client & Shipping Destination */}
                      <View style={styles.addressBox}>
                        <MapPin size={13} color={colors.shopSecondaryText} style={{ marginRight: 6 }} />
                        <View style={styles.addressInfo}>
                          <Text style={styles.clientName}>
                            {order.shippingAddress?.fullName || 'Client'} •{' '}
                            {order.shippingAddress?.phoneNumber || ''}
                          </Text>
                          <Text style={styles.clientAddress} numberOfLines={1}>
                            {order.shippingAddress?.addressLine},{' '}
                            {order.shippingAddress?.city}, {order.shippingAddress?.state} -{' '}
                            {order.shippingAddress?.postalCode}
                          </Text>
                        </View>
                      </View>

                      {/* Items Row Preview */}
                      <View style={styles.itemsPreviewRow}>
                        {order.items.slice(0, 3).map((it, idx) => (
                          <View key={idx} style={styles.itemThumbWrap}>
                            {it.productImage ? (
                              <Image
                                source={{ uri: it.productImage }}
                                style={styles.itemThumb}
                                resizeMode="cover"
                              />
                            ) : (
                              <View style={[styles.itemThumb, styles.thumbPlaceholder]} />
                            )}
                            <View style={styles.qtyBubble}>
                              <Text style={styles.qtyText}>{it.quantity}</Text>
                            </View>
                          </View>
                        ))}
                        {order.items.length > 3 && (
                          <View style={styles.moreItemsBox}>
                            <Text style={styles.moreItemsText}>
                              +{order.items.length - 3}
                            </Text>
                          </View>
                        )}
                        <View style={styles.orderItemsMeta}>
                          <Text style={styles.orderItemsCount}>
                            {order.items.length}{' '}
                            {order.items.length === 1 ? 'piece' : 'pieces'}
                          </Text>
                          <Text style={styles.orderTotalAmount}>
                            ₹{((order.totalAmount || 0) / 100).toLocaleString('en-IN')}
                          </Text>
                        </View>
                      </View>

                      {/* Progression & Actions */}
                      <View style={styles.orderCardFooter}>
                        {!isTerminal ? (
                          <>
                            {nextStatus && (
                              <Pressable
                                style={[styles.advanceBtn, isUpdating && styles.btnDisabled]}
                                onPress={() => handleAdvanceStatus(order)}
                                disabled={isUpdating}
                              >
                                {isUpdating ? (
                                  <ActivityIndicator size="small" color={colors.cardBackground} />
                                ) : (
                                  <>
                                    <Text style={styles.advanceBtnText}>{actionLabel}</Text>
                                    <ArrowRight size={13} color={colors.cardBackground} style={{ marginLeft: 6 }} />
                                  </>
                                )}
                              </Pressable>
                            )}

                            <Pressable
                              style={styles.cancelBtn}
                              onPress={() => handleCancelOrder(order)}
                              disabled={isUpdating}
                            >
                              <Text style={styles.cancelBtnText}>CANCEL</Text>
                            </Pressable>
                          </>
                        ) : (
                          <View style={styles.terminalStateRow}>
                            {order.orderStatus === 'delivered' ? (
                              <>
                                <CheckCircle size={15} color="#065F46" style={{ marginRight: 6 }} />
                                <Text style={styles.terminalDeliveredText}>
                                  FULFILLMENT COMPLETE (DELIVERED)
                                </Text>
                              </>
                            ) : (
                              <>
                                <XCircle size={15} color={colors.error} style={{ marginRight: 6 }} />
                                <Text style={styles.terminalCancelledText}>
                                  ORDER CANCELLED {order.cancellationReason ? `(${order.cancellationReason})` : ''}
                                </Text>
                              </>
                            )}
                          </View>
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
  ordersList: {
    gap: spacing.md,
  },
  orderCard: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    padding: spacing.md,
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    paddingBottom: spacing.sm,
    marginBottom: spacing.sm,
  },
  orderNumberText: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  orderDateText: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  badgesCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  paymentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  badgePaid: {
    backgroundColor: '#ECFDF5',
  },
  badgeUnpaid: {
    backgroundColor: '#FEF3C7',
  },
  paymentBadgeText: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    letterSpacing: letterSpacing.wider,
  },
  badgePaidText: {
    color: '#065F46',
  },
  badgeUnpaidText: {
    color: '#92400E',
  },
  statusBadge: {
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  statusBadgeText: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: colors.cardBackground,
    letterSpacing: letterSpacing.wider,
  },
  addressBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.background,
    padding: spacing.sm,
    borderRadius: 2,
    marginBottom: spacing.sm,
  },
  addressInfo: {
    flex: 1,
  },
  clientName: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopPrimaryText,
  },
  clientAddress: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    marginTop: 1,
  },
  itemsPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  itemThumbWrap: {
    position: 'relative',
    marginRight: spacing.sm,
  },
  itemThumb: {
    width: 44,
    height: 54,
    borderRadius: 2,
    backgroundColor: colors.shopBorder,
  },
  thumbPlaceholder: {
    backgroundColor: colors.shopBorder,
  },
  qtyBubble: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.shopPrimaryText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.cardBackground,
  },
  moreItemsBox: {
    width: 44,
    height: 54,
    borderRadius: 2,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  moreItemsText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopSecondaryText,
  },
  orderItemsMeta: {
    flex: 1,
    alignItems: 'flex-end',
  },
  orderItemsCount: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
  },
  orderTotalAmount: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.shopPrimaryText,
    marginTop: 2,
  },
  orderCardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  advanceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: 2,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  advanceBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.cardBackground,
    letterSpacing: letterSpacing.wider,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: 2,
  },
  cancelBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  terminalStateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  terminalDeliveredText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: '#065F46',
    letterSpacing: letterSpacing.wider,
  },
  terminalCancelledText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.error,
    letterSpacing: letterSpacing.wider,
  },
});
