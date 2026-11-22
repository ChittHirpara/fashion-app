// Shoplon Expo - EntryPoint Tab Architecture (Preserved from Flutter entry_point.dart)

import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme';
import { ShoplonHeader } from '../../src/components/navigation/ShoplonHeader';
import { useCart } from '../../src/context/CartContext';
import {
  ShopIcon,
  CategoryIcon,
  BookmarkIcon,
  BagIcon,
  ProfileIcon,
} from '../../src/components/icons/NavIcons';

export default function TabLayout() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { totalItems } = useCart();

  // Background matching Flutter entry_point.dart (light: Colors.white, dark: Color(0xFF101015))
  const tabBackgroundColor = isDark ? '#101015' : '#FFFFFF';
  const unselectedIconColor = isDark ? 'rgba(255, 255, 255, 0.35)' : '#16161E';
  const selectedColor = colors.primary; // #7B61FF

  return (
    <Tabs
      screenOptions={{
        header: () => <ShoplonHeader />,
        tabBarActiveTintColor: selectedColor,
        tabBarInactiveTintColor: 'transparent', // Flutter unselectedItemColor: Colors.transparent
        tabBarStyle: {
          backgroundColor: tabBackgroundColor,
          borderTopWidth: 0.5,
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
          height: 60 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.3,
          fontFamily: 'PlusJakartaDisplay-Medium',
        },
      }}
    >
      {/* 1. Shop (Home Feed) */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Shop',
          tabBarIcon: ({ focused }) => (
            <ShopIcon
              size={24}
              color={focused ? selectedColor : unselectedIconColor}
            />
          ),
        }}
      />

      {/* 2. Discover (Categories & Accordion) */}
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused }) => (
            <CategoryIcon
              size={24}
              color={focused ? selectedColor : unselectedIconColor}
            />
          ),
        }}
      />

      {/* 3. Bookmark (Wishlist) */}
      <Tabs.Screen
        name="bookmark"
        options={{
          title: 'Bookmark',
          tabBarIcon: ({ focused }) => (
            <BookmarkIcon
              size={24}
              color={focused ? selectedColor : unselectedIconColor}
            />
          ),
        }}
      />

      {/* 4. Cart (Shopping Bag) */}
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarBadge: totalItems > 0 ? totalItems : undefined,
          tabBarBadgeStyle: {
            backgroundColor: selectedColor,
            color: '#FFFFFF',
            fontSize: 10,
            lineHeight: 14,
            fontWeight: '700',
          },
          tabBarIcon: ({ focused }) => (
            <BagIcon
              size={24}
              color={focused ? selectedColor : unselectedIconColor}
            />
          ),
        }}
      />

      {/* 5. Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => (
            <ProfileIcon
              size={24}
              color={focused ? selectedColor : unselectedIconColor}
            />
          ),
        }}
      />
    </Tabs>
  );
}
