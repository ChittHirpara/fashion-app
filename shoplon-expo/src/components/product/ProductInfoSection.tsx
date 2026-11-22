// Shoplon Expo - Replicated ProductInfoSection
// Source: Flutter lib/screens/product/views/components/product_info.dart

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { StarFilledIcon } from '../icons/ProductIcons';
import { ProductAvailabilityTag } from './ProductAvailabilityTag';

interface ProductInfoSectionProps {
  brand: string;
  title: string;
  description: string;
  rating?: number;
  numOfReviews?: number;
  isAvailable?: boolean;
}

export const ProductInfoSection: React.FC<ProductInfoSectionProps> = ({
  brand,
  title,
  description,
  rating = 4.4,
  numOfReviews = 126,
  isAvailable = true,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      {/* Brand in uppercase */}
      <AppText
        style={[
          styles.brandText,
          { color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#737378' },
        ]}
      >
        {brand.toUpperCase()}
      </AppText>

      {/* Product Title */}
      <AppText style={[styles.titleText, { color: colors.text }]}>
        {title}
      </AppText>

      {/* Availability Tag & Rating Row */}
      <View style={styles.statusRow}>
        <ProductAvailabilityTag isAvailable={isAvailable} />
        <View style={styles.spacer} />
        <View style={styles.ratingBox}>
          <StarFilledIcon size={16} />
          <AppText style={[styles.ratingScore, { color: colors.text }]}>
            {` ${rating} `}
          </AppText>
          <AppText
            style={[
              styles.reviewCount,
              { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
            ]}
          >
            {`(${numOfReviews} Reviews)`}
          </AppText>
        </View>
      </View>

      {/* Product Info Heading & Description */}
      <AppText style={[styles.infoHeading, { color: colors.text }]}>
        Product info
      </AppText>

      <AppText
        style={[
          styles.descriptionText,
          { color: isDark ? 'rgba(255, 255, 255, 0.8)' : '#45454B' },
        ]}
      >
        {description}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  brandText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  titleText: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  spacer: {
    flex: 1,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingScore: {
    fontSize: 13,
    fontWeight: '600',
  },
  reviewCount: {
    fontSize: 12,
  },
  infoHeading: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  descriptionText: {
    fontSize: 13,
    lineHeight: 20,
  },
});
