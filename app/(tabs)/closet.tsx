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
  Calendar,
  MessageSquare,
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

export default function MyClosetScreen() {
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
      console.warn('[MyCloset] Error fetching items:', error);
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
      setItems((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isFavorite: !item.isFavorite } : item
        )
      );
    } catch (err) {
      console.warn('[MyCloset] Error toggling item favorite:', err);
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

        {/* AI Quick Access Banner Grid */}
        <View style={styles.aiNavRow}>
          <Pressable
            style={styles.aiNavPill}
            onPress={() => router.push('/outfits')}
          >
            <Sparkles size={14} color={colors.accentDark} style={{ marginRight: 6 }} />
            <Text style={styles.aiNavPillText}>AI Generator</Text>
          </Pressable>

          <Pressable
            style={styles.aiNavPill}
            onPress={() => router.push('/chat')}
          >
            <MessageSquare size={14} color={colors.accentDark} style={{ marginRight: 6 }} />
            <Text style={styles.aiNavPillText}>AI Stylist</Text>
          </Pressable>

          <Pressable
            style={styles.aiNavPill}
            onPress={() => router.push('/planner')}
          >
            <Calendar size={14} color={colors.accentDark} style={{ marginRight: 6 }} />
            <Text style={styles.aiNavPillText}>Planner</Text>
          </Pressable>

          <Pressable
            style={styles.aiNavPill}
            onPress={() => router.push('/weather-style')}
          >
            <Sun size={14} color={colors.accentDark} style={{ marginRight: 6 }} />
            <Text style={styles.aiNavPillText}>Weather</Text>
          </Pressable>
        </View>

        {/* Heading & Add Piece Button */}
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.mainTitle}>My Closet</Text>
            <Text style={styles.itemCountText}>
              {totalCount} {totalCount === 1 ? 'curated piece' : 'curated pieces'}
            </Text>
          </View>
          <Pressable style={styles.addPieceButton} onPress={handleAddItem}>
            <Plus size={16} color={colors.white} strokeWidth={2.5} />
            <Text style={styles.addPieceButtonText}>Add Piece</Text>
          </Pressable>
        </View>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Search size={18} color={colors.secondaryText} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by color, fabric, or style..."
            placeholderTextColor={colors.secondaryText}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={handleClearSearch} hitSlop={8}>
              <X size={16} color={colors.secondaryText} />
            </Pressable>
          )}
        </View>

        {/* Category Horizontal Filter */}
        <View style={styles.categoriesWrapper}>
          <FlatList
            horizontal
            data={CATEGORIES}
            keyExtractor={(item) => item.key}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
            renderItem={({ item }) => {
              const isActive = activeCategory === item.key;
              return (
                <Pressable
                  style={[
                    styles.categoryPill,
                    isActive && styles.categoryPillActive,
                  ]}
                  onPress={() => handleCategorySelect(item.key)}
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
          <Shirt size={36} color={colors.accent} strokeWidth={1.5} />
        </View>
        <Text style={styles.emptyTitle}>
          {onlyFavorites
            ? 'No Favorites Marked'
            : searchQuery
            ? 'No Garments Found'
            : 'Your Closet is Empty'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {onlyFavorites
            ? 'Tap the heart icon on any garment to collect your essential looks.'
            : searchQuery
            ? `No wardrobe pieces match "${searchQuery}". Try different keywords.`
            : 'Start building your digital capsule wardrobe. Add photographs of garments you already own.'}
        </Text>
        {!onlyFavorites && !searchQuery && (
          <PrimaryButton
            title="Digitize First Piece"
            onPress={handleAddItem}
            icon={<Plus size={18} color={colors.white} />}
            style={styles.emptyButton}
          />
        )}
      </View>
    );
  };

  const renderItem = ({ item, index }: { item: ClothingItem; index: number }) => {
    return (
      <Animated.View
        entering={FadeInDown.delay(index * 40).duration(300)}
        style={styles.gridItemWrapper}
      >
        <ClothingCard
          item={item}
          onPress={() => handleItemPress(item)}
          onToggleFavorite={() => handleToggleItemFavorite(item._id)}
        />
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        columnWrapperStyle={items.length > 0 ? styles.columnWrapper : undefined}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.screenPadding,
    flexGrow: 1,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: spacing.cardGap,
  },
  gridItemWrapper: {
    width: (SCREEN_WIDTH - spacing.screenPadding * 2 - spacing.cardGap) / 2,
  },
  headerArea: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  topMemberBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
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
  aiNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: 6,
  },
  aiNavPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.subtle,
  },
  aiNavPillText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.primaryText,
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
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: spacing.xl,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.secondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,
  },
  emptyTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.bodySmall,
    color: colors.secondaryText,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  emptyButton: {
    minWidth: 200,
  },
});
