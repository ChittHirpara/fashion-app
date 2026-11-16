import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fonts, fontSizes, letterSpacing, lineHeights } from '../../theme';

export interface SectionHeaderProps {
  title: string;
  overline?: string;
  subtitle?: string;
  actionText?: string;
  onActionPress?: () => void;
  align?: 'left' | 'center' | 'right';
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  overlineStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  overline,
  subtitle,
  actionText,
  onActionPress,
  align = 'left',
  style,
  titleStyle,
  overlineStyle,
  subtitleStyle,
}) => {
  const isCentered = align === 'center';

  return (
    <View style={[styles.container, isCentered && styles.centered, style]}>
      <View style={[styles.textGroup, isCentered && styles.textGroupCentered]}>
        {overline && (
          <Text style={[styles.overline, isCentered && styles.textCenter, overlineStyle]}>
            {overline}
          </Text>
        )}
        <Text style={[styles.title, isCentered && styles.textCenter, titleStyle]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.subtitle, isCentered && styles.textCenter, subtitleStyle]}>
            {subtitle}
          </Text>
        )}
      </View>

      {actionText && onActionPress && !isCentered && (
        <Pressable
          onPress={onActionPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => [
            styles.actionButton,
            { opacity: pressed ? 0.6 : 1 },
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.actionText}>{actionText}</Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  centered: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    flex: 1,
    marginRight: 12,
  },
  textGroupCentered: {
    alignItems: 'center',
    marginRight: 0,
  },
  overline: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    lineHeight: lineHeights.overline,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h2,
    lineHeight: lineHeights.h2,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
  },
  subtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.bodySmall,
    color: colors.secondaryText,
    marginTop: 4,
  },
  textCenter: {
    textAlign: 'center',
  },
  actionButton: {
    paddingVertical: 4,
  },
  actionText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
    textTransform: 'uppercase',
  },
});
