import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fonts, fontSizes, letterSpacing, borderRadius, layout } from '../../theme';

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'accent' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  fullWidth = true,
  style,
  textStyle,
  testID,
}) => {
  const getBackgroundColor = (pressed: boolean) => {
    if (disabled) return colors.border;
    switch (variant) {
      case 'accent':
        return pressed ? colors.accentDark : colors.accent;
      case 'dark':
        return pressed ? '#000000' : colors.primaryTextDark;
      case 'primary':
      default:
        return pressed ? '#1E1D19' : colors.primaryText;
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.secondaryText;
    return colors.white;
  };

  const getHeight = () => {
    switch (size) {
      case 'sm':
        return layout.buttonHeight.sm;
      case 'lg':
        return layout.buttonHeight.lg;
      case 'md':
      default:
        return layout.buttonHeight.md;
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'sm':
        return fontSizes.caption;
      case 'lg':
        return fontSizes.body;
      case 'md':
      default:
        return fontSizes.bodySmall;
    }
  };

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: getBackgroundColor(pressed),
          height: getHeight(),
          width: fullWidth ? '100%' : undefined,
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
          <Text
            style={[
              styles.text,
              {
                color: getTextColor(),
                fontSize: getFontSize(),
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fonts.sans.bold,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
