// Shoplon Expo - Atelier Trust & Boutique Commitments Bar
// Ultra-minimalist monochrome & champagne gold guarantees strip

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme, RAW_COLORS } from '../../theme';
import { AppText } from '../AppText';
import { BRAND_PILLARS, BrandPillar } from '../../data/products';

export const BrandTrustBar: React.FC = () => {
  const { isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#16161D' : '#FAF9F7',
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.08)'
            : 'rgba(17, 17, 22, 0.08)',
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.hairline, { backgroundColor: RAW_COLORS.champagne }]} />
        <AppText style={styles.overline}>ATELIER COMMITMENTS</AppText>
        <View style={[styles.hairline, { backgroundColor: RAW_COLORS.champagne }]} />
      </View>

      <View style={styles.grid}>
        {BRAND_PILLARS.map((pillar: BrandPillar) => (
          <View key={pillar.id} style={styles.item}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: isDark ? '#1F1F28' : '#FFFFFF',
                  borderColor: isDark
                    ? 'rgba(197, 168, 128, 0.35)'
                    : 'rgba(17, 17, 22, 0.12)',
                },
              ]}
            >
              <AppText style={[styles.iconText, { color: RAW_COLORS.champagneDark }]}>
                {pillar.icon}
              </AppText>
            </View>

            <View style={styles.textColumn}>
              <AppText
                style={[
                  styles.title,
                  { color: isDark ? '#FFFFFF' : '#111116' },
                ]}
              >
                {pillar.title.toUpperCase()}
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
    marginVertical: 14,
    borderRadius: 4,
    borderWidth: 0.5,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 10,
  },
  hairline: {
    flex: 1,
    height: 0.5,
    opacity: 0.55,
  },
  overline: {
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: RAW_COLORS.champagneDark,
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
    width: 30,
    height: 30,
    borderRadius: 2,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  iconText: {
    fontSize: 13,
    fontWeight: '700',
  },
  textColumn: {
    flex: 1,
  },
  title: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  desc: {
    fontSize: 9.5,
    fontWeight: '400',
    marginTop: 1,
  },
});
