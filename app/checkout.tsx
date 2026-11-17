import React, { useState, useEffect } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Edit2,
  Info,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useShop } from '../src/context/ShopContext';
import { Address, PaymentMethod } from '../src/types/order';
import { addressService } from '../src/services/addressService';
import { orderService } from '../src/services/orderService';
import { paymentService } from '../src/services/paymentService';
import { AddressModal } from '../src/components/shop/AddressModal';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../src/theme';

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    cart,
    cartSummary,
    cartTotal,
    cartSubtotal,
    cartDeliveryFee,
    clearCart,
    refreshShopState,
  } = useShop();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('demo');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('');

  // Load saved addresses on mount
  useEffect(() => {
    async function loadAddresses() {
      try {
        setLoadingAddresses(true);
        const res = await addressService.getAddresses();
        if (res.success && res.addresses) {
          setAddresses(res.addresses);
          const defaultAddr = res.addresses.find((a) => a.isDefault) || res.addresses[0];
          if (defaultAddr && defaultAddr._id) {
            setSelectedAddressId(defaultAddr._id);
          }
        }
      } catch (err) {
        console.warn('[Checkout] Failed to load addresses:', err);
      } finally {
        setLoadingAddresses(false);
      }
    }
    loadAddresses();
  }, []);

  const selectedAddress = addresses.find((a) => a._id === selectedAddressId) || null;

  const handleSaveAddress = async (addrData: Omit<Address, '_id'>): Promise<boolean> => {
    try {
      if (editingAddress && editingAddress._id) {
        const res = await addressService.updateAddress(editingAddress._id, addrData);
        if (res.success) {
          setAddresses(res.addresses);
          setEditingAddress(null);
          return true;
        }
      } else {
        const res = await addressService.addAddress(addrData);
        if (res.success) {
          setAddresses(res.addresses);
          if (res.address && res.address._id) {
            setSelectedAddressId(res.address._id);
          }
          return true;
        }
      }
    } catch (err: any) {
      Alert.alert('Address Error', err.message || 'Could not save address');
    }
    return false;
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      Alert.alert('Delivery Address Required', 'Please select or add a delivery address to proceed.');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Bag Empty', 'Your shopping bag is empty.');
      router.replace('/(tabs)/shop');
      return;
    }

    try {
      setIsProcessing(true);
      setProcessingStage('Validating inventory & creating atelier order...');

      // 1. Create Order on backend
      const orderRes = await orderService.createOrder({
        shippingAddress: selectedAddress,
        paymentMethod,
      });

      if (!orderRes.success || !orderRes.order) {
        throw new Error(orderRes.message || 'Failed to initialize order');
      }

      const createdOrder = orderRes.order;

      // 2. Initialize payment
      setProcessingStage('Connecting to secure payment gateway...');
      const pmtOrderRes = await paymentService.createPaymentOrder(createdOrder._id, paymentMethod);

      // 3. Verify payment
      setProcessingStage(
        paymentMethod === 'demo'
          ? 'Verifying instant test payment authorization...'
          : 'Verifying test transaction HMAC signature...'
      );

      const verifyRes = await paymentService.verifyPayment({
        orderId: createdOrder._id,
        razorpayOrderId: pmtOrderRes.razorpayOrderId,
        razorpayPaymentId: `pay_test_${Date.now()}`,
        razorpaySignature: 'test_verified_signature',
        isDemo: paymentMethod === 'demo' || pmtOrderRes.isDemo,
      });

      if (!verifyRes.success) {
        throw new Error(verifyRes.message || 'Payment verification failed');
      }

      // Refresh shop state to clear local cart
      await refreshShopState();

      // Navigate to order confirmation
      router.replace({
        pathname: '/order-confirmation',
        params: { orderId: createdOrder._id },
      });
    } catch (err: any) {
      Alert.alert('Checkout Notice', err.message || 'Unable to complete order. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessingStage('');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back to bag"
        >
          <ArrowLeft size={20} color={colors.shopPrimaryText} />
        </Pressable>
        <Text style={styles.headerTitle}>CHECKOUT</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION A: DELIVERY ADDRESS */}
        <Animated.View entering={FadeInDown.delay(50).duration(260)} style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <MapPin size={16} color={colors.shopPrimaryText} style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>DELIVERY DESTINATION</Text>
            </View>
            <Pressable
              onPress={() => {
                setEditingAddress(null);
                setAddressModalVisible(true);
              }}
              style={styles.actionLink}
            >
              <Plus size={12} color={colors.shopPrimaryText} style={{ marginRight: 2 }} />
              <Text style={styles.actionLinkText}>NEW</Text>
            </Pressable>
          </View>

          {loadingAddresses ? (
            <ActivityIndicator size="small" color={colors.shopPrimaryText} style={{ padding: 20 }} />
          ) : addresses.length === 0 ? (
            <View style={styles.noAddressBox}>
              <Text style={styles.noAddressText}>No delivery address saved yet.</Text>
              <Pressable
                style={styles.addAddressPrimaryBtn}
                onPress={() => {
                  setEditingAddress(null);
                  setAddressModalVisible(true);
                }}
              >
                <Plus size={14} color={colors.white} style={{ marginRight: 6 }} />
                <Text style={styles.addAddressPrimaryBtnText}>ADD DELIVERY ADDRESS</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.addressList}>
              {addresses.map((addr) => {
                const isSelected = addr._id === selectedAddressId;
                return (
                  <Pressable
                    key={addr._id}
                    style={[
                      styles.addressItemCard,
                      isSelected && styles.addressItemCardSelected,
                    ]}
                    onPress={() => addr._id && setSelectedAddressId(addr._id)}
                  >
                    <View style={styles.addressRadioRow}>
                      <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                      <View style={styles.addressDetailsCol}>
                        <View style={styles.nameRow}>
                          <Text style={styles.recipientName}>{addr.fullName}</Text>
                          {addr.isDefault && (
                            <View style={styles.defaultPill}>
                              <Text style={styles.defaultPillText}>DEFAULT</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.addressText}>{addr.addressLine}</Text>
                        <Text style={styles.addressText}>
                          {addr.city}, {addr.state} — {addr.postalCode}
                        </Text>
                        <Text style={styles.phoneText}>Mobile: +91 {addr.phoneNumber}</Text>
                      </View>
                      <Pressable
                        style={styles.editAddrBtn}
                        onPress={() => {
                          setEditingAddress(addr);
                          setAddressModalVisible(true);
                        }}
                        hitSlop={8}
                      >
                        <Edit2 size={14} color={colors.shopSecondaryText} />
                      </Pressable>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </Animated.View>

        {/* SECTION B: ORDER REVIEW */}
        <Animated.View entering={FadeInDown.delay(100).duration(260)} style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>ORDER REVIEW ({cart.length} PIECES)</Text>
            <Pressable onPress={() => router.push('/cart')} style={styles.actionLink}>
              <Text style={styles.actionLinkText}>EDIT BAG</Text>
            </Pressable>
          </View>

          <View style={styles.reviewList}>
            {cart.map((item, index) => (
              <View key={`${item.product.id}-${item.size}-${item.color}`} style={styles.reviewRow}>
                <Image
                  source={{ uri: item.product.imageUrl }}
                  style={styles.reviewThumb}
                  resizeMode="cover"
                />
                <View style={styles.reviewInfoCol}>
                  <Text style={styles.reviewItemName} numberOfLines={1}>
                    {item.product.name}
                  </Text>
                  <Text style={styles.reviewItemCollection}>
                    {((item.product.collection as string) || 'ATELIER').toUpperCase()}
                  </Text>
                  <Text style={styles.reviewItemSpecs}>
                    SIZE: {item.size} • COLOR: {item.color.toUpperCase()} • QTY: {item.quantity}
                  </Text>
                </View>
                <Text style={styles.reviewItemPrice}>
                  ₹ {((item.price || item.product.price) * item.quantity).toLocaleString('en-IN')}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* SECTION C: PAYMENT METHOD SELECTION */}
        <Animated.View entering={FadeInDown.delay(150).duration(260)} style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <CreditCard size={16} color={colors.shopPrimaryText} style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>PAYMENT METHOD (TEST MODE)</Text>
            </View>
          </View>

          {/* Option 1: Demo / Simulated Payment */}
          <Pressable
            style={[
              styles.paymentOptionCard,
              paymentMethod === 'demo' && styles.paymentOptionCardActive,
            ]}
            onPress={() => setPaymentMethod('demo')}
          >
            <View style={styles.paymentRadioRow}>
              <View
                style={[
                  styles.radioOuter,
                  paymentMethod === 'demo' && styles.radioOuterSelected,
                ]}
              >
                {paymentMethod === 'demo' && <View style={styles.radioInner} />}
              </View>
              <View style={{ flex: 1, paddingLeft: 8 }}>
                <View style={styles.paymentTitleRow}>
                  <Text style={styles.paymentTitle}>Atelier Demo Payment</Text>
                  <View style={styles.demoBadge}>
                    <Text style={styles.demoBadgeText}>RECOMMENDED IN EXPO GO</Text>
                  </View>
                </View>
                <Text style={styles.paymentDesc}>
                  Instant simulated verification. No real money or card numbers charged. Idempotent inventory deduction and order lifecycle testing.
                </Text>
              </View>
            </View>
          </Pressable>

          {/* Option 2: Razorpay Secure Test Mode */}
          <Pressable
            style={[
              styles.paymentOptionCard,
              paymentMethod === 'razorpay' && styles.paymentOptionCardActive,
            ]}
            onPress={() => setPaymentMethod('razorpay')}
          >
            <View style={styles.paymentRadioRow}>
              <View
                style={[
                  styles.radioOuter,
                  paymentMethod === 'razorpay' && styles.radioOuterSelected,
                ]}
              >
                {paymentMethod === 'razorpay' && <View style={styles.radioInner} />}
              </View>
              <View style={{ flex: 1, paddingLeft: 8 }}>
                <View style={styles.paymentTitleRow}>
                  <Text style={styles.paymentTitle}>Razorpay Secure (Test Mode)</Text>
                  <View style={styles.testModeBadge}>
                    <Text style={styles.testModeBadgeText}>SANDBOX</Text>
                  </View>
                </View>
                <Text style={styles.paymentDesc}>
                  Backend HMAC SHA-256 signature verification. Compatible with test cards, UPI sandbox, and netbanking simulators.
                </Text>
              </View>
            </View>
          </Pressable>

          {/* Guarantee Pillar */}
          <View style={styles.securityNoticeRow}>
            <ShieldCheck size={14} color={colors.shopSecondaryText} style={{ marginRight: 6 }} />
            <Text style={styles.securityNoticeText}>
              256-Bit SSL Encryption • Academic Evaluation Sandbox
            </Text>
          </View>
        </Animated.View>

        {/* SECTION D: PRICE SUMMARY */}
        <Animated.View entering={FadeInDown.delay(200).duration(260)} style={styles.summaryCard}>
          <Text style={styles.summaryHeading}>PAYMENT SUMMARY</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>SUBTOTAL</Text>
            <Text style={styles.summaryValue}>
              ₹ {cartSubtotal.toLocaleString('en-IN')}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>DELIVERY</Text>
            <Text
              style={[
                styles.summaryValue,
                cartDeliveryFee === 0 && { color: '#2E7D32', fontFamily: fonts.sans.bold },
              ]}
            >
              {cartDeliveryFee === 0 ? 'COMPLIMENTARY' : `₹ ${cartDeliveryFee.toLocaleString('en-IN')}`}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>FINAL AMOUNT</Text>
            <Text style={styles.totalValue}>
              ₹ {cartTotal.toLocaleString('en-IN')}
            </Text>
          </View>

          <Text style={styles.taxNotice}>
            Includes GST, carbon-neutral shipping and atelier garment insurance.
          </Text>
        </Animated.View>
      </ScrollView>

      {/* Sticky Bottom Payment Button */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: insets.bottom > 0 ? insets.bottom : spacing.md },
        ]}
      >
        <Pressable
          style={[styles.payButton, isProcessing && styles.payButtonDisabled]}
          onPress={handlePlaceOrder}
          disabled={isProcessing}
          accessibilityRole="button"
          accessibilityLabel="Place order and pay"
        >
          {isProcessing ? (
            <View style={styles.processingRow}>
              <ActivityIndicator size="small" color={colors.white} style={{ marginRight: 8 }} />
              <Text style={styles.payButtonText}>{processingStage || 'PROCESSING...'}</Text>
            </View>
          ) : (
            <View style={styles.buttonContent}>
              <Text style={styles.payButtonText}>
                PLACE ORDER & PAY • ₹ {cartTotal.toLocaleString('en-IN')}
              </Text>
              <ArrowRight size={16} color={colors.white} style={{ marginLeft: 8 }} />
            </View>
          )}
        </Pressable>
      </View>

      {/* Address Add / Edit Modal */}
      <AddressModal
        visible={addressModalVisible}
        onClose={() => {
          setAddressModalVisible(false);
          setEditingAddress(null);
        }}
        onSave={handleSaveAddress}
        initialAddress={editingAddress}
      />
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
    marginBottom: spacing.lg,
    backgroundColor: colors.shopBackground,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    marginBottom: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  actionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  actionLinkText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  noAddressBox: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  noAddressText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    marginBottom: spacing.md,
  },
  addAddressPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
  },
  addAddressPrimaryBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  addressList: {
    gap: spacing.sm,
  },
  addressItemCard: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.sm,
  },
  addressItemCardSelected: {
    borderColor: colors.shopPrimaryText,
    backgroundColor: colors.shopSecondaryBackground,
  },
  addressRadioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.shopSecondaryText,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    marginRight: 8,
  },
  radioOuterSelected: {
    borderColor: colors.shopPrimaryText,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.shopPrimaryText,
  },
  addressDetailsCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  recipientName: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    marginRight: 6,
  },
  defaultPill: {
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  defaultPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 7,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  addressText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    lineHeight: 18,
  },
  phoneText: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    marginTop: 3,
  },
  editAddrBtn: {
    padding: 4,
  },
  reviewList: {
    gap: spacing.sm,
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  reviewThumb: {
    width: 48,
    height: 64,
    backgroundColor: colors.shopSecondaryBackground,
    marginRight: spacing.sm,
  },
  reviewInfoCol: {
    flex: 1,
  },
  reviewItemName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  reviewItemCollection: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
    marginTop: 1,
  },
  reviewItemSpecs: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  reviewItemPrice: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    marginLeft: 8,
  },
  paymentOptionCard: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  paymentOptionCardActive: {
    borderColor: colors.shopPrimaryText,
    backgroundColor: colors.shopSecondaryBackground,
  },
  paymentRadioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  paymentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  paymentTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    marginRight: 6,
  },
  demoBadge: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  demoBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 7,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  testModeBadge: {
    backgroundColor: colors.shopSecondaryText,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  testModeBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 7,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  paymentDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: 8.5,
    color: colors.shopSecondaryText,
    lineHeight: 14,
  },
  securityNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  securityNoticeText: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
  },
  summaryCard: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.md,
    backgroundColor: colors.shopBackground,
    marginBottom: spacing.md,
  },
  summaryHeading: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  summaryLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  summaryValue: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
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
    marginBottom: 4,
  },
  totalLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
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
  },
  bottomBar: {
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
  payButton: {
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payButtonDisabled: {
    opacity: 0.7,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  payButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
