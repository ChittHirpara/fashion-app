/**
 * ReWear AI - Spacing Tokens
 * 8-point spatial rhythm with micro 2/4pt accents for high-precision editorial alignment.
 */

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
  massive: 64,

  // Layout-specific spacing
  screenPadding: 20,
  screenPaddingHorizontal: 20,
  cardPadding: 18,
  cardGap: 14,
  sectionGap: 28,
  bottomBarHeight: 64,
  headerHeight: 56,
} as const;

export type Spacing = typeof spacing;
