// Shoplon Design System - Unified Theme Export & Theme Context

import React, { createContext, useContext, useState, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { lightColors, darkColors, ThemeColors, RAW_COLORS } from './colors';
import { SPACING } from './spacing';
import { RADII } from './radii';
import { ANIMATIONS } from './animations';
import { TYPOGRAPHY, FONTS } from './typography';

export * from './colors';
export * from './spacing';
export * from './radii';
export * from './animations';
export * from './typography';

export interface Theme {
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof SPACING;
  radii: typeof RADII;
  animations: typeof ANIMATIONS;
  typography: typeof TYPOGRAPHY;
  fonts: typeof FONTS;
}

interface ThemeContextType extends Theme {
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  themeMode: 'light' | 'dark' | 'system';
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light');

  const isDark = useMemo(() => {
    if (themeMode === 'system') return systemScheme === 'dark';
    return themeMode === 'dark';
  }, [themeMode, systemScheme]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const theme: Theme = useMemo(
    () => ({
      isDark,
      colors: isDark ? darkColors : lightColors,
      spacing: SPACING,
      radii: RADII,
      animations: ANIMATIONS,
      typography: TYPOGRAPHY,
      fonts: FONTS,
    }),
    [isDark]
  );

  return (
    <ThemeContext.Provider value={{ ...theme, toggleTheme, setThemeMode, themeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    // Fallback if rendered outside ThemeProvider
    return {
      isDark: false,
      colors: lightColors,
      spacing: SPACING,
      radii: RADII,
      animations: ANIMATIONS,
      typography: TYPOGRAPHY,
      fonts: FONTS,
      toggleTheme: () => {},
      setThemeMode: () => {},
      themeMode: 'light',
    };
  }
  return context;
};
