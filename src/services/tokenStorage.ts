import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const AUTH_TOKEN_KEY = 'rewear_ai_auth_jwt_token_secure';
const USER_DATA_KEY = 'rewear_ai_user_data_secure';

// Memory fallback for web environment where SecureStore is not natively supported
const memoryStorage: Record<string, string> = {};

export async function saveAuthToken(token: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(AUTH_TOKEN_KEY, token);
      } catch {
        memoryStorage[AUTH_TOKEN_KEY] = token;
      }
      return;
    }

    await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
  } catch (error) {
    console.warn('[SecureStore] Error saving auth token:', error);
  }
}

export async function getAuthToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      try {
        return localStorage.getItem(AUTH_TOKEN_KEY) || memoryStorage[AUTH_TOKEN_KEY] || null;
      } catch {
        return memoryStorage[AUTH_TOKEN_KEY] || null;
      }
    }

    return await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
  } catch (error) {
    console.warn('[SecureStore] Error reading auth token:', error);
    return null;
  }
}

export async function removeAuthToken(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(AUTH_TOKEN_KEY);
      } catch {
        delete memoryStorage[AUTH_TOKEN_KEY];
      }
      return;
    }

    await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
  } catch (error) {
    console.warn('[SecureStore] Error removing auth token:', error);
  }
}

export async function saveUserData(userData: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(USER_DATA_KEY, userData);
      } catch {
        memoryStorage[USER_DATA_KEY] = userData;
      }
      return;
    }

    await SecureStore.setItemAsync(USER_DATA_KEY, userData);
  } catch (error) {
    console.warn('[SecureStore] Error saving user data:', error);
  }
}

export async function getUserData(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      try {
        return localStorage.getItem(USER_DATA_KEY) || memoryStorage[USER_DATA_KEY] || null;
      } catch {
        return memoryStorage[USER_DATA_KEY] || null;
      }
    }

    return await SecureStore.getItemAsync(USER_DATA_KEY);
  } catch (error) {
    console.warn('[SecureStore] Error reading user data:', error);
    return null;
  }
}

export async function removeUserData(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(USER_DATA_KEY);
      } catch {
        delete memoryStorage[USER_DATA_KEY];
      }
      return;
    }

    await SecureStore.deleteItemAsync(USER_DATA_KEY);
  } catch (error) {
    console.warn('[SecureStore] Error removing user data:', error);
  }
}

export async function clearAllAuthData(): Promise<void> {
  await Promise.all([removeAuthToken(), removeUserData()]);
}
