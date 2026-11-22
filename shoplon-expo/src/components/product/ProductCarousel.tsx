// Shoplon Expo - Replicated Horizontal Product Carousel
// Supports both vertical ProductCard and horizontal SecondaryProductCard

import React from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { ProductCard } from './ProductCard';
import { SecondaryProductCard } from './SecondaryProductCard';
import { Product } from '../../data/products';

interface ProductCarouselProps {
  products: Product[];
  secondary?: boolean;
  onProductPress?: (product: Product) => void;
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({
  products,
  secondary = false,
  onProductPress,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
    >
      {products.map((item, index) => {
        const isFirst = index === 0;
        const isLast = index === products.length - 1;

        return (
          <View
            key={item.id}
            style={{
              marginLeft: isFirst ? 16 : 8,
              marginRight: isLast ? 16 : 8,
            }}
          >
            {secondary ? (
              <SecondaryProductCard
                product={item}
                onPress={onProductPress ? () => onProductPress(item) : undefined}
              />
            ) : (
              <ProductCard
                product={item}
                onPress={onProductPress ? () => onProductPress(item) : undefined}
              />
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingVertical: 4,
  },
});
