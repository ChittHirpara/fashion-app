// Shoplon Expo - Root Application Layout with Auth & Theme Providers

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '../src/theme';
import { AuthProvider } from '../src/context/AuthContext';
import { BookmarkProvider } from '../src/context/BookmarkContext';
import { CartProvider } from '../src/context/CartContext';

// Prevent splash screen from auto-hiding until fonts are loaded
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(auth)" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="search" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="product-details" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="buy-now" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="size-guide" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="product-returns" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="checkout" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="orders" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="preferences" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="wallet" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="empty-wallet" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="on-sale" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="kids" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="membership-plan" options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'PlusJakartaDisplay-Regular': require('../assets/fonts/plus_jakarta/PlusJakartaDisplay-Regular.otf'),
    'PlusJakartaDisplay-Medium': require('../assets/fonts/plus_jakarta/PlusJakartaDisplay-Medium.otf'),
    'PlusJakartaDisplay-Bold': require('../assets/fonts/plus_jakarta/PlusJakartaDisplay-Bold.otf'),
    'GrandisExtended-Thin': require('../assets/fonts/grandis_extended/GrandisExtended-Thin.ttf'),
    'GrandisExtended-Regular': require('../assets/fonts/grandis_extended/GrandisExtended-Regular.ttf'),
    'GrandisExtended-Medium': require('../assets/fonts/grandis_extended/GrandisExtended-Medium.ttf'),
    'GrandisExtended-Bold': require('../assets/fonts/grandis_extended/GrandisExtended-Bold.ttf'),
    'GrandisExtended-Black': require('../assets/fonts/grandis_extended/GrandisExtended-Black.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <BookmarkProvider>
              <CartProvider>
                <RootLayoutNav />
              </CartProvider>
            </BookmarkProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
