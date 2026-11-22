// Shoplon Design System - AppText

import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet, TextStyle } from 'react-native';
import { useTheme } from '../theme';

export interface AppTextProps extends RNTextProps {
  variant?:
    | 'displayLarge'
    | 'displayMedium'
    | 'pageTitle'
    | 'pageSubtitle'
    | 'sectionHeading'
    | 'bodyLarge'
    | 'bodyMedium'
    | 'bodySmall'
    | 'caption'
    | 'button'
    | 'buttonSmall'
    | 'inputLabel'
    | 'inputText'
    | 'priceRegular'
    | 'priceDiscounted'
    | 'priceLarge';
  color?: string;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export const AppText: React.FC<AppTextProps> = ({
  variant = 'bodyMedium',
  color,
  align,
  style,
  children,
  ...props
}) => {
  const { colors, typography } = useTheme();

  const variantStyle = typography[variant] || typography.bodyMedium;

  // Resolve default text color per variant
  const defaultColor =
    variant === 'caption' || variant === 'pageSubtitle'
      ? colors.textMuted
      : variant === 'priceDiscounted'
      ? colors.priceDiscount
      : variant === 'priceRegular'
      ? colors.priceRegular
      : colors.text;

  const combinedStyle: TextStyle = {
    ...variantStyle,
    color: color || defaultColor,
    ...(align ? { textAlign: align } : {}),
    ...(StyleSheet.flatten(style) || {}),
  };

  return (
    <RNText style={combinedStyle} {...props}>
      {children}
    </RNText>
  );
};
