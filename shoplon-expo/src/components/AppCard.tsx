// Shoplon Design System - AppCard

import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export interface AppCardProps {
  children: React.ReactNode;
  variant?: 'outlined' | 'elevated' | 'flat';
  onPress?: () => void;
  style?: ViewStyle;
  padding?: number;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  variant = 'outlined',
  onPress,
  style,
  padding,
}) => {
  const { colors, radii, spacing } = useTheme();

  const cardPadding = padding !== undefined ? padding : spacing.cardPadding;

  const variantStyle: ViewStyle =
    variant === 'outlined'
      ? {
          borderWidth: 1.5,
          borderColor: colors.border,
          backgroundColor: colors.card,
        }
      : variant === 'elevated'
      ? {
          backgroundColor: colors.card,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 3,
        }
      : {
          backgroundColor: colors.surface,
        };

  const combinedStyle: ViewStyle = {
    borderRadius: radii.card,
    padding: cardPadding,
    ...variantStyle,
    ...style,
  };

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        style={combinedStyle}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={combinedStyle}>{children}</View>;
};
