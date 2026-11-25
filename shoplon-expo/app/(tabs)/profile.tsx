// Shoplon Expo - Tab 5: Profile Screen
// Exact 1:1 migration from Flutter lib/screens/profile/views/profile_screen.dart

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme';
import { useAuth } from '../../src/context/AuthContext';
import { AppText } from '../../src/components/AppText';
import { ProfileCard } from '../../src/components/profile/ProfileCard';
import { ProfileMenuItem } from '../../src/components/profile/ProfileMenuItem';
import {
  MembershipPlanModal,
  MembershipTier,
} from '../../src/components/profile/MembershipPlanModal';
import {
  ReturnIcon,
  WishlistIcon,
  AddressIcon,
  WalletIcon,
  PreferencesIcon,
  LanguageIcon,
  HelpIcon,
  FAQIcon,
  LogoutIcon,
} from '../../src/components/icons/ProfileIcons';
import {
  OrderReceiptIcon,
  CreditCardIcon,
  LocationPinIcon,
} from '../../src/components/icons/CartIcons';
import { NotificationIcon } from '../../src/components/icons/NavIcons';

export default function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [membershipModalVisible, setMembershipModalVisible] = useState(false);
  const [membershipTier, setMembershipTier] = useState<MembershipTier>('Starter');

  useEffect(() => {
    AsyncStorage.getItem('@shoplon_membership_tier_v1')
      .then((saved) => {
        if (saved === 'Starter' || saved === 'Gold' || saved === 'Platinum') {
          setMembershipTier(saved);
        }
      })
      .catch(() => {});
  }, []);

  const handleUpgradeTier = (newTier: MembershipTier) => {
    setMembershipTier(newTier);
    AsyncStorage.setItem('@shoplon_membership_tier_v1', newTier).catch(() => {});
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of your Shoplon account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleAddressesPress = () => {
    Alert.alert(
      'Saved Addresses',
      '1. Home: 742 Evergreen Terrace, Apt 4B, Brooklyn, NY 11201 (Default)\n2. Office: 350 5th Avenue, Suite 2100, New York, NY 10118',
      [{ text: 'OK' }]
    );
  };

  const handlePaymentPress = () => {
    Alert.alert(
      'Saved Payment Methods',
      '1. Mastercard ending in 4821 (Default)\n2. Apple Pay\n3. Cash on Delivery',
      [{ text: 'OK' }]
    );
  };

  const handleLanguagePress = () => {
    Alert.alert(
      'Select Language',
      'Choose your preferred application language:',
      [
        { text: 'English', onPress: () => setSelectedLanguage('English') },
        { text: 'Español', onPress: () => setSelectedLanguage('Español') },
        { text: 'Français', onPress: () => setSelectedLanguage('Français') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleLocationPress = () => {
    Alert.alert(
      'Delivery Region',
      'Current Region: United States (USD $)\nShipping available nationwide with standard delivery.',
      [{ text: 'OK' }]
    );
  };

  const handleGetHelpPress = () => {
    Alert.alert(
      'Shoplon Support',
      'Need assistance? Our 24/7 fashion concierges are ready to assist you.\n\nEmail: support@shoplon.com\nPhone: +1 (800) 555-SHOP',
      [{ text: 'Close' }]
    );
  };

  const handleFAQPress = () => {
    Alert.alert(
      'Frequently Asked Questions',
      'Q: How long does shipping take?\nA: Standard delivery is 2-4 business days.\n\nQ: What is your return policy?\nA: Enjoy 30-day hassle-free returns on all unworn items with tags attached.',
      [{ text: 'Close' }]
    );
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: insets.bottom + 80 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Profile Header Card */}
      <ProfileCard
        name={user?.name || 'Sepide'}
        email={user?.email || 'theflutterway@gmail.com'}
        imageSrc="https://i.imgur.com/IXnwbLk.png"
        isPro={true}
        proLabelText={membershipTier === 'Starter' ? 'Silver' : `${membershipTier} VIP`}
        onPress={() => setMembershipModalVisible(true)}
      />

      {/* 2. Promotional Banner (Starter Plan All Features Unlocked) */}
      <View style={styles.bannerWrapper}>
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => setMembershipModalVisible(true)}
          style={styles.bannerContainer}
        >
          <Image
            source={{ uri: 'https://i.imgur.com/dz0BBom.png' }}
            style={styles.bannerImage}
            resizeMode="cover"
          />

          {/* Interactive VIP Manage Pill Overlay */}
          <View style={styles.bannerOverlayPill}>
            <View style={styles.beaconDot} />
            <AppText style={styles.bannerOverlayText}>
              {membershipTier === 'Starter' ? 'VIEW UNLOCKED PERKS & VIP' : `${membershipTier.toUpperCase()} VIP ACTIVE`}
            </AppText>
          </View>
        </TouchableOpacity>
      </View>

      {/* 3. Section: Account */}
      <View style={styles.sectionHeader}>
        <AppText style={[styles.sectionTitle, { color: colors.text }]}>
          Account
        </AppText>
      </View>

      <ProfileMenuItem
        text="Orders"
        icon={<OrderReceiptIcon size={22} color={colors.icon} />}
        onPress={() => router.push('/orders')}
      />
      <ProfileMenuItem
        text="Returns"
        icon={<ReturnIcon size={22} color={colors.icon} />}
        onPress={() => router.push('/product-returns')}
      />
      <ProfileMenuItem
        text="Wishlist"
        icon={<WishlistIcon size={22} color={colors.icon} />}
        onPress={() => router.push('/(tabs)/bookmark')}
      />
      <ProfileMenuItem
        text="Addresses"
        icon={<AddressIcon size={22} color={colors.icon} />}
        onPress={handleAddressesPress}
      />
      <ProfileMenuItem
        text="Payment"
        icon={<CreditCardIcon size={22} color={colors.icon} />}
        onPress={handlePaymentPress}
      />
      <ProfileMenuItem
        text="Wallet"
        icon={<WalletIcon size={22} color={colors.icon} />}
        onPress={() => router.push('/wallet')}
      />

      {/* 4. Section: Personalization */}
      <View style={styles.sectionHeader}>
        <AppText style={[styles.sectionTitle, { color: colors.text }]}>
          Personalization
        </AppText>
      </View>

      <ProfileMenuItem
        text="Notification"
        icon={<NotificationIcon size={22} color={colors.icon} />}
        onPress={() => router.push('/notifications')}
      />
      <ProfileMenuItem
        text="Preferences"
        icon={<PreferencesIcon size={22} color={colors.icon} />}
        onPress={() => router.push('/preferences')}
      />

      {/* 5. Section: Settings */}
      <View style={styles.sectionHeader}>
        <AppText style={[styles.sectionTitle, { color: colors.text }]}>
          Settings
        </AppText>
      </View>

      <ProfileMenuItem
        text="Language"
        icon={<LanguageIcon size={22} color={colors.icon} />}
        trailingText={selectedLanguage}
        onPress={handleLanguagePress}
      />
      <ProfileMenuItem
        text="Location"
        icon={<LocationPinIcon size={22} color={colors.icon} />}
        onPress={handleLocationPress}
      />

      {/* 6. Section: Help & Support */}
      <View style={styles.sectionHeader}>
        <AppText style={[styles.sectionTitle, { color: colors.text }]}>
          Help & Support
        </AppText>
      </View>

      <ProfileMenuItem
        text="Get Help"
        icon={<HelpIcon size={22} color={colors.icon} />}
        onPress={handleGetHelpPress}
      />
      <ProfileMenuItem
        text="FAQ"
        icon={<FAQIcon size={22} color={colors.icon} />}
        isShowDivider={false}
        onPress={handleFAQPress}
      />

      {/* 7. Section: Log Out */}
      <View style={{ marginTop: 16 }}>
        <ProfileMenuItem
          text="Log Out"
          icon={<LogoutIcon size={22} color={isDark ? '#FF6B6B' : '#EA5B5B'} />}
          isShowArrow={false}
          isShowDivider={false}
          isDestructive={true}
          onPress={handleLogout}
        />
      </View>

      {/* 8. VIP Membership & Plan Details Modal */}
      <MembershipPlanModal
        visible={membershipModalVisible}
        onClose={() => setMembershipModalVisible(false)}
        currentTier={membershipTier}
        onUpgradeTier={handleUpgradeTier}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 12,
  },
  bannerWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  bannerContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1E1E26',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  bannerImage: {
    width: '100%',
    aspectRatio: 1.8,
    borderRadius: 12,
  },
  bannerOverlayPill: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 16, 24, 0.82)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    gap: 6,
  },
  beaconDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#7B61FF',
  },
  bannerOverlayText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
});
