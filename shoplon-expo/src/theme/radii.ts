// Shoplon Design System - Border Radii (Preserved from Flutter constants.dart)

export const RADII = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12, // Flutter defaultBorderRadious = 12.0
  lg: 16,
  xl: 24,
  full: 9999,

  // Semantic
  defaultBorderRadius: 12,
  button: 12,
  card: 12,
  input: 12,
  pill: 9999,
  badge: 6,
} as const;

export type RadiiKey = keyof typeof RADII;
