import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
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
  ArrowRight,
  Check,
  Package,
  ShieldCheck,
  Shirt,
  Sparkles,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Order } from '../src/types/order';
import { orderService } from '../src/services/orderService';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../src/theme';

export default function OrderConfirmationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ orderId: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrder() {
      if (!params.orderId) {
        setLoading(false);
        return;
      }
      try {
        const res = await orderService.getOrderById(params.orderId);
        if (res.success && res.order) {
          setOrder(res.order);
        }
      } catch (err) {
        console.warn('[OrderConfirmation] Error loading order:', err);
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [params.orderId]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.shopPrimaryText} />
        <Text style={styles.loadingText}>CONFIRMING ATELIER ORDER...</Text>
      </View>
    );
  }

  const orderNumber = order?.orderNumber || 'RW-ORDER';
  const totalAmount = order ? (order.totalAmountInRupees || Math.round(order.totalAmount / 100)) : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Checkmark Celebration */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.heroBox}>
          <View style={styles.checkCircle}>
            <Check size={36} color={colors.white} strokeWidth={2.2} />
          </View>
          <Text style={styles.heroTitle}>ORDER CONFIRMED</Text>
          <Text style={styles.orderNumberText}>{orderNumber}</Text>
          <Text style={styles.heroSubtitle}>
            Thank you for styling with ReWear AI. Your pieces are preparing for atelier inspection and carbon-neutral packaging.
          </Text>
        </Animated.View>

        {/* Digital Closet Integration Notice */}
        <Animated.View entering={FadeInDown.delay(100).duration(300)} style={styles.closetNoticeCard}>
          <Shirt size={20} color={colors.accentDark} style={{ marginRight: 10 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.closetNoticeTitle}>AUTOMATIC DIGITAL CLOSET SYNC</Text>
            <Text style={styles.closetNoticeText}>
              These garments will be seamlessly imported into your digital wardrobe in My Closet once dispatched.
            </Text>
          </View>
        </Animated.View>

        {/* Order Details Card */}
        {order && (
          <Animated.View entering={FadeInDown.delay(150).duration(300)} style={styles.detailsCard}>
            <View style={styles.detailsHeader}>
              <Text style={styles.detailsTitle}>PURCHASED PIECES ({order.items.length})</Text>
              <View style={styles.paidBadge}>
                <Text style={styles.paidBadgeText}>PAID • VERIFIED</Text>
              </View>
            </View>

            {/* Items */}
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

            {/* Destination */}
            <View style={styles.addressSection}>
              <Text style={styles.sectionLabel}>SHIPPING DESTINATION</Text>
              <Text style={styles.addressName}>{order.shippingAddress.fullName}</Text>
              <Text style={styles.addressText}>{order.shippingAddress.addressLine}</Text>
              <Text style={styles.addressText}>
                {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.postalCode}
              </Text>
              <Text style={styles.addressPhone}>Contact: +91 {order.shippingAddress.phoneNumber}</Text>
            </View>

            {/* Payment Summary */}
            <View style={styles.paymentSummarySection}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>TOTAL PAID</Text>
                <Text style={styles.summaryValue}>₹ {totalAmount.toLocaleString('en-IN')}</Text>
              </View>
              <Text style={styles.paymentMethodText}>
                Method: {order.paymentMethod === 'demo' ? 'Atelier Demo Simulated Payment' : 'Razorpay Secure (Test Mode)'}
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionsWrap}>
          {order && (
            <Pressable
              style={styles.viewOrderBtn}
              onPress={() =>
                router.replace({
                  pathname: '/orders/[id]',
                  params: { id: order._id },
                })
              }
              accessibilityRole="button"
              accessibilityLabel="View order details"
            >
              <Package size={16} color={colors.white} style={{ marginRight: 8 }} />
              <Text style={styles.viewOrderBtnText}>VIEW ORDER STATUS</Text>
            </Pressable>
          )}

          <Pressable
            style={styles.continueShoppingBtn}
            onPress={() => router.replace('/(tabs)/shop')}
            accessibilityRole="button"
            accessibilityLabel="Continue shopping"
          >
            <Text style={styles.continueShoppingBtnText}>EXPLORE NEW ARRIVALS</Text>
            <ArrowRight size={14} color={colors.shopPrimaryText} style={{ marginLeft: 6 }} />
          </Pressable>
        </View>

        {/* Guarantee Footer */}
        <View style={styles.guaranteeRow}>
          <ShieldCheck size={14} color={colors.shopSecondaryText} style={{ marginRight: 6 }} />
          <Text style={styles.guaranteeText}>
            Carbon-Neutral Dispatch • 30-Day Atelier Complimentary Exchanges
          </Text>
        </View>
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
  loadingText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: spacing.md,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  heroBox: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  checkCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.shopPrimaryText,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  heroTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 22,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: 4,
  },
  orderNumberText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wider,
    marginBottom: spacing.sm,
  },
  heroSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: spacing.md,
  },
  closetNoticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopSecondaryBackground,
    padding: spacing.md,
    marginVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.shopBorder,
  },
  closetNoticeTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: 2,
  },
  closetNoticeText: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    lineHeight: 14,
  },
  detailsCard: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    marginBottom: spacing.sm,
  },
  detailsTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  paidBadge: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  paidBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 7,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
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
  addressSection: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  sectionLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: 4,
  },
  addressName: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  addressText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
  },
  addressPhone: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  paymentSummarySection: {
    paddingTop: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  summaryLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  summaryValue: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.shopPrimaryText,
  },
  paymentMethodText: {
    fontFamily: fonts.sans.regular,
    fontSize: 8.5,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  actionsWrap: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  viewOrderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: 14,
  },
  viewOrderBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  continueShoppingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.shopBorder,
    paddingVertical: 14,
    backgroundColor: colors.shopBackground,
  },
  continueShoppingBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  guaranteeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  guaranteeText: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
});
