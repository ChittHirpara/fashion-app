// Shoplon Expo - Cart Price Summary Component
// Recreated from Flutter Cart_4.png & Cart_5.png
// Subtotal, Discount, Shipping, and Total Price Breakdown

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

interface CartPriceSummaryProps {
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  appliedCoupon: string | null;
}

export const CartPriceSummary: React.FC<CartPriceSummaryProps> = ({
  subtotal,
  discountAmount,
  shippingFee,
  total,
  appliedCoupon,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9',
        },
      ]}
    >
      <AppText style={[styles.heading, { color: colors.text }]}>
        Order Summary
      </AppText>

      {/* Subtotal */}
      <View style={styles.row}>
        <AppText style={[styles.label, { color: colors.textSecondary }]}>
          Subtotal
        </AppText>
        <AppText style={[styles.value, { color: colors.text }]}>
          {`$${subtotal.toFixed(2)}`}
        </AppText>
      </View>

      {/* Discount (if applicable) */}
      {discountAmount > 0 && (
        <View style={styles.row}>
          <AppText style={[styles.label, { color: '#00C569' }]}>
            Discount ({appliedCoupon})
          </AppText>
          <AppText style={[styles.value, { color: '#00C569', fontWeight: '700' }]}>
            {`-$${discountAmount.toFixed(2)}`}
          </AppText>
        </View>
      )}

      {/* Shipping Fee */}
      <View style={styles.row}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <AppText style={[styles.label, { color: colors.textSecondary }]}>
            Estimated Shipping
          </AppText>
          {shippingFee === 0 && (
            <View
              style={[
                styles.freeBadge,
                { backgroundColor: isDark ? 'rgba(0, 197, 105, 0.15)' : '#E8F8F0' },
              ]}
            >
              <AppText style={styles.freeBadgeText}>FREE</AppText>
            </View>
          )}
        </View>
        <AppText style={[styles.value, { color: colors.text }]}>
          {shippingFee === 0 ? '$0.00' : `$${shippingFee.toFixed(2)}`}
        </AppText>
      </View>

      {/* Divider */}
      <View
        style={[
          styles.divider,
          { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9' },
        ]}
      />

      {/* Total */}
      <View style={[styles.row, { marginBottom: 0 }]}>
        <AppText style={[styles.totalLabel, { color: colors.text }]}>
          Total Amount
        </AppText>
        <AppText style={[styles.totalValue, { color: colors.primary }]}>
          {`$${total.toFixed(2)}`}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  heading: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  value: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'GrandisExtended-Medium',
  },
  freeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  freeBadgeText: {
    color: '#00C569',
    fontSize: 10,
    fontWeight: '700',
  },
  divider: {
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
});
