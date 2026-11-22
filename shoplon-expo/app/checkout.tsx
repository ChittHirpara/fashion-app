// Shoplon Expo - Checkout Screen
// Recreated from Flutter shipping information, payment method, and thanks for order routes
// Route: /checkout

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { AppButton } from '../src/components/AppButton';
import { useCart, ShoplonOrder } from '../src/context/CartContext';
import {
  LocationPinIcon,
  CreditCardIcon,
  MiniRightChevron,
} from '../src/components/icons/CartIcons';
import { ILLUSTRATIONS } from '../src/assets';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SAMPLE_ADDRESSES = [
  {
    id: 'addr-1',
    recipientName: 'Alex Rivera',
    street: '742 Evergreen Terrace, Apt 4B',
    cityStateZip: 'Brooklyn, NY 11201',
    phone: '+1 (555) 234-5678',
    isDefault: true,
  },
  {
    id: 'addr-2',
    recipientName: 'Alex Rivera (Office)',
    street: '350 5th Avenue, Suite 2100',
    cityStateZip: 'New York, NY 10118',
    phone: '+1 (555) 876-5432',
    isDefault: false,
  },
];

const PAYMENT_METHODS = [
  {
    id: 'card',
    type: 'card' as const,
    label: 'Credit / Debit Card',
    details: 'Mastercard ending in 4821',
  },
  {
    id: 'apple_pay',
    type: 'apple_pay' as const,
    label: 'Apple Pay / Digital Wallet',
    details: 'Instant biometric checkout',
  },
  {
    id: 'cod',
    type: 'cod' as const,
    label: 'Cash on Delivery',
    details: 'Pay upon parcel receipt',
  },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  const {
    items,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    appliedCoupon,
    createOrder,
  } = useCart();

  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [selectedPaymentIndex, setSelectedPaymentIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<ShoplonOrder | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const selectedAddress = SAMPLE_ADDRESSES[selectedAddressIndex];
  const selectedPayment = PAYMENT_METHODS[selectedPaymentIndex];

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    try {
      const order = await createOrder(
        {
          recipientName: selectedAddress.recipientName,
          street: selectedAddress.street,
          cityStateZip: selectedAddress.cityStateZip,
          phone: selectedAddress.phone,
        },
        {
          type: selectedPayment.type,
          label: selectedPayment.label,
          last4: selectedPayment.type === 'card' ? '4821' : undefined,
        }
      );
      setCreatedOrder(order);
      setShowSuccessModal(true);
    } catch (err) {
      console.warn('Checkout error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessTrack = () => {
    setShowSuccessModal(false);
    router.replace('/orders');
  };

  const handleSuccessContinue = () => {
    setShowSuccessModal(false);
    router.replace('/(tabs)');
  };

  const dividerColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <AppText style={[styles.headerTitle, { color: colors.text }]}>
          Checkout
        </AppText>

        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: insets.bottom + 90 },
        ]}
      >
        {/* Section 1: Shipping Address */}
        <View style={styles.sectionHeader}>
          <AppText style={[styles.sectionTitle, { color: colors.text }]}>
            Shipping Address
          </AppText>
          <TouchableOpacity
            onPress={() =>
              setSelectedAddressIndex((prev) =>
                prev === 0 ? 1 : 0
              )
            }
          >
            <AppText style={[styles.changeActionText, { color: colors.primary }]}>
              Switch Address
            </AppText>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.cardBox,
            {
              backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
              borderColor: dividerColor,
            },
          ]}
        >
          <View style={styles.addressRow}>
            <View
              style={[
                styles.iconBubble,
                { backgroundColor: isDark ? '#16161E' : '#F3F3F4' },
              ]}
            >
              <LocationPinIcon size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <AppText style={[styles.recipientName, { color: colors.text }]}>
                  {selectedAddress.recipientName}
                </AppText>
                {selectedAddress.isDefault && (
                  <View
                    style={[
                      styles.defaultBadge,
                      { backgroundColor: isDark ? 'rgba(123, 97, 255, 0.2)' : '#ECE8FF' },
                    ]}
                  >
                    <AppText style={[styles.defaultBadgeText, { color: colors.primary }]}>
                      DEFAULT
                    </AppText>
                  </View>
                )}
              </View>
              <AppText
                style={[styles.addressText, { color: colors.textSecondary }]}
              >
                {selectedAddress.street}
              </AppText>
              <AppText
                style={[styles.addressText, { color: colors.textSecondary }]}
              >
                {selectedAddress.cityStateZip}
              </AppText>
              <AppText
                style={[styles.phoneText, { color: colors.textSecondary }]}
              >
                {selectedAddress.phone}
              </AppText>
            </View>
          </View>
        </View>

        {/* Section 2: Payment Method */}
        <View style={styles.sectionHeader}>
          <AppText style={[styles.sectionTitle, { color: colors.text }]}>
            Payment Method
          </AppText>
        </View>

        <View
          style={[
            styles.cardBox,
            {
              backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
              borderColor: dividerColor,
              padding: 0,
            },
          ]}
        >
          {PAYMENT_METHODS.map((method, index) => {
            const isSelected = selectedPaymentIndex === index;
            return (
              <TouchableOpacity
                key={method.id}
                activeOpacity={0.8}
                onPress={() => setSelectedPaymentIndex(index)}
                style={[
                  styles.paymentOptionRow,
                  index > 0 && {
                    borderTopWidth: 1,
                    borderTopColor: dividerColor,
                  },
                ]}
              >
                {/* Radio Dot */}
                <View
                  style={[
                    styles.radioCircle,
                    {
                      borderColor: isSelected ? colors.primary : colors.textSecondary,
                    },
                  ]}
                >
                  {isSelected && (
                    <View
                      style={[
                        styles.radioInnerDot,
                        { backgroundColor: colors.primary },
                      ]}
                    />
                  )}
                </View>

                {/* Info */}
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <AppText style={[styles.paymentLabel, { color: colors.text }]}>
                    {method.label}
                  </AppText>
                  <AppText
                    style={[styles.paymentDetails, { color: colors.textSecondary }]}
                  >
                    {method.details}
                  </AppText>
                </View>

                <CreditCardIcon size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section 3: Order Items Preview */}
        <View style={styles.sectionHeader}>
          <AppText style={[styles.sectionTitle, { color: colors.text }]}>
            Order Items ({items.length})
          </AppText>
        </View>

        <View
          style={[
            styles.cardBox,
            {
              backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
              borderColor: dividerColor,
            },
          ]}
        >
          {items.map((item, idx) => (
            <View
              key={item.id}
              style={[
                styles.itemPreviewRow,
                idx > 0 && {
                  borderTopWidth: 1,
                  borderTopColor: dividerColor,
                  paddingTop: 10,
                  marginTop: 10,
                },
              ]}
            >
              <Image
                source={{ uri: item.image }}
                style={styles.itemThumb}
                resizeMode="cover"
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <AppText
                  style={[styles.itemTitle, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {item.title}
                </AppText>
                <AppText
                  style={[styles.itemVariant, { color: colors.textSecondary }]}
                >
                  {item.color.name} · Size: {item.size} · Qty: {item.quantity}
                </AppText>
              </View>
              <AppText style={[styles.itemPrice, { color: colors.primary }]}>
                {`$${((item.priceAfterDiscount ?? item.price) * item.quantity).toFixed(2)}`}
              </AppText>
            </View>
          ))}
        </View>

        {/* Section 4: Order Summary */}
        <View style={styles.sectionHeader}>
          <AppText style={[styles.sectionTitle, { color: colors.text }]}>
            Order Summary
          </AppText>
        </View>

        <View
          style={[
            styles.cardBox,
            {
              backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
              borderColor: dividerColor,
            },
          ]}
        >
          <View style={styles.summaryRow}>
            <AppText style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Subtotal
            </AppText>
            <AppText style={[styles.summaryValue, { color: colors.text }]}>
              {`$${subtotal.toFixed(2)}`}
            </AppText>
          </View>

          {discountAmount > 0 && (
            <View style={styles.summaryRow}>
              <AppText style={[styles.summaryLabel, { color: '#00C569' }]}>
                Discount ({appliedCoupon})
              </AppText>
              <AppText style={[styles.summaryValue, { color: '#00C569', fontWeight: '700' }]}>
                {`-$${discountAmount.toFixed(2)}`}
              </AppText>
            </View>
          )}

          <View style={styles.summaryRow}>
            <AppText style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Shipping
            </AppText>
            <AppText style={[styles.summaryValue, { color: colors.text }]}>
              {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
            </AppText>
          </View>

          <View style={[styles.summaryDivider, { backgroundColor: dividerColor }]} />

          <View style={[styles.summaryRow, { marginBottom: 0 }]}>
            <AppText style={[styles.totalLabel, { color: colors.text }]}>
              Total Amount
            </AppText>
            <AppText style={[styles.totalValue, { color: colors.primary }]}>
              {`$${total.toFixed(2)}`}
            </AppText>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Place Order CTA */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.borderLight,
            paddingBottom: insets.bottom > 0 ? insets.bottom : 12,
          },
        ]}
      >
        <AppButton
          title={isSubmitting ? 'Processing...' : `Place Order · $${total.toFixed(2)}`}
          variant="elevated"
          onPress={handlePlaceOrder}
          disabled={isSubmitting || items.length === 0}
        />
      </View>

      {/* Recreated ThanksForOrderScreen Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.successModalCard,
              { backgroundColor: isDark ? '#1C1C25' : '#FFFFFF' },
            ]}
          >
            <Image
              source={
                isDark
                  ? ILLUSTRATIONS.successOrder.dark
                  : ILLUSTRATIONS.successOrder.light
              }
              style={styles.successIllustration}
              resizeMode="contain"
            />

            <AppText style={[styles.successTitle, { color: colors.text }]}>
              Thanks For Your Order!
            </AppText>

            <AppText
              style={[
                styles.successOrderId,
                { color: colors.primary, fontFamily: 'GrandisExtended-Bold' },
              ]}
            >
              Order #{createdOrder?.orderId}
            </AppText>

            <AppText
              style={[
                styles.successBody,
                { color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#737378' },
              ]}
            >
              Your order has been placed successfully and is being prepared for shipment.
            </AppText>

            <View style={styles.modalBtnCol}>
              <AppButton
                title="Track My Order"
                variant="elevated"
                onPress={handleSuccessTrack}
              />
              <View style={{ height: 10 }} />
              <AppButton
                title="Continue Shopping"
                variant="outlined"
                onPress={handleSuccessContinue}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  scrollBody: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  changeActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipientName: {
    fontSize: 14,
    fontWeight: '700',
  },
  defaultBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  defaultBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  addressText: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
  phoneText: {
    fontSize: 12,
    marginTop: 4,
  },
  paymentOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  paymentLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  paymentDetails: {
    fontSize: 11,
    marginTop: 2,
  },
  itemPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemThumb: {
    width: 44,
    height: 52,
    borderRadius: 6,
    backgroundColor: '#F3F3F4',
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  itemVariant: {
    fontSize: 11,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Medium',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'GrandisExtended-Medium',
  },
  summaryDivider: {
    height: 1,
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  successModalCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  successIllustration: {
    width: SCREEN_WIDTH * 0.45,
    height: SCREEN_WIDTH * 0.35,
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  successOrderId: {
    fontSize: 14,
    marginBottom: 8,
  },
  successBody: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  modalBtnCol: {
    width: '100%',
  },
});
