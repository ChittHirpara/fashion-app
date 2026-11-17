import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight, Check, Heart, ShoppingBag, Sparkles } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ShopHeader } from '../../src/components/shop/ShopHeader';
import { useShop } from '../../src/context/ShopContext';
import { Product } from '../../src/types/shop';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  spacing,
} from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_PADDING = spacing.lg;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - GRID_PADDING * 2 - CARD_GAP) / 2;

export default function WishlistScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    wishlist,
    toggleWishlist,
    addToCart,
    refreshShopState,
    isLoading,
  } = useShop();

  const [refreshing, setRefreshing] = useState(false);
  const [addedItemIds, setAddedItemIds] = useState<{ [id: string]: boolean }>({});

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshShopState();
    setRefreshing(false);
  };

  const handleMoveToBag = async (product: Product) => {
    const prodId = product.id || (product as any)._id;
    // Find first in-stock size or default
    const defaultSize = product.sizes && product.sizes[0] ? product.sizes[0] : 'M';
    const defaultColor = product.colors && product.colors[0]?.name ? product.colors[0].name : 'Default';

    const result = await addToCart(product, defaultSize, defaultColor, 1);
    if (result.success) {
      setAddedItemIds((prev) => ({ ...prev, [prodId]: true }));
      setTimeout(() => {
        setAddedItemIds((prev) => ({ ...prev, [prodId]: false }));
      }, 2500);
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Heart size={30} color={colors.accentDark} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>SAVED FOR LATER</Text>
      <Text style={styles.emptySubtitle}>
        Your wishlist is currently empty. Curate timeless tailored pieces, footwear, and accessories from our latest collections.
      </Text>
      <Pressable
        style={styles.exploreButton}
        onPress={() => router.push('/(tabs)/shop')}
        accessibilityRole="button"
        accessibilityLabel="Discover collections"
      >
        <Text style={styles.exploreButtonText}>EXPLORE NEW ARRIVALS</Text>
        <ArrowRight size={14} color={colors.white} style={{ marginLeft: 6 }} />
      </Pressable>
    </View>
  );

  const renderGridItem = ({ item, index }: { item: Product; index: number }) => {
    const prodId = item.id || (item as any)._id;
    const isAdded = !!addedItemIds[prodId];
    const isOutOfStock = item.inStock === false || (typeof item.stock === 'number' && item.stock <= 0);
    const isAvailable = item.isActive !== false && !isOutOfStock;

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 35).duration(260)}
        style={[styles.gridCard, { width: CARD_WIDTH }]}
      >
        <Pressable
          style={styles.imageContainer}
          onPress={() =>
            router.push({ pathname: '/product/[id]', params: { id: prodId } })
          }
          accessibilityRole="button"
          accessibilityLabel={`View ${item.name}`}
        >
          <Image
            source={{ uri: item.imageUrl || (item.images && item.images[0]) || '' }}
            style={styles.productImage}
            resizeMode="cover"
          />

          {/* Heart remove toggle button */}
          <Pressable
            style={styles.heartButton}
            onPress={() => toggleWishlist(item)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Remove from wishlist"
          >
            <Heart
              size={16}
              color={colors.error || '#D9383A'}
              fill={colors.error || '#D9383A'}
              strokeWidth={1.8}
            />
          </Pressable>

          {/* Status Badge */}
          {isOutOfStock ? (
            <View style={styles.outOfStockBadge}>
              <Text style={styles.outOfStockBadgeText}>SOLD OUT</Text>
            </View>
          ) : item.isNewArrival ? (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>NEW</Text>
            </View>
          ) : null}
        </Pressable>

        {/* Card Info */}
        <View style={styles.cardDetails}>
          <Text style={styles.collectionText} numberOfLines={1}>
            {((item.collection as string) || 'ATELIER').toUpperCase()}
          </Text>

          <Text style={styles.productName} numberOfLines={1}>
            {item.name}
          </Text>

          <Text style={styles.priceText}>
            ₹ {(item.price || 0).toLocaleString('en-IN')}
          </Text>

          {/* Move / Add to Bag Action */}
          <Pressable
            style={[
              styles.actionButton,
              isAdded && styles.actionButtonAdded,
              !isAvailable && styles.actionButtonDisabled,
            ]}
            onPress={() => (isAvailable && !isAdded ? handleMoveToBag(item) : null)}
            disabled={!isAvailable}
            accessibilityRole="button"
            accessibilityLabel={isAdded ? 'Added to bag' : 'Add to bag'}
          >
            {isAdded ? (
              <>
                <Check size={12} color={colors.white} style={{ marginRight: 4 }} />
                <Text style={styles.actionButtonText}>ADDED</Text>
              </>
            ) : !isAvailable ? (
              <Text style={[styles.actionButtonText, styles.actionButtonTextDisabled]}>
                UNAVAILABLE
              </Text>
            ) : (
              <>
                <ShoppingBag size={12} color={colors.white} style={{ marginRight: 4 }} />
                <Text style={styles.actionButtonText}>ADD TO BAG</Text>
              </>
            )}
          </Pressable>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <ShopHeader title="SAVED FOR LATER" />

      <FlatList
        data={wishlist}
        keyExtractor={(item) => item.id || (item as any)._id}
        renderItem={renderGridItem}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        ListHeaderComponent={
          wishlist.length > 0 ? (
            <View style={styles.listHeader}>
              <Text style={styles.headerTitle}>YOUR SAVED EDIT</Text>
              <Text style={styles.countText}>
                {wishlist.length} {wishlist.length === 1 ? 'PIECE' : 'PIECES'}
              </Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.shopPrimaryText}
            colors={[colors.shopPrimaryText]}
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
    backgroundColor: colors.shopBackground,
  },
  listContent: {
    paddingHorizontal: GRID_PADDING,
    flexGrow: 1,
    paddingTop: spacing.md,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    marginBottom: spacing.md,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  countText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  gridCard: {
    backgroundColor: colors.shopBackground,
  },
  imageContainer: {
    width: '100%',
    height: CARD_WIDTH * 1.35,
    backgroundColor: colors.shopSecondaryBackground,
    position: 'relative',
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  heartButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  newBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  newBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  outOfStockBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(23, 23, 23, 0.85)',
    paddingVertical: 3,
    alignItems: 'center',
  },
  outOfStockBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  cardDetails: {
    paddingTop: spacing.xs,
  },
  collectionText: {
    fontFamily: fonts.sans.regular,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: 2,
  },
  productName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    marginBottom: 2,
  },
  priceText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    marginBottom: spacing.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: 7,
    paddingHorizontal: 8,
    marginTop: 2,
  },
  actionButtonAdded: {
    backgroundColor: '#2E7D32',
  },
  actionButtonDisabled: {
    backgroundColor: colors.shopBorder,
  },
  actionButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  actionButtonTextDisabled: {
    color: colors.shopSecondaryText,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 90,
    paddingHorizontal: spacing.xl,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.shopSecondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 20,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  exploreButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
