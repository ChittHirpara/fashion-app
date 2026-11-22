// Shoplon Expo - Replicated ProductQuantitySelector Component
// Source: Flutter lib/screens/product/views/components/product_quantity.dart

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { MinusIcon, PlusIcon } from '../icons/ProductIcons';

interface ProductQuantitySelectorProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export const ProductQuantitySelector: React.FC<ProductQuantitySelectorProps> = ({
  quantity,
  onIncrement,
  onDecrement,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <AppText style={[styles.heading, { color: colors.textSecondary }]}>
        Quantity
      </AppText>
      <View style={styles.controlsRow}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onDecrement}
          style={[
            styles.button,
            {
              borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#E8E8E9',
              backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
            },
          ]}
        >
          <MinusIcon color={colors.text} size={16} />
        </TouchableOpacity>

        <View style={styles.countWrapper}>
          <AppText style={[styles.countText, { color: colors.text }]}>
            {quantity}
          </AppText>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onIncrement}
          style={[
            styles.button,
            {
              borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#E8E8E9',
              backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
            },
          ]}
        >
          <PlusIcon color={colors.text} size={16} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
  },
  heading: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    width: 38,
    height: 38,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countWrapper: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
