// Shoplon Expo - Replicated ProductAvailabilityTag
// Source: Flutter lib/screens/product/views/components/product_availability_tag.dart

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '../AppText';

interface ProductAvailabilityTagProps {
  isAvailable: boolean;
}

export const ProductAvailabilityTag: React.FC<ProductAvailabilityTagProps> = ({
  isAvailable,
}) => {
  return (
    <View
      style={[
        styles.tag,
        { backgroundColor: isAvailable ? '#00C569' : '#EA5455' },
      ]}
    >
      <AppText style={styles.text}>
        {isAvailable ? 'Available in stock' : 'Currently unavailable'}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 3,
    alignSelf: 'flex-start',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
});
