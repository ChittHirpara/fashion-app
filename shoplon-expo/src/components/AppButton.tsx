// Shoplon Design System - AppButton (Preserved from Flutter button_theme.dart)

import React from 'react';
import {
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'elevated' | 'outlined' | 'text';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'elevated',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = true,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
}) => {
  const { colors, radii, spacing } = useTheme();

  // Size specifications
  const height = size === 'sm' ? 36 : size === 'lg' ? 54 : 48;
  const paddingHorizontal = size === 'sm' ? spacing.sm : spacing.md;
  const textVariant = size === 'sm' ? 'buttonSmall' : 'button';

  // Variant styles
  let backgroundColor = 'transparent';
  let borderColor = 'transparent';
  let borderWidth = 0;
  let textColor = colors.primary;

  if (variant === 'elevated') {
    backgroundColor = disabled ? colors.border : colors.primary;
    textColor = colors.background;
  } else if (variant === 'outlined') {
    backgroundColor = 'transparent';
    borderColor = disabled ? colors.borderLight : colors.border;
    borderWidth = 1.5;
    textColor = disabled ? colors.textMuted : colors.text;
  } else if (variant === 'text') {
    backgroundColor = 'transparent';
    textColor = disabled ? colors.textMuted : colors.primary;
  }

  const containerStyle: ViewStyle = {
    height,
    paddingHorizontal,
    borderRadius: radii.button,
    backgroundColor,
    borderColor,
    borderWidth,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    opacity: disabled ? 0.6 : 1,
    alignSelf: fullWidth ? 'stretch' : 'flex-start',
    ...style,
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={containerStyle}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'elevated' ? colors.background : colors.primary}
        />
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
          <AppText
            variant={textVariant}
            color={textColor}
            style={[styles.buttonLabel, textStyle]}
          >
            {title}
          </AppText>
          {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
