// Shoplon Design System - OnboardingIndicator (Preserved from Flutter dot_indicators.dart)

import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../../theme';

interface OnboardingIndicatorProps {
  count: number;
  activeIndex: number;
}

export const OnboardingIndicator: React.FC<OnboardingIndicatorProps> = ({
  count,
  activeIndex,
}) => {
  const { colors, radii } = useTheme();

  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => {
        const isActive = index === activeIndex;
        return (
          <View
            key={index}
            style={[
              styles.dot,
              {
                height: isActive ? 12 : 4,
                width: 4,
                borderRadius: radii.pill,
                backgroundColor: isActive
                  ? colors.primary
                  : colors.primaryLight,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    marginRight: 2,
  },
});
