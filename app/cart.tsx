import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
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
  AlertCircle,
  ArrowRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useShop } from '../src/context/ShopContext';
import { CartItem } from '../src/types/shop';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  spacing,
} from '../src/theme';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    cart,
    cartSummary,
    removeFromCart,
    updateCartQuantity,
    moveToWishlist,
    cartCount,
    cartSubtotal,
    cartDeliveryFee,
    cartTotal,
    clearCart,
    refreshShopState,
  } = useShop();

  const [refreshing, setRefreshing] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshShopState();
    setRefreshing(false);
  };

  const handleDecreaseQuantity = async (item: CartItem) => {
    const itemId = (item.id || item._id) as string;
    if (item.quantity <= 1) {
      Alert.alert(
        'Remove Garment',
        `Remove "${item.product.name}" from your shopping bag?`,
        [
          { text: 'Keep in Bag', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => removeFromCart(itemId, item.size),
          },
        ]
      );
      return;
    }

    setUpdatingItemId(itemId);
    await updateCartQuantity(itemId, item.quantity - 1);
    setUpdatingItemId(null);
  };

  const handleIncreaseQuantity = async (item: CartItem) => {
    const itemId = (item.id || item._id) as string;
    if (
      typeof item.availableStock === 'number' &&
      item.quantity >= item.availableStock
    ) {
      Alert.alert(
        'Limited Availability',
        `Only ${item.availableStock} pieces are currently available in this size & color.`
      );
      return;
    }

    setUpdatingItemId(itemId);
    const res = await updateCartQuantity(itemId, item.quantity + 1);
    setUpdatingItemId(null);
    if (res && !res.success && res.message) {
      Alert.alert('Bag Notice', res.message);
    }
  };

  const handleMoveToWishlist = async (item: CartItem) => {
    await moveToWishlist(item);
  };

  const handleCheckout = () => {
    // Check if any items are out of stock
    const outOfStockItems = cart.filter((i) => i.isOutOfStock);
    if (outOfStockItems.length > 0) {
      Alert.alert(
        'Unavailable Items',
        'One or more garments in your bag are currently out of stock. Please remove them or save them for later before proceeding to checkout.'
      );
      return;
    }

    Alert.alert(
      'Order Confirmation',
      `Thank you for styling with ReWear AI Atelier.\n\nTotal: ₹ ${cartTotal.toLocaleString(
        'en-IN'
      )}\n\nYour garments will be dispatched with carbon-neutral shipping and automatically integrated into your digital closet!`,
      [
        {
          text: 'Complete Order',
          onPress: async () => {
            await clearCart();
            Alert.alert(
              'Order Confirmed',
              'Your garments are preparing for atelier shipment. Check My Closet to see them integrated!',
              [
                {
                  text: 'View My Closet',
                  onPress: () => router.replace('/(tabs)/closet'),
                },
                {
                  text: 'Done',
                  style: 'cancel',
                },
              ]
            );
          },
        },
        { text: 'Review Bag', style: 'cancel' },
      ]
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <ShoppingBag size={32} color={colors.accentDark} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>YOUR BAG IS EMPTY</Text>
      <Text style={styles.emptySubtitle}>
        Explore the latest Autumn / Winter edit and discover timeless tailored pieces that harmonize with your digital closet.
      </Text>
      <Pressable
        style={styles.continueShoppingBtn}
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/(tabs)/shop');
          }
        }}
        accessibilityRole="button"
        accessibilityLabel="Continue shopping"
      >
        <Text style={styles.continueShoppingBtnText}>CONTINUE SHOPPING</Text>
        <ArrowRight size={14} color={colors.white} style={{ marginLeft: 6 }} />
      </Pressable>
    </View>
  );

  const renderCartItem = ({ item, index }: { item: CartItem; index: number }) => {
    const itemId = (item.id || item._id) as string;
    const isUpdating = updatingItemId === itemId;
    const itemPrice = item.price || item.product.price || 0;
    const lineTotal = itemPrice * item.quantity;
    const isOutOfStock = !!item.isOutOfStock;
    const exceedsStock = !!item.exceedsStock;

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 30).duration(260)}
        style={[
          styles.cartItemRow,
          isOutOfStock && styles.cartItemRowOutOfStock,
        ]}
      >
        {/* Product Thumbnail */}
        <Pressable
          style={styles.itemImageWrap}
          onPress={() =>
            router.push({
              pathname: '/product/[id]',
              params: { id: item.product.id || (item.product as any)._id },
            })
          }
          accessibilityRole="button"
          accessibilityLabel={`View ${item.product.name}`}
        >
          <Image
            source={{ uri: item.product.imageUrl }}
            style={styles.itemImage}
            resizeMode="cover"
          />
        </Pressable>

        {/* Product Details & Stepper */}
        <View style={styles.itemInfoCol}>
          <View style={styles.itemHeaderRow}>
            <Text style={styles.itemName} numberOfLines={1}>
              {item.product.name}
            </Text>
            <Pressable
              onPress={() => removeFromCart(itemId, item.size)}
              style={styles.deleteBtn}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Remove item"
            >
              <Trash2 size={16} color={colors.shopSecondaryText} />
            </Pressable>
          </View>

          <Text style={styles.itemSub}>
            {((item.product.collection as string) || 'ATELIER').toUpperCase()}
          </Text>

          {/* Size & Color Specs */}
          <View style={styles.specsRow}>
            <View style={styles.specPill}>
              <Text style={styles.specPillText}>SIZE: {item.size}</Text>
            </View>
            <View style={styles.specPill}>
              <Text style={styles.specPillText}>COLOR: {item.color.toUpperCase()}</Text>
            </View>
          </View>

          {/* Stock Warning Banner */}
          {isOutOfStock ? (
            <View style={styles.warningPill}>
              <AlertCircle size={12} color="#D9383A" style={{ marginRight: 4 }} />
              <Text style={styles.warningPillText}>Currently out of stock</Text>
            </View>
          ) : exceedsStock ? (
            <View style={styles.warningPill}>
              <AlertCircle size={12} color="#D97706" style={{ marginRight: 4 }} />
              <Text style={styles.warningPillText}>
                Only {item.availableStock} remaining in stock
              </Text>
            </View>
          ) : null}

          {/* Price & Stepper Row */}
          <View style={styles.bottomPriceRow}>
            <View>
              <Text style={styles.priceText}>
                ₹ {lineTotal.toLocaleString('en-IN')}
              </Text>
              {item.quantity > 1 && (
                <Text style={styles.unitPriceText}>
                  ₹ {itemPrice.toLocaleString('en-IN')} each
                </Text>
              )}
            </View>

            {/* Quantity Stepper */}
            <View style={styles.stepperContainer}>
              <Pressable
                style={styles.stepperBtn}
                onPress={() => handleDecreaseQuantity(item)}
                disabled={isUpdating}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Decrease quantity"
              >
                <Minus size={12} color={colors.shopPrimaryText} />
              </Pressable>
              <Text style={styles.stepperValue}>{item.quantity}</Text>
              <Pressable
                style={styles.stepperBtn}
                onPress={() => handleIncreaseQuantity(item)}
                disabled={isUpdating || isOutOfStock}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Increase quantity"
              >
                <Plus size={12} color={colors.shopPrimaryText} />
              </Pressable>
            </View>
          </View>

          {/* Save For Later Action */}
          <View style={styles.secondaryActionsRow}>
            <Pressable
              style={styles.saveForLaterBtn}
              onPress={() => handleMoveToWishlist(item)}
              accessibilityRole="button"
              accessibilityLabel="Save for later"
            >
              <Heart size={12} color={colors.shopSecondaryText} style={{ marginRight: 4 }} />
              <Text style={styles.saveForLaterText}>SAVE FOR LATER</Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    );
  };

  const renderFooter = () => {
    const isFree = cartSummary.isDeliveryFree;
    const remainingForFree = Math.max(0, 3000 - cartSubtotal);

    return (
      <View style={styles.summaryCard}>
        {/* Complimentary Delivery Progress Banner */}
        <View style={styles.deliveryProgressBanner}>
          <Sparkles size={14} color={colors.accentDark} style={{ marginRight: 6 }} />
          <Text style={styles.deliveryProgressText}>
            {isFree
              ? 'Complimentary Atelier Delivery Unlocked'
              : `Add ₹ ${remainingForFree.toLocaleString('en-IN')} more for Complimentary Delivery`}
          </Text>
        </View>

        {/* Subtotal */}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>SUBTOTAL</Text>
          <Text style={styles.summaryValue}>
            ₹ {cartSubtotal.toLocaleString('en-IN')}
          </Text>
        </View>

        {/* Delivery Fee */}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>DELIVERY</Text>
          <Text style={[styles.summaryValue, isFree && styles.summaryValueFree]}>
            {isFree ? 'COMPLIMENTARY' : `₹ ${cartDeliveryFee.toLocaleString('en-IN')}`}
          </Text>
        </View>

        <View style={styles.summaryDivider} />

        {/* Estimated Total */}
        <View style={styles.summaryRowTotal}>
          <Text style={styles.totalLabel}>TOTAL</Text>
          <Text style={styles.totalValue}>
            ₹ {cartTotal.toLocaleString('en-IN')}
          </Text>
        </View>

        <Text style={styles.taxNotice}>
          All taxes, duties and carbon-neutral packaging included.
        </Text>

        {/* Atelier Commitment Guarantee */}
        <View style={styles.guaranteeRow}>
          <ShieldCheck size={14} color={colors.shopSecondaryText} style={{ marginRight: 6 }} />
          <Text style={styles.guaranteeText}>
            Carbon-Neutral Dispatch • 30-Day Atelier Exchanges
          </Text>
        </View>
      </View>
    );
  };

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
          <Text style={styles.headerTitle}>YOUR BAG</Text>
          <Text style={styles.headerSubtitle}>
            {cartCount} {cartCount === 1 ? 'PIECE' : 'PIECES'}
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
            keyExtractor={(item) =>
              (item.id || item._id || `${item.product.id}-${item.size}-${item.color}`) as string
            }
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={renderFooter}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.shopPrimaryText}
                colors={[colors.shopPrimaryText]}
              />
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
                CHECKOUT • ₹ {cartTotal.toLocaleString('en-IN')}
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
    fontSize: 18,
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
    paddingBottom: 110,
  },
  cartItemRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    gap: spacing.md,
  },
  cartItemRowOutOfStock: {
    opacity: 0.65,
  },
  itemImageWrap: {
    width: 88,
    height: 118,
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
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    flex: 1,
    paddingRight: 6,
  },
  deleteBtn: {
    padding: 2,
  },
  itemSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: 2,
  },
  specsRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 4,
  },
  specPill: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  specPillText: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  warningPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  warningPillText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: '#D9383A',
  },
  bottomPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 4,
  },
  priceText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  unitPriceText: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    marginTop: 1,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.shopBorder,
  },
  stepperBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  stepperValue: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    paddingHorizontal: 6,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  saveForLaterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
  },
  saveForLaterText: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
  summaryCard: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
  },
  deliveryProgressBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopSecondaryBackground,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: spacing.md,
  },
  deliveryProgressText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  summaryLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  summaryValue: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  summaryValueFree: {
    color: '#2E7D32',
    fontFamily: fonts.sans.bold,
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
    marginBottom: spacing.xs,
  },
  totalLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  totalValue: {
    fontFamily: fonts.serif.bold,
    fontSize: 20,
    color: colors.shopPrimaryText,
  },
  taxNotice: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  guaranteeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  guaranteeText: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
  checkoutBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.shopBackground,
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: 14,
  },
  checkoutBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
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
  continueShoppingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  continueShoppingBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
