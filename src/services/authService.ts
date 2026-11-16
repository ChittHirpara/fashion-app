import { apiClient } from './api';
import { API_CONFIG } from '../constants/api';
import {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  ForgotPasswordData,
  StyleProfileData,
  User,
} from '../types/auth';

/**
 * Register a new user account
 */
export async function apiRegister(data: RegisterData): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>(
    API_CONFIG.ENDPOINTS.AUTH.REGISTER,
    data
  );
  return response.data;
}

/**
 * Authenticate with email & password
 */
export async function apiLogin(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>(
    API_CONFIG.ENDPOINTS.AUTH.LOGIN,
    credentials
  );
  return response.data;
}

/**
 * Request password reset instructions
 */
export async function apiForgotPassword(
  data: ForgotPasswordData
): Promise<{ success: boolean; message: string }> {
  const response = await apiClient.post<{ success: boolean; message: string }>(
    API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD,
    data
  );
  return response.data;
}

/**
 * Fetch current authenticated user session
 */
export async function apiGetMe(): Promise<{ success: boolean; user: User }> {
  const response = await apiClient.get<{ success: boolean; user: User }>(
    API_CONFIG.ENDPOINTS.AUTH.ME
  );
  return response.data;
}

/**
 * Fetch user profile
 */
export async function apiGetProfile(): Promise<{ success: boolean; user: User }> {
  const response = await apiClient.get<{ success: boolean; user: User }>(
    API_CONFIG.ENDPOINTS.USERS.PROFILE
  );
  return response.data;
}

/**
 * Update personalized fashion profile preferences
 */
export async function apiUpdateProfile(
  data: StyleProfileData
): Promise<{ success: boolean; message?: string; user: User }> {
  const response = await apiClient.put<{
    success: boolean;
    message?: string;
    user: User;
  }>(API_CONFIG.ENDPOINTS.USERS.PROFILE, data);
  return response.data;
}
