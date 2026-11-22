// Shoplon Expo - Size Guide Screen
// Replicated from Flutter lib/screens/product/views/size_guide_screen.dart & inches_size_table.dart

import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { SizeGuideTable } from '../src/components/product/SizeGuideTable';

export default function SizeGuideScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.circleBackBtn, { backgroundColor: colors.surface }]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <AppText style={[styles.headerTitle, { color: colors.text }]}>
          SIZE GUIDE
        </AppText>

        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <View style={styles.introBox}>
          <AppText style={[styles.introTitle, { color: colors.text }]}>
            Women's Apparel Size Chart
          </AppText>
          <AppText
            style={[
              styles.introText,
              { color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#737378' },
            ]}
          >
            Use our measurements below to find your standard fit. Sizing may slightly vary per garment silhouette and fabric stretch.
          </AppText>
        </View>

        {/* Replicated DataTable with in/cm toggle */}
        <SizeGuideTable />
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
    letterSpacing: 1,
  },
  introBox: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  introTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  introText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
