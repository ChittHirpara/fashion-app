import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { colors, borderRadius, shadows, spacing } from '../../theme';

export interface PremiumCardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'tinted' | 'flat';
  onPress?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const PremiumCard: React.FC<PremiumCardProps> = ({
  children,
  variant = 'elevated',
  onPress,
  padding = 'md',
  style,
  testID,
}) => {
  const getPadding = () => {
    switch (padding) {
      case 'none':
        return 0;
      case 'sm':
        return spacing.md;
      case 'lg':
        return spacing.xl;
      case 'md':
      default:
        return spacing.cardPadding;
    }
  };

  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'tinted':
        return {
          backgroundColor: colors.secondaryBackground,
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'flat':
        return {
          backgroundColor: colors.white,
          borderWidth: 1,
          borderColor: colors.borderSubtle,
        };
      case 'elevated':
      default:
        return {
          backgroundColor: colors.white,
          borderWidth: 1,
          borderColor: colors.border,
          ...(shadows.soft as ViewStyle),
        };
    }
  };

  const cardStyle: ViewStyle[] = [
    styles.card,
    getVariantStyles(),
    { padding: getPadding() },
  ];

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        style={({ pressed }) => [
          ...cardStyle,
          {
            opacity: pressed ? 0.92 : 1,
            transform: [{ scale: pressed ? 0.99 : 1 }],
          },
          style,
        ]}
        accessibilityRole="button"
      >
        {children}
      </Pressable>
    );
  }

  return <View testID={testID} style={[...cardStyle, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.card,
    overflow: 'hidden',
  },
});
