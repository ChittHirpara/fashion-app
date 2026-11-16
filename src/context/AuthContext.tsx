import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  LoginCredentials,
  RegisterData,
  StyleProfileData,
} from '../types/auth';
import {
  apiLogin,
  apiRegister,
  apiGetMe,
  apiUpdateProfile,
} from '../services/authService';
import {
  getAuthToken,
  saveAuthToken,
  clearAllAuthData,
  saveUserData,
} from '../services/tokenStorage';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; message?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; message?: string; user?: User }>;
  logout: () => Promise<void>;
  updateStyleProfile: (data: StyleProfileData) => Promise<{ success: boolean; message?: string }>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on application launch from SecureStore
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const storedToken = await getAuthToken();

        if (storedToken) {
          setToken(storedToken);
          // Verify with backend
          try {
            const response = await apiGetMe();
            if (isMounted && response.success && response.user) {
              setUser(response.user);
              await saveUserData(JSON.stringify(response.user));
            }
          } catch (verifyError) {
            console.warn('[AuthContext] Session expired or server unavailable:', verifyError);
            // If token invalid, clear it
            if (isMounted) {
              await clearAllAuthData();
              setToken(null);
              setUser(null);
            }
          }
        }
      } catch (err) {
        console.warn('[AuthContext] Error reading saved credentials:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await apiLogin(credentials);

      if (response.success && response.token && response.user) {
        await saveAuthToken(response.token);
        await saveUserData(JSON.stringify(response.user));
        setToken(response.token);
        setUser(response.user);
        return { success: true };
      }

      return {
        success: false,
        message: response.message || 'Login failed',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Unable to sign in. Please try again.',
      };
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const response = await apiRegister(data);

      if (response.success && response.token && response.user) {
        await saveAuthToken(response.token);
        await saveUserData(JSON.stringify(response.user));
        setToken(response.token);
        setUser(response.user);
        return { success: true, user: response.user };
      }

      return {
        success: false,
        message: response.message || 'Registration failed',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Unable to register. Please try again.',
      };
    }
  };

  const logout = async () => {
    await clearAllAuthData();
    setToken(null);
    setUser(null);
  };

  const updateStyleProfile = async (data: StyleProfileData) => {
    try {
      const response = await apiUpdateProfile(data);

      if (response.success && response.user) {
        setUser(response.user);
        await saveUserData(JSON.stringify(response.user));
        return { success: true };
      }

      return {
        success: false,
        message: response.message || 'Profile update failed',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to update profile. Please try again.',
      };
    }
  };

  const refreshUser = async () => {
    try {
      const response = await apiGetMe();
      if (response.success && response.user) {
        setUser(response.user);
        await saveUserData(JSON.stringify(response.user));
      }
    } catch (error) {
      console.warn('[AuthContext] Failed to refresh user profile:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        updateStyleProfile,
        refreshUser,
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
