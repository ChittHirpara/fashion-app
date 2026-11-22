// Shoplon Expo - Replicated ProductUnitPrice Component
// Source: Flutter lib/screens/product/views/components/unit_price.dart

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

interface ProductUnitPriceProps {
  price: number;
  priceAfterDiscount?: number;
}

export const ProductUnitPrice: React.FC<ProductUnitPriceProps> = ({
  price,
  priceAfterDiscount,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <AppText style={[styles.heading, { color: colors.textSecondary }]}>
        Unit price
      </AppText>
      <View style={styles.priceRow}>
        <AppText style={[styles.mainPrice, { color: colors.text }]}>
          {`$${(priceAfterDiscount ?? price).toFixed(2)}`}
        </AppText>
        {priceAfterDiscount !== undefined && (
          <AppText
            style={[
              styles.originalPrice,
              { color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#A2A2A5' },
            ]}
          >
            {`$${price.toFixed(2)}`}
          </AppText>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  heading: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  mainPrice: {
    fontSize: 18,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 13,
    textDecorationLine: 'line-through',
  },
});
