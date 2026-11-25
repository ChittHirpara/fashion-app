// Shoplon Expo - Editorial AppBar Header with Season Tag & Live Bell Indicator

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme, RAW_COLORS } from '../../theme';
import { AppText } from '../AppText';
import { ShoplonLogo, SearchIcon, NotificationIcon } from '../icons/NavIcons';

export interface ShoplonHeaderProps {
  title?: string;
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
          borderBottomColor: isDark
            ? 'rgba(255, 255, 255, 0.08)'
            : 'rgba(17, 17, 22, 0.06)',
        },
      ]}
    >
      <View style={styles.headerBar}>
        {/* Left: Shoplon SVG Logo + Atelier Badge */}
        <View style={styles.logoContainer}>
          <ShoplonLogo height={19} width={92} color={iconColor} />
          <View
            style={[
              styles.seasonBadge,
              {
                borderColor: isDark
                  ? 'rgba(197, 168, 128, 0.35)'
                  : 'rgba(17, 17, 22, 0.14)',
              },
            ]}
          >
            <AppText
              style={[
                styles.seasonBadgeText,
                { color: isDark ? RAW_COLORS.champagne : '#5A5A62' },
              ]}
            >
              ATELIER
            </AppText>
          </View>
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
                <SearchIcon size={22} color={iconColor} />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push('/notifications')}
                style={styles.actionButton}
                accessibilityLabel="Notifications"
              >
                <NotificationIcon size={22} color={iconColor} />
                <View style={styles.notifDot} />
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
    borderBottomWidth: 0.5,
  },
  headerBar: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  seasonBadge: {
    borderWidth: 0.5,
    borderRadius: 2,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
  },
  seasonBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: RAW_COLORS.champagne,
  },
});
