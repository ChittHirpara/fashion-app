// Shoplon Expo - ProfileCard Component
// Exact 1:1 migration from Flutter lib/screens/profile/views/components/profile_card.dart

import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { MiniRightChevron } from '../icons/CartIcons';

interface ProfileCardProps {
  name: string;
  email: string;
  imageSrc: string;
  isPro?: boolean;
  proLabelText?: string;
  isShowHi?: boolean;
  isShowArrow?: boolean;
  onPress?: () => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  name,
  email,
  imageSrc,
  isPro = true,
  proLabelText = 'Pro',
  isShowHi = true,
  isShowArrow = true,
  onPress,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9',
        },
      ]}
    >
      {/* Leading Circle Avatar (radius 28 = diameter 56) */}
      <View style={styles.avatarWrapper}>
        <Image
          source={{ uri: imageSrc }}
          style={styles.avatarImage}
          resizeMode="cover"
        />
      </View>

      {/* Title & Email Column */}
      <View style={styles.textContainer}>
        <View style={styles.nameRow}>
          <AppText
            style={[styles.nameText, { color: colors.text }]}
            numberOfLines={1}
          >
            {isShowHi ? `Hi, ${name}` : name}
          </AppText>

          {isPro && (
            <View
              style={[
                styles.proBadge,
                { backgroundColor: colors.primary },
              ]}
            >
              <AppText style={styles.proBadgeText}>
                {proLabelText}
              </AppText>
            </View>
          )}
        </View>

        <AppText
          style={[styles.emailText, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {email}
        </AppText>
      </View>

      {/* Trailing Arrow */}
      {isShowArrow && (
        <View style={styles.trailingArrow}>
          <MiniRightChevron
            size={20}
            color={isDark ? 'rgba(255, 255, 255, 0.4)' : '#A2A2A5'}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 8,
  },
  avatarWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#F3F3F4',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nameText: {
    fontSize: 15,
    fontWeight: '600',
  },
  proBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginLeft: 8,
  },
  proBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    fontFamily: 'GrandisExtended-Medium',
  },
  emailText: {
    fontSize: 12,
    marginTop: 3,
  },
  trailingArrow: {
    marginLeft: 8,
  },
});
