import { Platform } from 'react-native';

/**
 * ReWear AI - API Configuration
 * Supports environment variables, Android emulators, iOS simulators, and physical devices.
 */

const getDevApiBaseUrl = (): string => {
  // If explicitly configured via EXPO_PUBLIC_API_URL environment variable (stripping any trailing slash)
  if (process.env.EXPO_PUBLIC_API_URL) {
    let url = process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
    // If running on web or non-android device and url contains Android emulator 10.0.2.2, resolve to localhost
    if (Platform.OS !== 'android' && url.includes('10.0.2.2')) {
      url = url.replace('10.0.2.2', 'localhost');
    }
    return url;
  }

  // Android Emulator uses 10.0.2.2 to reach the host machine's localhost
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  // iOS simulator and Web default to localhost
  return 'http://localhost:5000/api';
};

export const API_CONFIG = {
  BASE_URL: getDevApiBaseUrl(),
  TIMEOUT_MS: 30000, // 30s timeout for AI analysis & image uploads
  ENDPOINTS: {
    AUTH: {
      REGISTER: '/auth/register',
      LOGIN: '/auth/login',
      FORGOT_PASSWORD: '/auth/forgot-password',
      ME: '/auth/me',
    },
    USERS: {
      PROFILE: '/users/profile',
    },
    WARDROBE: {
      BASE: '/wardrobe',
      ANALYZE: '/wardrobe/analyze',
      ITEM: (id: string) => `/wardrobe/${id}`,
      FAVORITE: (id: string) => `/wardrobe/${id}/favorite`,
      WEAR: (id: string) => `/wardrobe/${id}/wear`,
    },
    OUTFITS: {
      BASE: '/outfits',
      GENERATE: '/outfits/generate',
      ITEM: (id: string) => `/outfits/${id}`,
      FAVORITE: (id: string) => `/outfits/${id}/favorite`,
      WEAR: (id: string) => `/outfits/${id}/wear`,
    },
    STYLIST: {
      CHAT: '/stylist/chat',
      CONVERSATIONS: '/stylist/conversations',
      CONVERSATION: (id: string) => `/stylist/conversations/${id}`,
    },
    PLANNER: {
      BASE: '/planner',
      ITEM: (id: string) => `/planner/${id}`,
      STATUS: (id: string) => `/planner/${id}/status`,
      HISTORY: '/planner/history',
    },
    WEATHER: {
      CURRENT: '/weather/current',
      FORECAST: '/weather/forecast',
      SEARCH: '/weather/search',
      RECOMMENDATIONS: '/outfits/weather-recommendations',
      SUITABILITY: '/weather/suitability-check',
    },
    ANALYTICS: {
      OVERVIEW: '/analytics/overview',
      CATEGORIES: '/analytics/categories',
      MOST_WORN: '/analytics/most-worn',
      LEAST_WORN: '/analytics/least-worn',
      MONTHLY_ACTIVITY: '/analytics/monthly-activity',
    },
    AUTH_SETTINGS: {
      CHANGE_PASSWORD: '/auth/change-password',
      UPDATE_PROFILE: '/auth/profile',
      DELETE_ACCOUNT: '/auth/account',
    },
  },
} as const;
