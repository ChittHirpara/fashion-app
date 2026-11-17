import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Clock,
  Package,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Order } from '../../src/types/order';
import { orderService } from '../../src/services/orderService';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../../src/theme';

export default function OrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await orderService.getOrders();
      if (res.success && res.orders) {
        setOrders(res.orders);
      }
    } catch (err) {
      console.warn('[OrdersScreen] Error fetching orders:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'delivered':
      case 'paid':
        return '#2E7D32';
      case 'cancelled':
      case 'failed':
        return '#D9383A';
      case 'processing':
      case 'shipped':
        return colors.shopPrimaryText;
      default:
        return colors.shopSecondaryText;
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Package size={32} color={colors.accentDark} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>NO ORDERS YET</Text>
      <Text style={styles.emptySubtitle}>
        Your atelier order history is currently empty. Explore our latest tailoring, footwear, and accessories collections.
      </Text>
      <Pressable
        style={styles.exploreBtn}
        onPress={() => router.push('/(tabs)/shop')}
        accessibilityRole="button"
        accessibilityLabel="Explore collections"
      >
        <Text style={styles.exploreBtnText}>DISCOVER NEW ARRIVALS</Text>
        <ArrowRight size={14} color={colors.white} style={{ marginLeft: 6 }} />
      </Pressable>
    </View>
  );

  const renderOrderItem = ({ item, index }: { item: Order; index: number }) => {
    const totalAmount = item.totalAmountInRupees || Math.round(item.totalAmount / 100);
    const dateFormatted = new Date(item.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 40).duration(260)}
        style={styles.orderCard}
      >
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/orders/[id]',
              params: { id: item._id },
            })
          }
          accessibilityRole="button"
          accessibilityLabel={`Order ${item.orderNumber}`}
        >
          {/* Top Row: Order Number & Date */}
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.orderNumber}>{item.orderNumber}</Text>
              <Text style={styles.orderDate}>{dateFormatted}</Text>
            </View>
            <View style={styles.badgesRow}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(item.orderStatus) },
                ]}
              >
                <Text style={styles.statusBadgeText}>
                  {item.orderStatus.toUpperCase()}
                </Text>
              </View>
              <View
                style={[
                  styles.paymentBadge,
                  { borderColor: getStatusColor(item.paymentStatus) },
                ]}
              >
                <Text
                  style={[
                    styles.paymentBadgeText,
                    { color: getStatusColor(item.paymentStatus) },
                  ]}
                >
                  {item.paymentStatus.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          {/* Item Thumbnails Preview */}
          <View style={styles.thumbnailsRow}>
            {item.items.slice(0, 4).map((orderItem, idx) => (
              <Image
                key={idx}
                source={{ uri: orderItem.productImage }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
            ))}
            {item.items.length > 4 && (
              <View style={styles.moreThumbnailsBox}>
                <Text style={styles.moreThumbnailsText}>+{item.items.length - 4}</Text>
              </View>
            )}
          </View>

          {/* Bottom Row: Item count, Total, Arrow */}
          <View style={styles.cardFooter}>
            <Text style={styles.itemCountText}>
              {item.items.length} {item.items.length === 1 ? 'PIECE' : 'PIECES'}
            </Text>
            <View style={styles.footerRight}>
              <Text style={styles.totalPriceText}>
                ₹ {totalAmount.toLocaleString('en-IN')}
              </Text>
              <ChevronRight size={16} color={colors.shopPrimaryText} style={{ marginLeft: 6 }} />
            </View>
          </View>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={20} color={colors.shopPrimaryText} />
        </Pressable>
        <Text style={styles.headerTitle}>MY ORDERS</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={colors.shopPrimaryText} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          renderItem={renderOrderItem}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + spacing.xxxl },
          ]}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.shopPrimaryText}
              colors={[colors.shopPrimaryText]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.shopBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    backgroundColor: colors.shopBackground,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    flexGrow: 1,
  },
  orderCard: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: colors.shopBackground,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  orderNumber: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  orderDate: {
    fontFamily: fonts.sans.regular,
    fontSize: 8.5,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 7.5,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  paymentBadge: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  paymentBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 7.5,
    letterSpacing: letterSpacing.wide,
  },
  thumbnailsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: spacing.sm,
  },
  thumbnail: {
    width: 46,
    height: 60,
    backgroundColor: colors.shopSecondaryBackground,
  },
  moreThumbnailsBox: {
    width: 46,
    height: 60,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopSecondaryBackground,
  },
  moreThumbnailsText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopSecondaryText,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  itemCountText: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalPriceText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
    paddingHorizontal: spacing.xl,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.shopSecondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 20,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  exploreBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
