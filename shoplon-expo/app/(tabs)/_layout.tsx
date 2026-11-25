// Shoplon Expo - EntryPoint Tab Architecture with Spring Animated Tab Icons

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, RAW_COLORS } from '../../src/theme';
import { ShoplonHeader } from '../../src/components/navigation/ShoplonHeader';
import { useCart } from '../../src/context/CartContext';
import {
  ShopIcon,
  CategoryIcon,
  BookmarkIcon,
  BagIcon,
  ProfileIcon,
} from '../../src/components/icons/NavIcons';

function AnimatedTabIcon({
  focused,
  children,
  indicatorColor,
}: {
  focused: boolean;
  children: React.ReactNode;
  indicatorColor: string;
}) {
  const scale = useSharedValue(focused ? 1.08 : 1);
  const dotOpacity = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1.08 : 1, { damping: 14, stiffness: 260 });
    dotOpacity.value = withTiming(focused ? 1 : 0, { duration: 180 });
  }, [focused]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const dotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
  }));

  return (
    <View style={tabStyles.iconWrap}>
      <Animated.View style={[tabStyles.activeBar, { backgroundColor: indicatorColor }, dotStyle]} />
      <Animated.View style={iconStyle}>{children}</Animated.View>
    </View>
  );
}

export default function TabLayout() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { totalItems } = useCart();

  const tabBackgroundColor = isDark ? '#101015' : '#FFFFFF';
  const unselectedIconColor = isDark ? 'rgba(255, 255, 255, 0.38)' : '#6C6C75';
  const selectedColor = isDark ? RAW_COLORS.champagne : '#111116';

  return (
    <Tabs
      screenOptions={{
        header: () => <ShoplonHeader />,
        tabBarActiveTintColor: selectedColor,
        tabBarInactiveTintColor: unselectedIconColor,
        tabBarStyle: {
          backgroundColor: tabBackgroundColor,
          borderTopWidth: 0.5,
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(17, 17, 22, 0.08)',
          height: 62 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          letterSpacing: 0.7,
          textTransform: 'uppercase',
          fontFamily: 'PlusJakartaDisplay-Medium',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Shop',
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon focused={focused} indicatorColor={selectedColor}>
              <ShopIcon
                size={22}
                color={focused ? selectedColor : unselectedIconColor}
              />
            </AnimatedTabIcon>
          ),
        }}
      />

      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon focused={focused} indicatorColor={selectedColor}>
              <CategoryIcon
                size={22}
                color={focused ? selectedColor : unselectedIconColor}
              />
            </AnimatedTabIcon>
          ),
        }}
      />

      <Tabs.Screen
        name="bookmark"
        options={{
          title: 'Saved',
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon focused={focused} indicatorColor={selectedColor}>
              <BookmarkIcon
                size={22}
                color={focused ? selectedColor : unselectedIconColor}
              />
            </AnimatedTabIcon>
          ),
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: 'Bag',
          tabBarBadge: totalItems > 0 ? totalItems : undefined,
          tabBarBadgeStyle: {
            backgroundColor: isDark ? RAW_COLORS.champagne : colors.primary,
            color: isDark ? '#111116' : '#FFFFFF',
            fontSize: 9.5,
            lineHeight: 14,
            fontWeight: '800',
          },
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon focused={focused} indicatorColor={selectedColor}>
              <BagIcon
                size={22}
                color={focused ? selectedColor : unselectedIconColor}
              />
            </AnimatedTabIcon>
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Atelier',
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon focused={focused} indicatorColor={selectedColor}>
              <ProfileIcon
                size={22}
                color={focused ? selectedColor : unselectedIconColor}
              />
            </AnimatedTabIcon>
          ),
        }}
      />
    </Tabs>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeBar: {
    position: 'absolute',
    top: -7,
    width: 18,
    height: 2,
    borderRadius: 1,
  },
});
