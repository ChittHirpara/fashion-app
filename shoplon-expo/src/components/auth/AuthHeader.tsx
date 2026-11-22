// Shoplon Design System - AuthHeader

import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { ArrowLeftIcon } from '../icons/AuthIcons';

interface AuthHeaderProps {
  title?: string;
  onBack: () => void;
  rightAction?: React.ReactNode;
}

export const AuthHeader: React.FC<AuthHeaderProps> = ({
  title,
  onBack,
  rightAction,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onBack}
        style={styles.backButton}
        accessibilityLabel="Go back"
      >
        <ArrowLeftIcon size={24} color={colors.icon} />
      </TouchableOpacity>

      {title ? (
        <View style={styles.titleContainer}>
          <AppText variant="pageTitle" numberOfLines={1}>
            {title}
          </AppText>
        </View>
      ) : (
        <View style={styles.spacer} />
      )}

      <View style={styles.rightSlot}>{rightAction}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backButton: {
    padding: 6,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  spacer: {
    flex: 1,
  },
  rightSlot: {
    minWidth: 36,
    alignItems: 'flex-end',
  },
});
