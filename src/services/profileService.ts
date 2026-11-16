import { apiClient } from './api';
import { API_CONFIG } from '../constants/api';
import { User, StyleProfileData } from '../types/auth';

/**
 * Fetch full user profile & style preferences
 */
export async function apiGetUserProfile(): Promise<{
  success: boolean;
  user: User;
}> {
  const response = await apiClient.get<{
    success: boolean;
    user: User;
  }>(API_CONFIG.ENDPOINTS.USERS.PROFILE);
  return response.data;
}

/**
 * Update fashion style preferences (styles, colors, occasions, department)
 */
export async function apiUpdateUserFashionPreferences(
  preferences: Partial<StyleProfileData> & {
    fullName?: string;
    profileImage?: string;
  }
): Promise<{
  success: boolean;
  message: string;
  user: User;
}> {
  const response = await apiClient.put<{
    success: boolean;
    message: string;
    user: User;
  }>(API_CONFIG.ENDPOINTS.USERS.PROFILE, preferences);
  return response.data;
}

/**
 * Update basic profile information (Full Name, Profile Avatar URL)
 */
export async function apiUpdateAuthProfile(params: {
  fullName?: string;
  profileImage?: string;
}): Promise<{
  success: boolean;
  message: string;
  user: User;
}> {
  const response = await apiClient.put<{
    success: boolean;
    message: string;
    user: User;
  }>(API_CONFIG.ENDPOINTS.AUTH_SETTINGS.UPDATE_PROFILE, params);
  return response.data;
}

/**
 * Change account password with verification of current password
 */
export async function apiChangePassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  const response = await apiClient.put<{
    success: boolean;
    message: string;
  }>(API_CONFIG.ENDPOINTS.AUTH_SETTINGS.CHANGE_PASSWORD, {
    currentPassword,
    newPassword,
  });
  return response.data;
}

/**
 * Permanently delete user account and cascade clean all wardrobe data
 */
export async function apiDeleteAccount(
  password: string
): Promise<{ success: boolean; message: string }> {
  const response = await apiClient.delete<{
    success: boolean;
    message: string;
  }>(API_CONFIG.ENDPOINTS.AUTH_SETTINGS.DELETE_ACCOUNT, {
    data: { password },
  });
  return response.data;
}
