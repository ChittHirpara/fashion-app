/**
 * ReWear AI - Shadow Tokens
 * Multi-platform luxury shadows. Soft diffuse ambient occlusions for iOS,
 * coupled with subtle elevation for Android.
 */

import { Platform, ViewStyle } from 'react-native';

export interface ShadowStyle {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
}

const SHADOW_COLOR = '#292722';
const ACCENT_SHADOW_COLOR = '#B49A7A';

export const shadows: Record<string, ShadowStyle | ViewStyle> = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  subtle: {
    shadowColor: SHADOW_COLOR,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: Platform.select({ ios: 0.04, default: 0.04 }),
    shadowRadius: 3,
    elevation: 1,
  },
  soft: {
    shadowColor: SHADOW_COLOR,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: Platform.select({ ios: 0.06, default: 0.06 }),
    shadowRadius: 6,
    elevation: 2,
  },
  medium: {
    shadowColor: SHADOW_COLOR,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: Platform.select({ ios: 0.08, default: 0.08 }),
    shadowRadius: 12,
    elevation: 4,
  },
  elevated: {
    shadowColor: SHADOW_COLOR,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: Platform.select({ ios: 0.12, default: 0.12 }),
    shadowRadius: 20,
    elevation: 8,
  },
  accent: {
    shadowColor: ACCENT_SHADOW_COLOR,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: Platform.select({ ios: 0.22, default: 0.22 }),
    shadowRadius: 14,
    elevation: 4,
  },
} as const;

export type Shadows = typeof shadows;
