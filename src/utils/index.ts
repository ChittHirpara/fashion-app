/**
 * ReWear AI - Utility Helpers
 */

import { Platform } from 'react-native';

/**
 * Returns platform-specific values cleanly
 */
export function selectPlatform<T>(ios: T, android: T, defaultVal?: T): T {
  if (Platform.OS === 'ios') return ios;
  if (Platform.OS === 'android') return android;
  return defaultVal ?? ios;
}
