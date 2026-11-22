// Shoplon Expo - ProfileMenuItem & DividerListTile Component
// Exact 1:1 migration from Flutter lib/screens/profile/views/components/profile_menu_item_list_tile.dart
// and lib/components/list_tile/divider_list_tile.dart

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { MiniRightChevron } from '../icons/CartIcons';

interface ProfileMenuItemProps {
  text: string;
  icon: React.ReactNode;
  onPress: () => void;
  trailingText?: string;
  isShowDivider?: boolean;
  isShowArrow?: boolean;
  isDestructive?: boolean;
}

export const ProfileMenuItem: React.FC<ProfileMenuItemProps> = ({
  text,
  icon,
  onPress,
  trailingText,
  isShowDivider = true,
  isShowArrow = true,
  isDestructive = false,
}) => {
  const { colors, isDark } = useTheme();

  const dividerColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9';
  const textColor = isDestructive
    ? isDark ? '#FF6B6B' : '#EA5B5B'
    : colors.text;

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={styles.itemRow}
      >
        {/* Leading SVG Icon (width 24, height 24) */}
        <View style={styles.leadingContainer}>
          {icon}
        </View>

        {/* Title */}
        <AppText style={[styles.titleText, { color: textColor }]}>
          {text}
        </AppText>

        {/* Trailing Text & Arrow */}
        <View style={styles.trailingContainer}>
          {trailingText && (
            <AppText
              style={[
                styles.trailingText,
                { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
              ]}
            >
              {trailingText}
            </AppText>
          )}

          {isShowArrow && (
            <MiniRightChevron
              size={20}
              color={isDark ? 'rgba(255, 255, 255, 0.35)' : '#A2A2A5'}
            />
          )}
        </View>
      </TouchableOpacity>

      {/* Divider */}
      {isShowDivider && (
        <View
          style={[
            styles.divider,
            { backgroundColor: dividerColor },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  leadingContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  titleText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  trailingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trailingText: {
    fontSize: 13,
    fontWeight: '500',
    marginRight: 4,
  },
  divider: {
    height: 1,
    marginLeft: 40, // Offset past the leading icon
  },
});
