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
          {title.toUpperCase()}
        </AppText>
        {seeAllRoute && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push(seeAllRoute as any)}
          >
            <AppText style={[styles.seeAllText, { color: colors.textSecondary }]}>
              VIEW ALL →
            </AppText>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ height: secondary ? 120 : 284 }}>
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
    marginVertical: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  sectionTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  seeAllText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.0,
  },
});
