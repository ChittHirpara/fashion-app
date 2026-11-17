/**
 * ReWear AI - Authentication and Profile Types
 */

export interface User {
  _id: string;
  fullName: string;
  email: string;
  profileImage?: string;
  role?: 'customer' | 'admin';
  stylePreferences: string[];
  favoriteColors: string[];
  preferredCategories: string[];
  preferredOccasions: string[];
  fashionPreferences: 'Men' | 'Women' | 'Unisex' | '';
  styleProfileCompleted: boolean;
  onboardingCompleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface StyleProfileData {
  stylePreferences?: string[];
  favoriteColors?: string[];
  preferredCategories?: string[];
  preferredOccasions?: string[];
  fashionPreferences?: 'Men' | 'Women' | 'Unisex' | '';
  fullName?: string;
}
