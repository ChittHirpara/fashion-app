// Shoplon Design System - DiscountTag (Preserved from Flutter banner_discount_tag.dart)

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

export interface DiscountTagProps {
  percentage: number;
  size?: 'sm' | 'md';
  backgroundColor?: string;
  style?: ViewStyle;
}

export const DiscountTag: React.FC<DiscountTagProps> = ({
  percentage,
  size = 'md',
  backgroundColor,
  style,
}) => {
  const { colors, radii } = useTheme();

  const height = size === 'sm' ? 16 : 20;
  const paddingHorizontal = size === 'sm' ? 4 : 6;
  const fontSize = size === 'sm' ? 9 : 10;

  return (
    <View
      style={[
        styles.tag,
        {
          height,
          paddingHorizontal,
          backgroundColor: backgroundColor || colors.error,
          borderRadius: radii.badge,
        },
        style,
      ]}
    >
      <AppText
        variant="caption"
        color="#FFFFFF"
        style={[styles.text, { fontSize }]}
      >
        -{percentage}%
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  tag: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
