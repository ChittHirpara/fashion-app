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

export interface SecondaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'outline' | 'ghost' | 'soft';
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

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  title,
  onPress,
  variant = 'outline',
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
    if (disabled) return 'transparent';
    switch (variant) {
      case 'ghost':
        return pressed ? 'rgba(41, 39, 34, 0.05)' : 'transparent';
      case 'soft':
        return pressed ? colors.border : colors.secondaryBackground;
      case 'outline':
      default:
        return pressed ? 'rgba(180, 154, 122, 0.08)' : 'transparent';
    }
  };

  const getBorderColor = () => {
    if (disabled) return colors.borderSubtle;
    switch (variant) {
      case 'ghost':
        return 'transparent';
      case 'soft':
        return colors.border;
      case 'outline':
      default:
        return colors.borderStrong;
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.tertiaryText;
    return colors.primaryText;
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
          borderColor: getBorderColor(),
          borderWidth: variant === 'ghost' ? 0 : 1,
          height: getHeight(),
          width: fullWidth ? '100%' : undefined,
          opacity: disabled ? 0.5 : 1,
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
    paddingHorizontal: 18,
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fonts.sans.medium,
    letterSpacing: letterSpacing.wide,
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
