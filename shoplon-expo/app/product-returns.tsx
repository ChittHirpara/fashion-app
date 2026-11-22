// Shoplon Expo - Product Returns Screen
// Replicated from Flutter lib/screens/product/views/product_returns_screen.dart

import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { ReturnTileIcon } from '../src/components/icons/ProductIcons';

export default function ProductReturnsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top Header Row with centered title */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.circleBackBtn, { backgroundColor: colors.surface }]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <AppText style={[styles.headerTitle, { color: colors.text }]}>
          Return
        </AppText>

        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.iconHero}>
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.06)'
                  : 'rgba(0, 0, 0, 0.04)',
              },
            ]}
          >
            <ReturnTileIcon color={colors.primary} size={36} />
          </View>
        </View>

        {/* Exact Flutter Returns Policy Text */}
        <View
          style={[
            styles.cardPolicy,
            {
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.04)'
                : 'rgba(0, 0, 0, 0.02)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9',
            },
          ]}
        >
          <AppText style={[styles.policyHeading, { color: colors.text }]}>
            Shoplon Return & Exchange Policy
          </AppText>
          <AppText
            style={[
              styles.policyBody,
              { color: isDark ? 'rgba(255, 255, 255, 0.8)' : '#45454B' },
            ]}
          >
            Free pre-paid returns and exchanges for orders shipped to the US. Get refunded faster with easy online returns and print a FREE pre-paid return SmartLabel@ online! Return or exchange any unused or defective merchandise by mail or at one of our US or Canada store locations. Made to order items cannot be canceled, exchange or returned.
          </AppText>
        </View>
      </ScrollView>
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
  circleBackBtn: {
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
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  content: {
    padding: 16,
  },
  iconHero: {
    alignItems: 'center',
    marginVertical: 20,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPolicy: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
  },
  policyHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  policyBody: {
    fontSize: 14,
    lineHeight: 22,
  },
});
