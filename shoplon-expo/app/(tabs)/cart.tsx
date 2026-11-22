// Shoplon Expo - Tab 4: Shopping Bag / Cart Screen
// Recreated from Flutter Cart_1.png through Cart_6.png

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme';
import { AppText } from '../../src/components/AppText';
import { useCart } from '../../src/context/CartContext';
import { CartItemCard } from '../../src/components/cart/CartItemCard';
import { CartCouponCard } from '../../src/components/cart/CartCouponCard';
import { CartPriceSummary } from '../../src/components/cart/CartPriceSummary';
import { EmptyCartView } from '../../src/components/cart/EmptyCartView';
import { ProductCartButton } from '../../src/components/product/ProductCartButton';
import { LocationPinIcon, OrderReceiptIcon } from '../../src/components/icons/CartIcons';

export default function CartScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    appliedCoupon,
    discountRate,
    applyCoupon,
    removeCoupon,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    totalItems,
  } = useCart();

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from your shopping bag?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearCart },
      ]
    );
  };

  const handleCheckout = () => {
    router.push('/checkout');
  };

  const handleViewOrders = () => {
    router.push('/orders');
  };

  if (items.length === 0) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {/* Header with Orders link even when cart is empty */}
        <View style={styles.topHeaderBar}>
          <AppText style={[styles.pageTitle, { color: colors.text }]}>
            Shopping Bag
          </AppText>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleViewOrders}
            style={[styles.ordersShortcutBtn, { backgroundColor: colors.surface }]}
          >
            <OrderReceiptIcon size={18} color={colors.primary} />
            <AppText style={[styles.ordersShortcutText, { color: colors.primary }]}>
              My Orders
            </AppText>
          </TouchableOpacity>
        </View>

        <EmptyCartView />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top Header Row with Clear & My Orders action */}
      <View style={styles.topHeaderBar}>
        <View>
          <AppText style={[styles.pageTitle, { color: colors.text }]}>
            Shopping Bag
          </AppText>
          <AppText style={[styles.itemCountSubtitle, { color: colors.textSecondary }]}>
            {totalItems} item{totalItems > 1 ? 's' : ''} in your cart
          </AppText>
        </View>

        <View style={styles.headerActionsGroup}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleViewOrders}
            style={[styles.ordersShortcutBtn, { backgroundColor: colors.surface }]}
          >
            <OrderReceiptIcon size={16} color={colors.primary} />
            <AppText style={[styles.ordersShortcutText, { color: colors.primary }]}>
              Orders
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleClearCart}
            style={[styles.clearBtn, { backgroundColor: colors.surface }]}
          >
            <AppText style={[styles.clearBtnText, { color: isDark ? '#FF6B6B' : '#EA5B5B' }]}>
              Clear
            </AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Cart Items ScrollView */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
      >
        {/* Delivering Location Banner */}
        <View
          style={[
            styles.deliveryBanner,
            {
              backgroundColor: isDark ? '#1C1C25' : '#F8F8F9',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9',
            },
          ]}
        >
          <LocationPinIcon size={18} color={colors.primary} />
          <View style={{ marginLeft: 8, flex: 1 }}>
            <AppText style={[styles.deliveryTitle, { color: colors.text }]}>
              Delivery to Brooklyn, NY 11201
            </AppText>
            <AppText style={[styles.deliveryEstimate, { color: colors.textSecondary }]}>
              Standard Delivery (2-4 business days)
            </AppText>
          </View>
        </View>

        {/* List of Cart Items */}
        <View style={styles.itemsListContainer}>
          {items.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              onIncrement={() => updateQuantity(item.id, 1)}
              onDecrement={() => updateQuantity(item.id, -1)}
              onRemove={() => removeItem(item.id)}
            />
          ))}
        </View>

        {/* Promo Coupon Card */}
        <CartCouponCard
          appliedCoupon={appliedCoupon}
          discountRate={discountRate}
          onApply={applyCoupon}
          onRemove={removeCoupon}
        />

        {/* Order Price Summary */}
        <CartPriceSummary
          subtotal={subtotal}
          discountAmount={discountAmount}
          shippingFee={shippingFee}
          total={total}
          appliedCoupon={appliedCoupon}
        />
      </ScrollView>

      {/* Bottom Sticky Checkout Bar */}
      <View
        style={[
          styles.bottomCheckoutBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.borderLight,
          },
        ]}
      >
        <ProductCartButton
          price={total}
          title="Checkout"
          subTitle="Total price"
          onPress={handleCheckout}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  itemCountSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  headerActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ordersShortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
  },
  ordersShortcutText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  deliveryTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  deliveryEstimate: {
    fontSize: 11,
    marginTop: 1,
  },
  itemsListContainer: {
    marginBottom: 6,
  },
  bottomCheckoutBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
});
