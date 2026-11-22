// Shoplon Design System - Spacing (Preserved from Flutter constants.dart)

export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16, // Flutter defaultPadding = 16.0
  lg: 24,
  xl: 32,
  xxl: 48,

  // Semantic mappings
  defaultPadding: 16,
  cardPadding: 12,
  screenPadding: 16,
  gutter: 16,
} as const;

export type SpacingKey = keyof typeof SPACING;
