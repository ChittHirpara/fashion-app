import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { useShop } from '../src/context/ShopContext';
import { CartItem } from '../src/types/shop';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../src/theme';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    cartCount,
    cartSubtotal,
    clearCart,
  } = useShop();

  const [checkingOut, setCheckingOut] = useState(false);

  const shippingCost = cartSubtotal >= 3000 || cartSubtotal === 0 ? 0 : 490;
  const orderTotal = cartSubtotal + shippingCost;

  const handleCheckout = () => {
    Alert.alert(
      'Order Confirmation',
      `Thank you for styling with ReWear AI Atelier.\n\nTotal: ₹ ${orderTotal.toLocaleString(
        'en-IN'
      )}\n\nYour items will be dispatched with carbon-neutral shipping and automatically added to your digital closet!`,
      [
        {
          text: 'Complete Order',
          onPress: () => {
            clearCart();
            Alert.alert(
              'Order Placed',
              'Your garments are preparing for atelier shipment. Check My Closet to see them integrated!',
              [
                {
                  text: 'View My Closet',
                  onPress: () => router.replace('/(tabs)/closet'),
                },
              ]
            );
          },
        },
        { text: 'Continue Shopping', style: 'cancel' },
      ]
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <ShoppingBag size={34} color={colors.accentDark} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>YOUR SHOPPING BAG IS EMPTY</Text>
      <Text style={styles.emptySubtitle}>
        Explore the latest Autumn / Winter collection and find timeless tailored
        pieces that harmonize with your digital closet.
      </Text>
      <Pressable
        style={styles.startShoppingBtn}
        onPress={() => router.replace('/(tabs)/shop')}
        accessibilityRole="button"
        accessibilityLabel="Start shopping"
      >
        <Text style={styles.startShoppingBtnText}>DISCOVER NEW ARRIVALS</Text>
        <ArrowRight size={14} color={colors.white} style={{ marginLeft: 6 }} />
      </Pressable>
    </View>
  );

  const renderCartItem = ({ item, index }: { item: CartItem; index: number }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 30).duration(260)}
      style={styles.cartItemRow}
    >
      <Pressable
        style={styles.itemImageWrap}
        onPress={() =>
          router.push({
            pathname: '/product/[id]',
            params: { id: item.product.id },
          })
        }
      >
        <Image
          source={{ uri: item.product.imageUrl }}
          style={styles.itemImage}
          resizeMode="cover"
        />
      </Pressable>

      <View style={styles.itemInfoCol}>
        <View style={styles.itemHeaderRow}>
          <Text style={styles.itemName} numberOfLines={1}>
            {item.product.name}
          </Text>
          <Pressable
            onPress={() => removeFromCart(item.product.id, item.size)}
            style={styles.deleteBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Remove item"
          >
            <Trash2 size={16} color={colors.shopSecondaryText} />
          </Pressable>
        </View>

        <Text style={styles.itemSub}>{item.product.collection.toUpperCase()}</Text>

        <View style={styles.specsRow}>
          <Text style={styles.specPill}>SIZE: {item.size}</Text>
          <Text style={styles.specPill}>COLOR: {item.color.toUpperCase()}</Text>
        </View>

        <View style={styles.bottomPriceRow}>
          <Text style={styles.priceText}>
            ₹ {(item.product.price * item.quantity).toLocaleString('en-IN')}
          </Text>

          {/* Stepper */}
          <View style={styles.stepperContainer}>
            <Pressable
              style={styles.stepperBtn}
              onPress={() =>
                updateCartQuantity(item.product.id, item.size, item.quantity - 1)
              }
              hitSlop={6}
            >
              <Minus size={12} color={colors.shopPrimaryText} />
            </Pressable>
            <Text style={styles.stepperValue}>{item.quantity}</Text>
            <Pressable
              style={styles.stepperBtn}
              onPress={() =>
                updateCartQuantity(item.product.id, item.size, item.quantity + 1)
              }
              hitSlop={6}
            >
              <Plus size={12} color={colors.shopPrimaryText} />
            </Pressable>
          </View>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.closeBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Close bag"
        >
          <X size={20} color={colors.shopPrimaryText} />
        </Pressable>
        <View style={styles.titleBox}>
          <Text style={styles.headerTitle}>SHOPPING BAG</Text>
          <Text style={styles.headerSubtitle}>
            {cartCount} {cartCount === 1 ? 'ITEM' : 'ITEMS'}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {cart.length === 0 ? (
        renderEmptyState()
      ) : (
        <View style={styles.contentWrap}>
          <FlatList
            data={cart}
            keyExtractor={(item) => `${item.product.id}-${item.size}-${item.color}`}
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              <View style={styles.summaryCard}>
                {/* Wardrobe Auto-Sync Note */}
                <View style={styles.autoSyncNotice}>
                  <Sparkles size={14} color={colors.accentDark} style={{ marginRight: 6 }} />
                  <Text style={styles.autoSyncText}>
                    Automated Digital Closet Integration Upon Dispatch
                  </Text>
                </View>

                {/* Subtotal */}
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>SUBTOTAL</Text>
                  <Text style={styles.summaryValue}>
                    ₹ {cartSubtotal.toLocaleString('en-IN')}
                  </Text>
                </View>

                {/* Shipping */}
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>DELIVERY</Text>
                  <Text style={styles.summaryValue}>
                    {shippingCost === 0
                      ? 'COMPLIMENTARY'
                      : `₹ ${shippingCost.toLocaleString('en-IN')}`}
                  </Text>
                </View>

                <View style={styles.summaryDivider} />

                {/* Total */}
                <View style={styles.summaryRowTotal}>
                  <Text style={styles.totalLabel}>ESTIMATED TOTAL</Text>
                  <Text style={styles.totalValue}>
                    ₹ {orderTotal.toLocaleString('en-IN')}
                  </Text>
                </View>

                <Text style={styles.taxNotice}>
                  All duties and local taxes included.
                </Text>

                {/* Guarantee Pillar */}
                <View style={styles.guaranteeRow}>
                  <ShieldCheck size={14} color={colors.shopSecondaryText} style={{ marginRight: 6 }} />
                  <Text style={styles.guaranteeText}>
                    Carbon-Neutral Shipping • 30-Day Atelier Exchanges
                  </Text>
                </View>
              </View>
            }
          />

          {/* Sticky Checkout Bar */}
          <View
            style={[
              styles.checkoutBar,
              { paddingBottom: insets.bottom > 0 ? insets.bottom : spacing.md },
            ]}
          >
            <Pressable
              style={styles.checkoutBtn}
              onPress={handleCheckout}
              accessibilityRole="button"
              accessibilityLabel="Proceed to checkout"
            >
              <Text style={styles.checkoutBtnText}>
                CHECKOUT • ₹ {orderTotal.toLocaleString('en-IN')}
              </Text>
              <ArrowRight size={16} color={colors.white} style={{ marginLeft: 8 }} />
            </Pressable>
          </View>
        </View>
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
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  titleBox: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  headerSubtitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: 2,
  },
  contentWrap: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 100,
  },
  cartItemRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    gap: spacing.md,
  },
  itemImageWrap: {
    width: 84,
    height: 112,
    backgroundColor: colors.shopSecondaryBackground,
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemInfoCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemName: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.shopPrimaryText,
    flex: 1,
    paddingRight: 6,
  },
  deleteBtn: {
    padding: 2,
  },
  itemSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
  specsRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  specPill: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    backgroundColor: colors.shopSecondaryBackground,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  bottomPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  priceText: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.shopPrimaryText,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.shopBorder,
    backgroundColor: colors.shopSecondaryBackground,
  },
  stepperBtn: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    paddingHorizontal: 8,
  },

  /* Summary Card */
  summaryCard: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.shopPrimaryText,
  },
  autoSyncNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopSecondaryBackground,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    marginBottom: spacing.md,
  },
  autoSyncText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  summaryLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
  summaryValue: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopPrimaryText,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.shopBorder,
    marginVertical: spacing.md,
  },
  summaryRowTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalLabel: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  totalValue: {
    fontFamily: fonts.sans.bold,
    fontSize: 16,
    color: colors.shopPrimaryText,
  },
  taxNotice: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  guaranteeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  guaranteeText: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
  },

  /* Sticky Checkout Bar */
  checkoutBar: {
    backgroundColor: colors.shopBackground,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopPrimaryText,
    height: 50,
  },
  checkoutBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },

  /* Empty State */
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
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
  startShoppingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  startShoppingBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
