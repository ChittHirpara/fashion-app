// Shoplon Expo - Tab 3: Bookmark Screen
// Replicated from Flutter lib/screens/bookmark/views/bookmark_screen.dart

import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme';
import { AppText } from '../../src/components/AppText';
import { AppButton } from '../../src/components/AppButton';
import { ProductCard } from '../../src/components/product/ProductCard';
import { useBookmarks } from '../../src/context/BookmarkContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function BookmarkScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { bookmarkedProducts, clearBookmarks } = useBookmarks();

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Title Bar with Item Count & Clear Action */}
      <View style={styles.header}>
        <View>
          <AppText variant="pageTitle">Bookmarks</AppText>
          <AppText
            variant="bodySmall"
            color={colors.textSecondary}
            style={{ marginTop: 2 }}
          >
            {`${bookmarkedProducts.length} saved item${
              bookmarkedProducts.length === 1 ? '' : 's'
            }`}
          </AppText>
        </View>

        {bookmarkedProducts.length > 0 && (
          <TouchableOpacity activeOpacity={0.7} onPress={clearBookmarks}>
            <AppText variant="caption" color={colors.primary}>
              CLEAR ALL
            </AppText>
          </TouchableOpacity>
        )}
      </View>

      {/* Grid of Bookmarked Products */}
      {bookmarkedProducts.length > 0 ? (
        <View style={styles.grid}>
          {bookmarkedProducts.map((product) => (
            <View key={product.id} style={styles.gridItem}>
              <ProductCard product={product} cardWidth={(SCREEN_WIDTH - 44) / 2} />
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <AppText variant="sectionHeading" style={{ marginBottom: 6 }}>
            No Bookmarked Items
          </AppText>
          <AppText
            variant="bodyMedium"
            color={colors.textSecondary}
            style={{ textAlign: 'center', marginBottom: 20 }}
          >
            Explore our curated catalog and tap the bookmark ribbon on any product to save it here.
          </AppText>
          <AppButton
            title="Explore Popular Products"
            variant="elevated"
            size="sm"
            onPress={() => router.push('/(tabs)')}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  gridItem: {
    width: (SCREEN_WIDTH - 44) / 2,
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
});
