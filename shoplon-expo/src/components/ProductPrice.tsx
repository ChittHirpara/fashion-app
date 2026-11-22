// Shoplon Design System - ProductPrice (Preserved from Flutter unit_price.dart & product_card.dart)

import React from 'react';
import { View, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

export interface ProductPriceProps {
  price: number;
  discountedPrice?: number;
  currency?: string;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export const ProductPrice: React.FC<ProductPriceProps> = ({
  price,
  discountedPrice,
  currency = '$',
  size = 'md',
  style,
}) => {
  const { colors } = useTheme();

  const isDiscounted = discountedPrice != null && discountedPrice < price;

  const priceTextVariant =
    size === 'lg' ? 'priceLarge' : size === 'sm' ? 'buttonSmall' : 'priceDiscounted';

  const regularPriceStyle: TextStyle = {
    fontSize: size === 'lg' ? 16 : size === 'sm' ? 10 : 12,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    marginLeft: 6,
  };

  return (
    <View style={[styles.container, style]}>
      {isDiscounted ? (
        <>
          <AppText
            variant={priceTextVariant}
            color={colors.priceDiscount}
          >
            {currency}
            {discountedPrice.toFixed(2)}
          </AppText>
          <AppText style={regularPriceStyle}>
            {currency}
            {price.toFixed(2)}
          </AppText>
        </>
      ) : (
        <AppText
          variant={priceTextVariant}
          color={colors.priceDiscount}
        >
          {currency}
          {price.toFixed(2)}
        </AppText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
});
