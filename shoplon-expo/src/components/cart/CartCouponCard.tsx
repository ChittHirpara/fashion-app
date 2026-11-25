// Shoplon Expo - Cart Coupon / Promo Input Component
// Recreated from Flutter Cart_2.png & Cart_3.png

import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { CouponIcon } from '../icons/CartIcons';

interface CartCouponCardProps {
  appliedCoupon: string | null;
  discountRate: number;
  onApply: (code: string) => boolean;
  onRemove: () => void;
}

export const CartCouponCard: React.FC<CartCouponCardProps> = ({
  appliedCoupon,
  discountRate,
  onApply,
  onRemove,
}) => {
  const { colors, isDark } = useTheme();
  const [code, setCode] = useState('');

  const handleApply = () => {
    if (!code.trim()) {
      Alert.alert('Coupon Required', 'Please enter a valid coupon code (e.g. SHOPLON20).');
      return;
    }
    const success = onApply(code);
    if (success) {
      setCode('');
    } else {
      Alert.alert(
        'Invalid Coupon',
        'Coupon code not recognized. Try LUXE20 or SHOPLON20 for 20% off, or WELCOME10 for 10% off.'
      );
    }
  };

  if (appliedCoupon) {
    return (
      <View
        style={[
          styles.container,
          styles.appliedContainer,
          {
            backgroundColor: isDark ? 'rgba(123, 97, 255, 0.12)' : 'rgba(123, 97, 255, 0.08)',
            borderColor: colors.primary,
          },
        ]}
      >
        <View style={styles.appliedLeft}>
          <CouponIcon size={20} color={colors.primary} />
          <View style={{ marginLeft: 10 }}>
            <AppText style={[styles.couponName, { color: colors.primary }]}>
              {appliedCoupon} ({(discountRate * 100).toFixed(0)}% OFF)
            </AppText>
            <AppText style={[styles.couponDesc, { color: colors.textSecondary }]}>
              Promotional discount applied to your order
            </AppText>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onRemove}
          style={styles.removeBtn}
        >
          <AppText style={[styles.removeText, { color: isDark ? '#FF6B6B' : '#EA5B5B' }]}>
            Remove
          </AppText>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9',
        },
      ]}
    >
      <View style={styles.inputRow}>
        <CouponIcon size={20} color={colors.textSecondary} />
        <TextInput
          placeholder="Coupon code (e.g. SHOPLON20)"
          placeholderTextColor={isDark ? 'rgba(255, 255, 255, 0.35)' : '#A2A2A5'}
          value={code}
          onChangeText={setCode}
          autoCapitalize="characters"
          style={[styles.input, { color: colors.text }]}
        />
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleApply}
        style={[
          styles.applyBtn,
          {
            backgroundColor: code.trim().length > 0 ? colors.primary : colors.surface,
          },
        ]}
      >
        <AppText
          style={[
            styles.applyBtnText,
            {
              color: code.trim().length > 0 ? '#FFFFFF' : colors.textSecondary,
            },
          ]}
        >
          Apply
        </AppText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    justifyContent: 'space-between',
  },
  appliedContainer: {
    borderStyle: 'dashed',
  },
  appliedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  couponName: {
    fontSize: 13,
    fontWeight: '700',
  },
  couponDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  removeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  removeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 8,
    paddingVertical: 4,
  },
  applyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  applyBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
