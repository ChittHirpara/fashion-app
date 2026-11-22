// Shoplon Expo - Replicated CartButton Component
// Exact two-tone 64dp bottom bar with split price and action
// Source: Flutter lib/components/cart_button.dart

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

interface ProductCartButtonProps {
  price: number;
  title?: string;
  subTitle?: string;
  onPress: () => void;
}

export const ProductCartButton: React.FC<ProductCartButtonProps> = ({
  price,
  title = 'Buy Now',
  subTitle = 'Unit price',
  onPress,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 }]}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={onPress}
        style={[styles.buttonContainer, { backgroundColor: colors.primary }]}
      >
        {/* Left Column: Price & Subtitle (flex: 4) */}
        <View style={styles.leftCol}>
          <AppText style={styles.priceText}>
            {`$${price.toFixed(2)}`}
          </AppText>
          <AppText style={styles.subTitleText}>{subTitle}</AppText>
        </View>

        {/* Right Column: Action Text (flex: 3, rgba(0,0,0,0.15)) */}
        <View style={styles.rightCol}>
          <AppText style={styles.actionText}>{title}</AppText>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  buttonContainer: {
    height: 64,
    borderRadius: 6,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  leftCol: {
    flex: 4,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  priceText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  subTitleText: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  rightCol: {
    flex: 3,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
