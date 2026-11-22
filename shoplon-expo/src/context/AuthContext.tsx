// Shoplon Expo - Authentication & Onboarding State Context

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  email: string;
  name?: string;
}

interface AuthContextType {
  isReady: boolean;
  isOnboarded: boolean;
  isAuthenticated: boolean;
  user: User | null;
  completeOnboarding: () => Promise<void>;
  login: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  resetOnboarding: () => Promise<void>; // Development reset
}

const AuthContext = createContext<AuthContextType | null>(null);

const ONBOARDED_KEY = '@shoplon_onboarded_v1';
const AUTH_USER_KEY = '@shoplon_user_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    loadPersistedState();
  }, []);

  const loadPersistedState = async () => {
    try {
      const [onboardedVal, userVal] = await Promise.all([
        AsyncStorage.getItem(ONBOARDED_KEY),
        AsyncStorage.getItem(AUTH_USER_KEY),
      ]);

      if (onboardedVal === 'true') {
        setIsOnboarded(true);
      }
      if (userVal) {
        setUser(JSON.parse(userVal));
        setIsAuthenticated(true);
      }
    } catch (e) {
      console.warn('Failed to load persisted auth state:', e);
    } finally {
      setIsReady(true);
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDED_KEY, 'true');
      setIsOnboarded(true);
    } catch (e) {
      console.warn('Failed to persist onboarding state:', e);
    }
  };

  const login = async (email: string) => {
    const demoUser: User = { email, name: email.split('@')[0] };
    try {
      await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      setIsAuthenticated(true);
    } catch (e) {
      console.warn('Failed to persist login state:', e);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(AUTH_USER_KEY);
      setUser(null);
      setIsAuthenticated(false);
    } catch (e) {
      console.warn('Failed to remove auth state:', e);
    }
  };

  const resetOnboarding = async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem(ONBOARDED_KEY),
        AsyncStorage.removeItem(AUTH_USER_KEY),
      ]);
      setIsOnboarded(false);
      setIsAuthenticated(false);
      setUser(null);
    } catch (e) {
      console.warn('Failed to reset state:', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isReady,
        isOnboarded,
        isAuthenticated,
        user,
        completeOnboarding,
        login,
        logout,
        resetOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
