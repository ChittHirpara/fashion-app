// Shoplon Design System - Animation Durations (Preserved from Flutter constants.dart)

export const ANIMATIONS = {
  instant: 0,
  fast: 150,
  default: 300, // Flutter defaultDuration = Duration(milliseconds: 300)
  medium: 400,
  slow: 600,
} as const;

export type AnimationKey = keyof typeof ANIMATIONS;
