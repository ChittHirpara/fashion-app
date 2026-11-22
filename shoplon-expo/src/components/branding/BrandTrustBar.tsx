// Shoplon Expo - Brand Trust & Guarantees Strip
// Displays boutique luxury promises (100% Authentic, Express Global Delivery, Curated Designers, 30-Day Returns)

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { BRAND_PILLARS, BrandPillar } from '../../data/products';

export const BrandTrustBar: React.FC = () => {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#1C1C25' : '#F8F8FA',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAEAED',
        },
      ]}
    >
      <View style={styles.grid}>
        {BRAND_PILLARS.map((pillar: BrandPillar) => (
          <View key={pillar.id} style={styles.item}>
            <View
              style={[
                styles.iconBox,
                { backgroundColor: isDark ? 'rgba(123, 97, 255, 0.18)' : '#F0EEFF' },
              ]}
            >
              <AppText style={[styles.iconText, { color: colors.primary }]}>
                {pillar.icon}
              </AppText>
            </View>

            <View style={styles.textColumn}>
              <AppText
                style={[
                  styles.title,
                  { color: isDark ? '#FFFFFF' : '#16161E' },
                ]}
              >
                {pillar.title}
              </AppText>
              <AppText
                style={[
                  styles.desc,
                  { color: isDark ? 'rgba(255, 255, 255, 0.55)' : '#737378' },
                ]}
                numberOfLines={1}
              >
                {pillar.description}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  item: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  iconText: {
    fontSize: 14,
    fontWeight: '700',
  },
  textColumn: {
    flex: 1,
  },
  title: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  desc: {
    fontSize: 10,
    fontWeight: '400',
    marginTop: 1,
  },
});
