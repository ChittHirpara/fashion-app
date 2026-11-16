/**
 * ReWear AI - Layout Dimensions
 */

import { Dimensions } from 'react-native';

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
const { width: screenWidth, height: screenHeight } = Dimensions.get('screen');

export const layout = {
  window: {
    width: windowWidth,
    height: windowHeight,
  },
  screen: {
    width: screenWidth,
    height: screenHeight,
  },
  headerHeight: 56,
  bottomTabBarHeight: 64,
  maxContentWidth: 460, // Maximum width for tablets / web alignment

  buttonHeight: {
    sm: 36,
    md: 46,
    lg: 54,
  },

  iconSize: {
    xs: 14,
    sm: 18,
    md: 22,
    lg: 26,
    xl: 32,
  },

  avatarSize: {
    sm: 32,
    md: 44,
    lg: 64,
    xl: 88,
  },
} as const;

export type Layout = typeof layout;
