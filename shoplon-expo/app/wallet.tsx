// Shoplon Expo - Wallet Screen
// Exact 1:1 migration from Flutter lib/screens/wallet/views/wallet_screen.dart
// Route: /wallet

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { AppButton } from '../src/components/AppButton';
import { WalletBalanceCard } from '../src/components/wallet/WalletBalanceCard';
import { WalletHistoryCard } from '../src/components/wallet/WalletHistoryCard';
import { DEMO_POPULAR_PRODUCTS } from '../src/data/products';

export default function WalletScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  const [balance, setBalance] = useState(384.90);
  const [showChargeModal, setShowChargeModal] = useState(false);

  const handleChargeAmount = (amount: number) => {
    setBalance((prev) => prev + amount);
    setShowChargeModal(false);
    Alert.alert('Balance Updated', `$${amount.toFixed(2)} added to your Shoplon digital wallet!`);
  };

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

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.push('/empty-wallet')}
          style={styles.emptyLinkBtn}
        >
          <AppText style={[styles.emptyLinkText, { color: colors.primary }]}>
            Empty View
          </AppText>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: insets.bottom + 40 },
        ]}
      >
        {/* 1. Wallet Balance Card */}
        <WalletBalanceCard
          balance={balance}
          onTabChargeBalance={() => setShowChargeModal(true)}
        />

        {/* 2. Wallet History Section Title */}
        <View style={styles.historyTitleRow}>
          <AppText style={[styles.sectionTitle, { color: colors.text }]}>
            Wallet history
          </AppText>
        </View>

        {/* 3. Transaction History Cards */}
        {/* Transaction 1: Purchase */}
        <WalletHistoryCard
          isReturn={false}
          date="JUN 12, 2026"
          amount={129.0}
          products={[
            DEMO_POPULAR_PRODUCTS[0],
            DEMO_POPULAR_PRODUCTS[1],
          ]}
        />

        {/* Transaction 2: Return */}
        <WalletHistoryCard
          isReturn={true}
          date="MAY 28, 2026"
          amount={85.0}
          products={[
            DEMO_POPULAR_PRODUCTS[2],
          ]}
        />

        {/* Transaction 3: Purchase */}
        <WalletHistoryCard
          isReturn={false}
          date="MAY 10, 2026"
          amount={240.0}
          products={[
            DEMO_POPULAR_PRODUCTS[3],
          ]}
        />

        {/* Transaction 4: Return */}
        <WalletHistoryCard
          isReturn={true}
          date="APR 18, 2026"
          amount={65.5}
          products={[
            DEMO_POPULAR_PRODUCTS[0],
          ]}
        />
      </ScrollView>

      {/* Charge Balance Dialog Modal */}
      <Modal
        visible={showChargeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowChargeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? '#1C1C25' : '#FFFFFF' },
            ]}
          >
            <AppText style={[styles.modalTitle, { color: colors.text }]}>
              Charge Wallet Balance
            </AppText>
            <AppText
              style={[
                styles.modalSubtitle,
                { color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#737378' },
              ]}
            >
              Select an amount to top up your balance instantly using your linked payment method.
            </AppText>

            <View style={styles.chargeBtnRow}>
              <TouchableOpacity
                onPress={() => handleChargeAmount(50)}
                style={[styles.chargeChip, { borderColor: colors.primary }]}
              >
                <AppText style={[styles.chargeChipText, { color: colors.primary }]}>
                  +$50
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleChargeAmount(100)}
                style={[styles.chargeChip, { borderColor: colors.primary }]}
              >
                <AppText style={[styles.chargeChipText, { color: colors.primary }]}>
                  +$100
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleChargeAmount(250)}
                style={[styles.chargeChip, { borderColor: colors.primary }]}
              >
                <AppText style={[styles.chargeChipText, { color: colors.primary }]}>
                  +$250
                </AppText>
              </TouchableOpacity>
            </View>

            <AppButton
              title="Close"
              variant="outlined"
              onPress={() => setShowChargeModal(false)}
            />
          </View>
        </View>
      </Modal>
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
  emptyLinkBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  emptyLinkText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollBody: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  historyTitleRow: {
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  chargeBtnRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  chargeChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  chargeChipText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
});
