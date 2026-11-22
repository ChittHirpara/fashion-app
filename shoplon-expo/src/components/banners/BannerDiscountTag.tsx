// Shoplon Expo - Replicated BannerDiscountTag (Ribbon discount badge)
// Source: Flutter lib/components/Banner/banner_discount_tag.dart

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { DiscountTagSvg } from '../icons/HomeIcons';
import { AppText } from '../AppText';

interface BannerDiscountTagProps {
  percentage: number;
  width?: number;
  height?: number;
  fontSize?: number;
}

export const BannerDiscountTag: React.FC<BannerDiscountTagProps> = ({
  percentage,
  width = 36,
  height = 60,
  fontSize = 10,
}) => {
  return (
    <View style={[styles.container, { width, height }]}>
      <DiscountTagSvg width={width} height={height} color="#FFFFFF" opacity={0.8} />
      <View style={styles.textOverlay}>
        <AppText
          style={[styles.discountText, { fontSize, lineHeight: fontSize * 1.2 }]}
        >
          {`${percentage}%\noff`}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textOverlay: {
    position: 'absolute',
    top: 6,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountText: {
    fontFamily: 'GrandisExtended-Bold',
    fontWeight: '700',
    color: 'rgba(0, 0, 0, 0.65)',
    textAlign: 'center',
  },
});
