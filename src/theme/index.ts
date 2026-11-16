/**
 * ReWear AI - Unified Design System Theme
 */

import { colors, Colors } from './colors';
import {
  typography,
  Typography,
  fonts,
  fontSizes,
  lineHeights,
  letterSpacing,
} from './typography';
import { spacing, Spacing } from './spacing';
import { borderRadius, BorderRadius } from './borderRadius';
import { shadows, Shadows, ShadowStyle } from './shadows';
import { layout, Layout } from './layout';

export const theme = {
  colors,
  typography,
  fonts,
  fontSizes,
  lineHeights,
  letterSpacing,
  spacing,
  borderRadius,
  shadows,
  layout,
} as const;

export type Theme = typeof theme;

export {
  colors,
  typography,
  fonts,
  fontSizes,
  lineHeights,
  letterSpacing,
  spacing,
  borderRadius,
  shadows,
  layout,
};

export type {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
  ShadowStyle,
  Layout,
};
