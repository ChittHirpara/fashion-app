import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  CreditCard,
  MapPin,
  Package,
  RotateCcw,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Order, OrderStatus } from '../../src/types/order';
import { orderService } from '../../src/services/orderService';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../../src/theme';

const TIMELINE_STAGES: { key: OrderStatus; label: string }[] = [
  { key: 'placed', label: 'Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export default function OrderDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrderDetails = async () => {
    if (!params.id) return;
    try {
      const res = await orderService.getOrderById(params.id);
      if (res.success && res.order) {
        setOrder(res.order);
      }
    } catch (err: any) {
      Alert.alert('Notice', err.message || 'Could not load order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [params.id]);

  const handleCancelOrder = () => {
    if (!order) return;

    Alert.alert(
      'Cancel Order',
      `Are you sure you wish to cancel order ${order.orderNumber}? Any reserved garment stock will be returned to inventory.`,
      [
        { text: 'Keep Order', style: 'cancel' },
        {
          text: 'Cancel Order',
          style: 'destructive',
          onPress: async () => {
            setCancelling(true);
            try {
              const res = await orderService.cancelOrder(order._id, 'Customer requested cancellation');
              if (res.success && res.order) {
                setOrder(res.order);
                Alert.alert('Order Cancelled', 'Your order has been cancelled and inventory released.');
              }
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Unable to cancel order');
            } finally {
              setCancelling(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="small" color={colors.shopPrimaryText} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color={colors.shopPrimaryText} />
          </Pressable>
          <Text style={styles.headerTitle}>ORDER DETAILS</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.notFoundBox}>
          <Text style={styles.notFoundText}>Order not found or access expired.</Text>
        </View>
      </View>
    );
  }

  const currentStageIndex = TIMELINE_STAGES.findIndex((s) => s.key === order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';
  const canCancel = ['placed', 'confirmed'].includes(order.orderStatus);
  const totalAmount = order.totalAmountInRupees || Math.round(order.totalAmount / 100);
  const subtotal = order.subtotalInRupees || Math.round(order.subtotal / 100);
  const deliveryFee = order.deliveryFeeInRupees || Math.round(order.deliveryFee / 100);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={colors.shopPrimaryText} />
        </Pressable>
        <View style={styles.titleCol}>
          <Text style={styles.headerTitle}>{order.orderNumber}</Text>
          <Text style={styles.headerDate}>
            {new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* TIMELINE TRACKER */}
        <Animated.View entering={FadeInDown.delay(40).duration(260)} style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>ORDER TIMELINE</Text>

          {isCancelled ? (
            <View style={styles.cancelledBanner}>
              <X size={16} color="#D9383A" style={{ marginRight: 6 }} />
              <View>
                <Text style={styles.cancelledBannerTitle}>ORDER CANCELLED</Text>
                <Text style={styles.cancelledBannerSubtitle}>
                  {order.cancellationReason || 'Cancelled at customer request'}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.timelineRow}>
              {TIMELINE_STAGES.map((stage, idx) => {
                const isPassed = idx <= currentStageIndex;
                const isCurrent = idx === currentStageIndex;

                return (
                  <View key={stage.key} style={styles.timelineStepWrap}>
                    <View style={styles.stepIndicatorRow}>
                      <View
                        style={[
                          styles.timelineCircle,
                          isPassed && styles.timelineCirclePassed,
                          isCurrent && styles.timelineCircleCurrent,
                        ]}
                      >
                        {isPassed && <Check size={10} color={colors.white} strokeWidth={2.2} />}
                      </View>
                      {idx < TIMELINE_STAGES.length - 1 && (
                        <View
                          style={[
                            styles.timelineBar,
                            idx < currentStageIndex && styles.timelineBarPassed,
                          ]}
                        />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.timelineLabel,
                        isPassed && styles.timelineLabelPassed,
                        isCurrent && styles.timelineLabelCurrent,
                      ]}
                      numberOfLines={1}
                    >
                      {stage.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </Animated.View>

        {/* ORDER ITEMS LIST */}
        <Animated.View entering={FadeInDown.delay(80).duration(260)} style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>ITEMS IN THIS ORDER ({order.items.length})</Text>

          <View style={styles.itemsList}>
            {order.items.map((item, idx) => (
              <View key={idx} style={styles.itemRow}>
                <Image
                  source={{ uri: item.productImage }}
                  style={styles.itemThumb}
                  resizeMode="cover"
                />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.productName}
                  </Text>
                  <Text style={styles.itemSku}>SKU: {item.sku}</Text>
                  <Text style={styles.itemSpecs}>
                    SIZE: {item.size} • COLOR: {item.color.toUpperCase()} • QTY: {item.quantity}
                  </Text>
                </View>
                <Text style={styles.itemPrice}>
                  ₹ {Math.round(item.totalPrice / 100).toLocaleString('en-IN')}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* DELIVERY DESTINATION */}
        <Animated.View entering={FadeInDown.delay(120).duration(260)} style={styles.sectionCard}>
          <View style={styles.cardTitleRow}>
            <MapPin size={14} color={colors.shopPrimaryText} style={{ marginRight: 6 }} />
            <Text style={styles.sectionHeading}>DELIVERY ADDRESS</Text>
          </View>
          <Text style={styles.addrName}>{order.shippingAddress.fullName}</Text>
          <Text style={styles.addrText}>{order.shippingAddress.addressLine}</Text>
          <Text style={styles.addrText}>
            {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.postalCode}
          </Text>
          <Text style={styles.addrPhone}>Contact: +91 {order.shippingAddress.phoneNumber}</Text>
        </Animated.View>

        {/* PAYMENT & SUMMARY */}
        <Animated.View entering={FadeInDown.delay(160).duration(260)} style={styles.sectionCard}>
          <View style={styles.cardTitleRow}>
            <CreditCard size={14} color={colors.shopPrimaryText} style={{ marginRight: 6 }} />
            <Text style={styles.sectionHeading}>PAYMENT DETAILS</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Method</Text>
            <Text style={styles.detailValue}>
              {order.paymentMethod === 'demo' ? 'Atelier Demo Simulated Payment' : 'Razorpay Secure (Test Mode)'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Status</Text>
            <Text
              style={[
                styles.detailValue,
                { color: order.paymentStatus === 'paid' ? '#2E7D32' : colors.shopPrimaryText },
              ]}
            >
              {order.paymentStatus.toUpperCase()}
            </Text>
          </View>

          {order.razorpayPaymentId && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment ID</Text>
              <Text style={styles.detailValue}>{order.razorpayPaymentId}</Text>
            </View>
          )}

          <View style={styles.divider} />

          {/* Pricing Breakdown */}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Subtotal</Text>
            <Text style={styles.detailValue}>₹ {subtotal.toLocaleString('en-IN')}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Delivery</Text>
            <Text style={[styles.detailValue, deliveryFee === 0 && { color: '#2E7D32' }]}>
              {deliveryFee === 0 ? 'COMPLIMENTARY' : `₹ ${deliveryFee.toLocaleString('en-IN')}`}
            </Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL AMOUNT</Text>
            <Text style={styles.totalValue}>₹ {totalAmount.toLocaleString('en-IN')}</Text>
          </View>
        </Animated.View>

        {/* CANCEL ORDER ACTION */}
        {canCancel && (
          <Pressable
            style={[styles.cancelBtn, cancelling && styles.cancelBtnDisabled]}
            onPress={handleCancelOrder}
            disabled={cancelling}
            accessibilityRole="button"
            accessibilityLabel="Cancel order"
          >
            <Text style={styles.cancelBtnText}>
              {cancelling ? 'CANCELLING ORDER...' : 'CANCEL ORDER'}
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.shopBackground,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopBackground,
  },
  notFoundBox: {
    alignItems: 'center',
    paddingVertical: 100,
  },
  notFoundText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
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
  titleCol: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 14,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  headerDate: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  sectionCard: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: colors.shopBackground,
  },
  sectionHeading: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: spacing.sm,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: spacing.md,
    marginTop: 4,
  },
  cancelledBannerTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: '#D9383A',
    letterSpacing: letterSpacing.wide,
  },
  cancelledBannerSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: '#D9383A',
    marginTop: 2,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  timelineStepWrap: {
    alignItems: 'center',
    flex: 1,
  },
  stepIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'center',
    position: 'relative',
  },
  timelineCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.shopBorder,
    backgroundColor: colors.shopBackground,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  timelineCirclePassed: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  timelineCircleCurrent: {
    borderColor: colors.accentDark,
    backgroundColor: colors.accentDark,
  },
  timelineBar: {
    position: 'absolute',
    left: '50%',
    right: '-50%',
    height: 2,
    backgroundColor: colors.shopBorder,
    zIndex: 1,
  },
  timelineBarPassed: {
    backgroundColor: colors.shopPrimaryText,
  },
  timelineLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: 7.5,
    color: colors.shopSecondaryText,
    marginTop: 4,
    textAlign: 'center',
  },
  timelineLabelPassed: {
    color: colors.shopPrimaryText,
  },
  timelineLabelCurrent: {
    fontFamily: fonts.sans.bold,
    color: colors.shopPrimaryText,
  },
  itemsList: {
    gap: spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  itemThumb: {
    width: 44,
    height: 58,
    backgroundColor: colors.shopSecondaryBackground,
    marginRight: spacing.sm,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  itemSku: {
    fontFamily: fonts.sans.regular,
    fontSize: 7.5,
    color: colors.shopSecondaryText,
    marginTop: 1,
  },
  itemSpecs: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  itemPrice: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  addrName: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    marginBottom: 2,
  },
  addrText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    lineHeight: 18,
  },
  addrPhone: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  detailLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
  },
  detailValue: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopPrimaryText,
  },
  divider: {
    height: 1,
    backgroundColor: colors.shopBorder,
    marginVertical: spacing.sm,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  totalLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  totalValue: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.shopPrimaryText,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: '#D9383A',
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: spacing.sm,
    backgroundColor: colors.shopBackground,
  },
  cancelBtnDisabled: {
    opacity: 0.5,
  },
  cancelBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: '#D9383A',
    letterSpacing: letterSpacing.wider,
  },
});
