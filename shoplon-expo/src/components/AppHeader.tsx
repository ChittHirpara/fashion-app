// Shoplon Design System - AppHeader (Preserved from Flutter theme_data.dart AppBarTheme)

import React from 'react';
import { View, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { AppText } from './AppText';

export interface AppHeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightActions?: React.ReactNode;
  leftAction?: React.ReactNode;
  centerComponent?: React.ReactNode;
  style?: ViewStyle;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  showBack = false,
  onBack,
  rightActions,
  leftAction,
  centerComponent,
  style,
}) => {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          backgroundColor: colors.background,
          borderBottomColor: colors.borderLight,
        },
        style,
      ]}
    >
      <View style={styles.headerBar}>
        {/* Left Action / Back Button */}
        <View style={styles.leftContainer}>
          {showBack ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onBack}
              style={styles.backButton}
              accessibilityLabel="Back"
            >
              <AppText variant="pageTitle" color={colors.icon}>
                ←
              </AppText>
            </TouchableOpacity>
          ) : (
            leftAction
          )}
        </View>

        {/* Center Title or Component */}
        <View style={styles.centerContainer}>
          {centerComponent ? (
            centerComponent
          ) : title ? (
            <AppText
              variant="pageTitle"
              numberOfLines={1}
              style={styles.titleText}
            >
              {title}
            </AppText>
          ) : null}
        </View>

        {/* Right Actions */}
        <View style={styles.rightContainer}>{rightActions}</View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderBottomWidth: 1,
  },
  headerBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  leftContainer: {
    minWidth: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  rightContainer: {
    minWidth: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  backButton: {
    padding: 6,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
