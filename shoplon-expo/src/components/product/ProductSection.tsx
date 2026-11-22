// Shoplon Expo - Replicated ProductSection Component
// Encapsulates section title and horizontal product carousel

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { ProductCarousel } from './ProductCarousel';
import { Product } from '../../data/products';

interface ProductSectionProps {
  title: string;
  products: Product[];
  secondary?: boolean;
  seeAllRoute?: string;
  onProductPress?: (product: Product) => void;
}

export const ProductSection: React.FC<ProductSectionProps> = ({
  title,
  products,
  secondary = false,
  seeAllRoute,
  onProductPress,
}) => {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppText style={[styles.sectionTitle, { color: colors.text }]}>
          {title}
        </AppText>
        {seeAllRoute && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push(seeAllRoute as any)}
          >
            <AppText style={[styles.seeAllText, { color: colors.primary }]}>
              See all
            </AppText>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ height: secondary ? 116 : 224 }}>
        <ProductCarousel
          products={products}
          secondary={secondary}
          onProductPress={onProductPress}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
