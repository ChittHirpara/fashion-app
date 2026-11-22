// Shoplon Expo - WalletHistoryCard Component
// Exact 1:1 migration from Flutter lib/screens/wallet/views/components/wallet_history_card.dart

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { ReturnIcon, ProductBoxIcon } from '../icons/ProfileIcons';
import { SecondaryProductCard } from '../product/SecondaryProductCard';
import { Product } from '../../data/products';

interface WalletHistoryCardProps {
  isReturn?: boolean;
  date: string;
  amount: number;
  products: Product[];
}

export const WalletHistoryCard: React.FC<WalletHistoryCardProps> = ({
  isReturn = false,
  date,
  amount,
  products,
}) => {
  const { colors, isDark } = useTheme();

  const successColor = '#2ED573';
  const errorColor = '#EA5B5B';
  const dividerColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9';

  return (
    <View
      style={[
        styles.cardContainer,
        {
          backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
          borderColor: dividerColor,
        },
      ]}
    >
      {/* Header Row: Transaction Type & Amount */}
      <View style={styles.headerRow}>
        <View style={styles.leadingIcon}>
          {isReturn ? (
            <ReturnIcon size={22} color={colors.icon} />
          ) : (
            <ProductBoxIcon size={22} color={colors.icon} />
          )}
        </View>

        <View style={styles.titleCol}>
          <AppText style={[styles.transactionTitle, { color: colors.text }]}>
            {isReturn ? 'Return' : 'Purchase'}
          </AppText>
          <AppText
            style={[
              styles.transactionDate,
              { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
            ]}
          >
            {date}
          </AppText>
        </View>

        <AppText
          style={[
            styles.amountText,
            { color: isReturn ? successColor : errorColor },
          ]}
        >
          {isReturn ? `+ $${amount.toFixed(2)}` : `- $${amount.toFixed(2)}`}
        </AppText>
      </View>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: dividerColor }]} />

      {/* Products List */}
      <View style={styles.productsContainer}>
        {products.map((product) => (
          <View key={product.id} style={styles.productItemWrapper}>
            <SecondaryProductCard product={product} showBookmark={false} />
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  leadingIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleCol: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 12,
    marginTop: 2,
  },
  amountText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  divider: {
    height: 1,
  },
  productsContainer: {
    padding: 12,
  },
  productItemWrapper: {
    marginBottom: 8,
  },
});
