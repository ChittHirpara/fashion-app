// Shoplon Design System - AppEmptyState

import React from 'react';
import { View, Image, StyleSheet, ViewStyle, ImageSourcePropType } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { AppButton } from './AppButton';
import { ILLUSTRATIONS } from '../assets';

export interface AppEmptyStateProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  imageSource?: ImageSourcePropType;
  style?: ViewStyle;
}

export const AppEmptyState: React.FC<AppEmptyStateProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
  imageSource,
  style,
}) => {
  const { colors, isDark } = useTheme();

  const source =
    imageSource ||
    (isDark ? ILLUSTRATIONS.emptyState.dark : ILLUSTRATIONS.emptyState.light);

  return (
    <View style={[styles.container, style]}>
      <Image
        source={source}
        style={styles.image}
        resizeMode="contain"
      />
      <AppText variant="pageTitle" align="center" style={styles.title}>
        {title}
      </AppText>
      {subtitle ? (
        <AppText
          variant="bodyMedium"
          color={colors.textSecondary}
          align="center"
          style={styles.subtitle}
        >
          {subtitle}
        </AppText>
      ) : null}
      {actionLabel && onAction && (
        <View style={styles.buttonContainer}>
          <AppButton
            title={actionLabel}
            onPress={onAction}
            variant="elevated"
            size="md"
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  image: {
    width: 220,
    height: 180,
    marginBottom: 20,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    maxWidth: 280,
    marginBottom: 24,
  },
  buttonContainer: {
    minWidth: 160,
  },
});
