import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fonts, borderRadius, layout, shadows } from '../../theme';

export interface CustomIconButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  variant?: 'outline' | 'filled' | 'tinted' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'rounded';
  disabled?: boolean;
  badge?: number | string | boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const CustomIconButton: React.FC<CustomIconButtonProps> = ({
  icon,
  onPress,
  variant = 'outline',
  size = 'md',
  shape = 'circle',
  disabled = false,
  badge,
  accessibilityLabel,
  style,
  testID,
}) => {
  const getDimensions = () => {
    switch (size) {
      case 'sm':
        return 34;
      case 'lg':
        return 50;
      case 'md':
      default:
        return 42;
    }
  };

  const dim = getDimensions();

  const getBorderRadius = () => {
    if (shape === 'circle') return dim / 2;
    return borderRadius.md;
  };

  const getBackgroundColor = (pressed: boolean) => {
    if (disabled) return colors.borderSubtle;
    switch (variant) {
      case 'filled':
        return pressed ? '#1A1816' : colors.primaryText;
      case 'tinted':
        return pressed ? colors.border : colors.secondaryBackground;
      case 'ghost':
        return pressed ? 'rgba(41, 39, 34, 0.06)' : 'transparent';
      case 'outline':
      default:
        return pressed ? 'rgba(180, 154, 122, 0.08)' : colors.white;
    }
  };

  const getBorderColor = () => {
    if (disabled) return colors.borderSubtle;
    switch (variant) {
      case 'outline':
        return colors.border;
      case 'filled':
      case 'ghost':
      case 'tinted':
      default:
        return 'transparent';
    }
  };

  const renderBadge = () => {
    if (!badge) return null;

    if (typeof badge === 'boolean') {
      return <View style={styles.badgeDot} />;
    }

    return (
      <View style={styles.badgeNumber}>
        <Text style={styles.badgeText}>{badge}</Text>
      </View>
    );
  };

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          width: dim,
          height: dim,
          borderRadius: getBorderRadius(),
          backgroundColor: getBackgroundColor(pressed),
          borderColor: getBorderColor(),
          borderWidth: variant === 'outline' ? 1 : 0,
          opacity: disabled ? 0.45 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
        variant === 'outline' && (shadows.subtle as ViewStyle),
        style,
      ]}
    >
      {icon}
      {renderBadge()}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  badgeNumber: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
    textAlign: 'center',
  },
});
