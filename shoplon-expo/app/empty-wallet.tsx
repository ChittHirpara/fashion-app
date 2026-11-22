// Shoplon Expo - Empty Wallet Screen
// Exact 1:1 migration from Flutter lib/screens/wallet/views/empty_wallet_screen.dart
// Route: /empty-wallet

import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { WalletBalanceCard } from '../src/components/wallet/WalletBalanceCard';
import { ILLUSTRATIONS } from '../src/assets';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function EmptyWalletScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  const illustration = isDark
    ? ILLUSTRATIONS.emptyState.dark
    : ILLUSTRATIONS.emptyState.light;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top AppBar */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <AppText style={[styles.headerTitle, { color: colors.text }]}>
          Wallet
        </AppText>

        <View style={{ width: 38 }} />
      </View>

      <View style={styles.bodyContainer}>
        {/* Wallet Balance Card */}
        <View style={styles.cardPadding}>
          <WalletBalanceCard
            balance={384.90}
            onTabChargeBalance={() => router.back()}
          />
        </View>

        <View style={styles.centerContent}>
          {/* Empty Illustration */}
          <Image
            source={illustration}
            style={styles.illustration}
            resizeMode="contain"
          />

          {/* Heading */}
          <AppText style={[styles.emptyHeading, { color: colors.text }]}>
            Empty wallet history
          </AppText>

          {/* Subtitle */}
          <AppText
            style={[
              styles.emptyDescription,
              { color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#737378' },
            ]}
          >
            Customer network effects freemium. Advisor android paradigm shift product management. Customer disruptive crowdsource
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  bodyContainer: {
    flex: 1,
  },
  cardPadding: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  illustration: {
    width: SCREEN_WIDTH * 0.52,
    height: SCREEN_WIDTH * 0.42,
    marginBottom: 24,
  },
  emptyHeading: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 320,
  },
});
