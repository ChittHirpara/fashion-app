// Shoplon Expo - EntryPoint AppBar Header (Preserved from Flutter entry_point.dart)

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { ShoplonLogo, SearchIcon, NotificationIcon } from '../icons/NavIcons';

export interface ShoplonHeaderProps {
  title?: string; // Optional custom title for sub-tabs if needed
  customRightActions?: React.ReactNode;
}

export const ShoplonHeader: React.FC<ShoplonHeaderProps> = ({
  customRightActions,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const iconColor = colors.icon;

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          backgroundColor: colors.background,
        },
      ]}
    >
      <View style={styles.headerBar}>
        {/* Left: Shoplon SVG Logo */}
        <View style={styles.logoContainer}>
          <ShoplonLogo height={20} width={95} color={iconColor} />
        </View>

        {/* Right Actions: Search & Notifications */}
        <View style={styles.actionsContainer}>
          {customRightActions ? (
            customRightActions
          ) : (
            <>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push('/search')}
                style={styles.actionButton}
                accessibilityLabel="Search"
              >
                <SearchIcon size={24} color={iconColor} />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push('/notifications')}
                style={styles.actionButton}
                accessibilityLabel="Notifications"
              >
                <NotificationIcon size={24} color={iconColor} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    zIndex: 10,
  },
  headerBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  logoContainer: {
    justifyContent: 'center',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
});
