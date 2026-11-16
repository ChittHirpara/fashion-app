/**
 * ReWear AI - Border Radius Tokens
 * Tailored for a balanced high-end look: not overly rounded (which feels toy-like),
 * nor harsh sharp corners. Smooth, refined curvature.
 */

export const borderRadius = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  pill: 9999,
  full: 9999,

  // Component-specific radius defaults
  button: 8,
  card: 12,
  cardLarge: 18,
  tag: 4,
  input: 8,
  modal: 20,
} as const;

export type BorderRadius = typeof borderRadius;
