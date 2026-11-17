import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import {
  Bookmark,
  Calendar,
  Compass,
  Heart,
  Home,
  MessageSquare,
  Shirt,
  Sparkles,
  User,
} from 'lucide-react-native';

import { colors, fonts, letterSpacing } from '../../src/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.shopPrimaryText || '#171717',
        tabBarInactiveTintColor: colors.shopSecondaryText || '#8E8A83',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      {/* 1. HOME — Luxury editorial storefront */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Home
              size={20}
              color={color}
              strokeWidth={focused ? 2.2 : 1.7}
            />
          ),
        }}
      />

      {/* 2. SHOP — Editorial collections & product catalog */}
      <Tabs.Screen
        name="shop"
        options={{
          title: 'Shop',
          tabBarIcon: ({ color, focused }) => (
            <Compass
              size={20}
              color={color}
              strokeWidth={focused ? 2.2 : 1.7}
            />
          ),
        }}
      />

      {/* 3. CLOSET — Preserved ReWear AI Digital Wardrobe */}
      <Tabs.Screen
        name="closet"
        options={{
          title: 'My Closet',
          tabBarIcon: ({ color, focused }) => (
            <Shirt
              size={20}
              color={color}
              strokeWidth={focused ? 2.2 : 1.7}
            />
          ),
        }}
      />

      {/* 4. WISHLIST — Saved editorial pieces */}
      <Tabs.Screen
        name="wishlist"
        options={{
          title: 'Wishlist',
          tabBarIcon: ({ color, focused }) => (
            <Heart
              size={20}
              color={color}
              strokeWidth={focused ? 2.2 : 1.7}
            />
          ),
        }}
      />

      {/* 5. ACCOUNT — Profile, shopping orders & AI intelligence dashboard */}
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused }) => (
            <User
              size={20}
              color={color}
              strokeWidth={focused ? 2.2 : 1.7}
            />
          ),
        }}
      />

      {/* Hidden Routes (Preserved for full backward compatibility & deep links) */}
      <Tabs.Screen
        name="outfits"
        options={{
          href: null,
          title: 'Curate',
          tabBarIcon: ({ color }) => <Sparkles size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="planner"
        options={{
          href: null,
          title: 'Planner',
          tabBarIcon: ({ color }) => <Calendar size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          href: null,
          title: 'Stylist',
          tabBarIcon: ({ color }) => <MessageSquare size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="saved-outfits"
        options={{
          href: null,
          title: 'Saved',
          tabBarIcon: ({ color }) => <Bookmark size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopColor: colors.shopBorder || '#EAEAEA',
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    paddingTop: 8,
    elevation: 8,
  },
  tabBarLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    letterSpacing: letterSpacing.wide,
  },
});
