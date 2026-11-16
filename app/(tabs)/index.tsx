import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Plus,
  Search,
  X,
  Sparkles,
  SlidersHorizontal,
  Shirt,
  Heart,
  LogOut,
  Sun,
  ArrowRight,
  BarChart3,
  Settings,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { ClothingCard } from '../../src/components/cards/ClothingCard';
import { PrimaryButton } from '../../src/components/common/PrimaryButton';
import { CustomIconButton } from '../../src/components/common/CustomIconButton';
import { useAuth } from '../../src/context/AuthContext';
import {
  apiGetWardrobe,
  apiToggleFavorite,
} from '../../src/services/wardrobeService';
import { ClothingCategory, ClothingItem } from '../../src/types/wardrobe';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  lineHeights,
  borderRadius,
  spacing,
  shadows,
} from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORIES: { key: ClothingCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'tops', label: 'Tops' },
  { key: 'bottoms', label: 'Bottoms' },
  { key: 'dresses', label: 'Dresses' },
  { key: 'outerwear', label: 'Outerwear' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'accessories', label: 'Accessories' },
];

export default function WardrobeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  const [items, setItems] = useState<ClothingItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [activeCategory, setActiveCategory] = useState<ClothingCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchWardrobe = async (
    category: ClothingCategory = activeCategory,
    search: string = searchQuery,
    favorite: boolean = onlyFavorites,
    pageNum: number = 1,
    isRefresh: boolean = false
  ) => {
    try {
      if (pageNum === 1 && !isRefresh) setLoading(true);

      const response = await apiGetWardrobe({
        category,
        search,
        favorite: favorite || undefined,
        page: pageNum,
        limit: 20,
      });

      if (response.success) {
        if (pageNum === 1) {
          setItems(response.items);
        } else {
          setItems((prev) => [...prev, ...response.items]);
        }
        setTotalCount(response.total);
        setHasMore(response.page < response.totalPages);
        setPage(pageNum);
      }
    } catch (error) {
      console.warn('[Wardrobe] Error fetching items:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Re-fetch whenever screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchWardrobe(activeCategory, searchQuery, onlyFavorites, 1, false);
    }, [activeCategory, onlyFavorites])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchWardrobe(activeCategory, searchQuery, onlyFavorites, 1, true);
  };

  const handleCategorySelect = (category: ClothingCategory) => {
    setActiveCategory(category);
    fetchWardrobe(category, searchQuery, onlyFavorites, 1, false);
  };

  const handleSearchSubmit = () => {
    fetchWardrobe(activeCategory, searchQuery, onlyFavorites, 1, false);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    fetchWardrobe(activeCategory, '', onlyFavorites, 1, false);
  };

  const handleToggleFavoriteFilter = () => {
    const next = !onlyFavorites;
    setOnlyFavorites(next);
    fetchWardrobe(activeCategory, searchQuery, next, 1, false);
  };

  const handleToggleItemFavorite = async (id: string) => {
    try {
      await apiToggleFavorite(id);
      // Update local state
      setItems((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isFavorite: !item.isFavorite } : item
        )
      );
    } catch (err) {
      console.warn('[Wardrobe] Error toggling item favorite:', err);
    }
  };

  const handleItemPress = (item: ClothingItem) => {
    router.push({
      pathname: '/clothing/[id]',
      params: { id: item._id },
    });
  };

  const handleAddItem = () => {
    router.push('/add-clothing');
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/welcome');
  };

  const renderHeader = () => {
    return (
      <View style={styles.headerArea}>
        {/* Top Member Bar */}
        <View style={styles.topMemberBar}>
          <Pressable
            style={styles.userProfileRow}
            onPress={() => router.push('/profile')}
            accessibilityLabel="View profile"
          >
            <View style={styles.avatarCircle}>
              {user?.profileImage ? (
                <Image source={{ uri: user.profileImage }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarInitial}>
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'A'}
                </Text>
              )}
            </View>
            <View>
              <Text style={styles.greetingText}>Bonjour,</Text>
              <Text style={styles.userNameText}>{user?.fullName || 'Atelier Member'}</Text>
            </View>
          </Pressable>

          <View style={styles.headerActionsRow}>
            <CustomIconButton
              icon={
                <Heart
                  size={17}
                  color={onlyFavorites ? colors.error : colors.primaryText}
                  fill={onlyFavorites ? colors.error : 'transparent'}
                  strokeWidth={1.8}
                />
              }
              onPress={handleToggleFavoriteFilter}
              variant={onlyFavorites ? 'tinted' : 'outline'}
              size="sm"
              accessibilityLabel="Filter favorites"
            />
            <CustomIconButton
              icon={<BarChart3 size={16} color={colors.primaryText} strokeWidth={1.8} />}
              onPress={() => router.push('/insights')}
              variant="outline"
              size="sm"
              accessibilityLabel="Wardrobe analytics"
            />
            <CustomIconButton
              icon={<Settings size={16} color={colors.primaryText} strokeWidth={1.8} />}
              onPress={() => router.push('/settings')}
              variant="outline"
              size="sm"
              accessibilityLabel="Settings"
            />
          </View>
        </View>

        {/* Weather & Style Pill Banner */}
        <Pressable
          style={styles.weatherBanner}
          onPress={() => router.push('/weather-style')}
        >
          <View style={styles.weatherBannerLeft}>
            <Sun size={15} color={colors.accentDark} style={{ marginRight: 6 }} />
            <Text style={styles.weatherBannerText}>
              Weather & Style • Meteorological fashion guidance
            </Text>
          </View>
          <ArrowRight size={13} color={colors.accentDark} />
        </Pressable>

        {/* Heading & Add Piece Button */}
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.mainTitle}>My Wardrobe</Text>
            <Text style={styles.itemCountText}>
              {totalCount} {totalCount === 1 ? 'curated piece' : 'curated pieces'}
            </Text>
          </View>

          <Pressable
            onPress={handleAddItem}
            style={({ pressed }) => [
              styles.addPieceButton,
              { opacity: pressed ? 0.9 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Add new clothing item"
          >
            <Plus size={16} color={colors.white} strokeWidth={2.2} />
            <Text style={styles.addPieceButtonText}>ADD PIECE</Text>
          </Pressable>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={16} color={colors.secondaryText} strokeWidth={1.8} style={styles.searchIcon} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            placeholder="Search by name, color, or style..."
            placeholderTextColor={colors.tertiaryText}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={handleClearSearch} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={16} color={colors.secondaryText} strokeWidth={2} />
            </Pressable>
          )}
        </View>

        {/* Category Horizontal Filter Pills */}
        <View style={styles.categoriesWrapper}>
          <FlatList
            data={CATEGORIES}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.key}
            contentContainerStyle={styles.categoriesContent}
            renderItem={({ item }) => {
              const isActive = activeCategory === item.key;
              return (
                <Pressable
                  onPress={() => handleCategorySelect(item.key)}
                  style={[
                    styles.categoryPill,
                    isActive && styles.categoryPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryPillText,
                      isActive && styles.categoryPillTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (loading) return null;

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconCircle}>
          <Shirt size={32} color={colors.accent} strokeWidth={1.5} />
        </View>
        <Text style={styles.emptyTitle}>
          {searchQuery
            ? 'No Pieces Found'
            : onlyFavorites
            ? 'No Favorites Saved'
            : 'Your Wardrobe is Empty'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {searchQuery
            ? `No wardrobe items matching "${searchQuery}". Try a different keyword or category.`
            : onlyFavorites
            ? 'Tap the heart icon on any piece to save it to your curated favorites.'
            : 'Digitize your existing collection with AI recognition and rediscover the timeless pieces you already own.'}
        </Text>

        {!searchQuery && !onlyFavorites && (
          <View style={styles.emptyActionArea}>
            <PrimaryButton
              title="ADD YOUR FIRST PIECE"
              variant="primary"
              size="md"
              icon={<Plus size={16} color={colors.white} strokeWidth={2.2} />}
              onPress={handleAddItem}
            />
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
        renderItem={({ item }) => (
          <ClothingCard
            item={item}
            onPress={() => handleItemPress(item)}
            onToggleFavorite={handleToggleItemFavorite}
          />
        )}
      />

      {loading && !refreshing && items.length === 0 && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Opening your wardrobe atelier...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xxl * 2,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  headerArea: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  topMemberBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  userProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.secondaryBackground,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarInitial: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 18,
    color: colors.primaryText,
  },
  greetingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  userNameText: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 16,
    color: colors.primaryText,
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.base,
  },
  mainTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 32,
    lineHeight: 38,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
  },
  itemCountText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: 2,
  },
  addPieceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: borderRadius.button,
  },
  addPieceButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
    marginLeft: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.button,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: spacing.md,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    paddingVertical: 0,
  },
  categoriesWrapper: {
    marginHorizontal: -spacing.screenPadding,
    marginBottom: spacing.sm,
  },
  categoriesContent: {
    paddingHorizontal: spacing.screenPadding,
    gap: 8,
  },
  categoryPill: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryPillActive: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  categoryPillText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  categoryPillTextActive: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 1.5,
    paddingHorizontal: spacing.lg,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(180, 154, 122, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 24,
    color: colors.primaryText,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.body,
    color: colors.secondaryText,
    textAlign: 'center',
    maxWidth: 290,
  },
  emptyActionArea: {
    marginTop: spacing.xl,
    width: 220,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(247, 244, 238, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99,
  },
  loadingText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginTop: 12,
  },
  weatherBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    marginBottom: spacing.md,
    ...shadows.subtle,
  },
  weatherBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weatherBannerText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wide,
  },
});
