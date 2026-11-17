import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

import {
  CormorantGaramond_400Regular,
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_500Medium,
  CormorantGaramond_600SemiBold,
  CormorantGaramond_700Bold,
} from '@expo-google-fonts/cormorant-garamond';

import {
  DMSans_400Regular,
  DMSans_400Regular_Italic,
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';

import { colors } from '../src/theme';
import { AuthProvider } from '../src/context/AuthContext';
import { ShopProvider } from '../src/context/ShopContext';

// Prevent native splash screen from auto-hiding before fonts are ready
SplashScreen.preventAutoHideAsync().catch(() => {
  /* ignore reload errors in dev */
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_400Regular,
    CormorantGaramond_400Regular_Italic,
    CormorantGaramond_500Medium,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    DMSans_400Regular,
    DMSans_400Regular_Italic,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {
        /* ignore */
      });
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AuthProvider>
          <ShopProvider>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'fade',
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
              <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
              <Stack.Screen name="(auth)" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="style-profile" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
              <Stack.Screen
                name="cart"
                options={{
                  presentation: 'modal',
                  animation: 'slide_from_bottom',
                }}
              />
              <Stack.Screen
                name="checkout"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="order-confirmation"
                options={{
                  animation: 'fade',
                }}
              />
              <Stack.Screen
                name="orders/index"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="orders/[id]"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="addresses"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="product/[id]"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="add-clothing"
                options={{
                  presentation: 'modal',
                  animation: 'slide_from_bottom',
                }}
              />
              <Stack.Screen
                name="clothing/[id]"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="outfit/[id]"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="admin/index"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="admin/products"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="admin/add-product"
                options={{
                  animation: 'slide_from_bottom',
                }}
              />
              <Stack.Screen
                name="admin/inventory"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="admin/orders"
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen
                name="admin/customers"
                options={{
                  animation: 'slide_from_right',
                }}
              />
            </Stack>
          </ShopProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
