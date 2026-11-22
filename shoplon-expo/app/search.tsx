// Shoplon Expo - Search Screen (Triggered from ShoplonHeader Search Action)

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/theme';
import { AppHeader } from '../src/components/AppHeader';
import { AppInput } from '../src/components/AppInput';
import { AppText } from '../src/components/AppText';
import { AppCard } from '../src/components/AppCard';
import { SearchIcon } from '../src/components/icons/NavIcons';

export default function SearchScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Search"
        showBack
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <AppInput
          placeholder="Find something..."
          value={query}
          onChangeText={setQuery}
          prefixIcon={<SearchIcon size={20} color={colors.textMuted} />}
          autoFocus
        />

        <AppCard variant="flat" style={styles.card}>
          <AppText variant="caption" color={colors.primary}>
            PHASE 6 MIGRATION TARGET
          </AppText>
          <AppText variant="pageTitle" style={{ marginVertical: 8 }}>
            Search & Filter System
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            In Phase 6, this screen will be fully populated with SearchForm, trending keywords, search history, and multi-faceted filter bottom sheets matching SEARCH_1.png through Search_8.png.
          </AppText>
        </AppCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
  },
});
