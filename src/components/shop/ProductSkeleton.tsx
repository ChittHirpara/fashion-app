import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - spacing.lg * 2 - spacing.md) / 2;

export const ProductSkeleton: React.FC = () => {
  return (
    <View style={styles.cardContainer}>
      <View style={styles.imagePlaceholder} />
      <View style={styles.infoContainer}>
        <View style={styles.collectionLine} />
        <View style={styles.titleLine} />
        <View style={styles.priceLine} />
      </View>
    </View>
  );
};

export const ProductSkeletonGrid: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  cardContainer: {
    width: CARD_WIDTH,
    marginBottom: spacing.lg,
  },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: '#EFEFEF',
    borderRadius: 2,
    marginBottom: spacing.xs,
  },
  infoContainer: {
    paddingTop: 6,
    gap: 6,
  },
  collectionLine: {
    width: '45%',
    height: 9,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
  },
  titleLine: {
    width: '85%',
    height: 14,
    backgroundColor: '#EAEAEA',
    borderRadius: 2,
  },
  priceLine: {
    width: '35%',
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
  },
});
