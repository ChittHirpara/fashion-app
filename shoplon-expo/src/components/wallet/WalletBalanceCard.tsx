// Shoplon Expo - WalletBalanceCard Component
// Exact 1:1 migration from Flutter lib/screens/wallet/views/components/wallet_balance_card.dart

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { AppText } from '../AppText';

interface WalletBalanceCardProps {
  balance: number;
  onTabChargeBalance: () => void;
}

export const WalletBalanceCard: React.FC<WalletBalanceCardProps> = ({
  balance,
  onTabChargeBalance,
}) => {
  return (
    <View style={styles.cardContainer}>
      {/* Top Banner (primaryColor #7B61FF) */}
      <View style={styles.topSection}>
        <AppText style={styles.subLabel}>
          Your current balance
        </AppText>
        <AppText style={styles.balanceText}>
          {`$${balance.toFixed(2)}`}
        </AppText>
      </View>

      {/* Bottom Action Bar (color #9581FF) */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onTabChargeBalance}
        style={styles.bottomButton}
      >
        <AppText style={styles.btnText}>
          + Charge Balance
        </AppText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#7B61FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  topSection: {
    backgroundColor: '#7B61FF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  subLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
  },
  balanceText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  bottomButton: {
    backgroundColor: '#9581FF',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
