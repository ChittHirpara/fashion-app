// Shoplon Design System - AuthIllustration (Preserved from Flutter LoginScreen & SignUpScreen)

import React from 'react';
import { View, Image, StyleSheet, Dimensions, ImageSourcePropType } from 'react-native';
import { useTheme } from '../../theme';
import { AUTH_IMAGES } from '../../assets';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AuthIllustrationProps {
  type: 'login' | 'signUp';
  heightPercentage?: number;
}

export const AuthIllustration: React.FC<AuthIllustrationProps> = ({
  type,
  heightPercentage = 0.35,
}) => {
  const { isDark } = useTheme();

  const source: ImageSourcePropType =
    type === 'login'
      ? isDark
        ? AUTH_IMAGES.login.dark
        : AUTH_IMAGES.login.light
      : isDark
      ? AUTH_IMAGES.signUp.dark
      : AUTH_IMAGES.signUp.light;

  const height = SCREEN_HEIGHT * heightPercentage;

  return (
    <View style={[styles.container, { height }]}>
      <Image source={source} style={styles.image} resizeMode="cover" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
