// Shoplon Design System - AppError

import React from 'react';
import { View, Image, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { AppButton } from './AppButton';
import { ILLUSTRATIONS } from '../assets';

export interface AppErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  style?: ViewStyle;
}

export const AppError: React.FC<AppErrorProps> = ({
  title = 'Something Went Wrong',
  message = 'We encountered an unexpected error. Please check your connection and try again.',
  onRetry,
  retryLabel = 'Try Again',
  style,
}) => {
  const { colors, isDark } = useTheme();

  const illustration = isDark
    ? ILLUSTRATIONS.failed.dark
    : ILLUSTRATIONS.failed.light;

  return (
    <View style={[styles.container, style]}>
      <Image
        source={illustration}
        style={styles.image}
        resizeMode="contain"
      />
      <AppText variant="pageTitle" align="center" style={styles.title}>
        {title}
      </AppText>
      <AppText
        variant="bodyMedium"
        color={colors.textSecondary}
        align="center"
        style={styles.message}
      >
        {message}
      </AppText>
      {onRetry && (
        <View style={styles.buttonContainer}>
          <AppButton
            title={retryLabel}
            onPress={onRetry}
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
  message: {
    maxWidth: 280,
    marginBottom: 24,
  },
  buttonContainer: {
    width: 180,
  },
});
