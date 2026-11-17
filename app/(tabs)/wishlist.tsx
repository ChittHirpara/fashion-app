import React from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react-native';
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

export default function WishlistScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { wishlist, toggleWishlist, addToCart } = useShop();

  const handleMoveToBag = (product: Product) => {
    addToCart(product);
    toggleWishlist(product);
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Heart size={32} color={colors.accentDark} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>YOUR WISHLIST IS EMPTY</Text>
      <Text style={styles.emptySubtitle}>
        Save your favourite editorial pieces, tailoring, and footwear as you browse our
        collections.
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

  const renderItem = ({ item, index }: { item: Product; index: number }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 40).duration(280)}
      style={styles.wishlistCard}
    >
      <Pressable
        style={styles.imageBox}
        onPress={() =>
          router.push({ pathname: '/product/[id]', params: { id: item.id } })
        }
      >
        <Image source={{ uri: item.imageUrl }} style={styles.image} resizeMode="cover" />
      </Pressable>

      <View style={styles.infoCol}>
        <View style={styles.topRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.productName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.collectionName}>{item.collection.toUpperCase()}</Text>
          </View>
          <Pressable
            style={styles.removeBtn}
            onPress={() => toggleWishlist(item)}
            accessibilityRole="button"
            accessibilityLabel="Remove item"
          >
            <Trash2 size={16} color={colors.shopSecondaryText} />
          </Pressable>
        </View>

        <Text style={styles.priceText}>₹ {item.price.toLocaleString('en-IN')}</Text>

        <Pressable
          style={styles.moveToBagBtn}
          onPress={() => handleMoveToBag(item)}
          accessibilityRole="button"
          accessibilityLabel="Move to bag"
        >
          <ShoppingBag size={13} color={colors.white} style={{ marginRight: 6 }} />
          <Text style={styles.moveToBagBtnText}>MOVE TO BAG</Text>
        </Pressable>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <ShopHeader title="WISHLIST" />

      <FlatList
        data={wishlist}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        ListHeaderComponent={
          wishlist.length > 0 ? (
            <View style={styles.listHeader}>
              <Text style={styles.countText}>
                {wishlist.length} {wishlist.length === 1 ? 'SAVED ITEM' : 'SAVED ITEMS'}
              </Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={renderEmptyState}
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
    paddingHorizontal: spacing.lg,
    flexGrow: 1,
  },
  listHeader: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    marginBottom: spacing.md,
  },
  countText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  wishlistCard: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    gap: spacing.md,
  },
  imageBox: {
    width: 90,
    height: 120,
    backgroundColor: colors.shopSecondaryBackground,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  infoCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  productName: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  collectionName: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
    marginTop: 2,
  },
  removeBtn: {
    padding: 4,
  },
  priceText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    marginVertical: 4,
  },
  moveToBagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  moveToBagBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
    paddingHorizontal: spacing.xl,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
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
    paddingVertical: 13,
    paddingHorizontal: 22,
  },
  exploreButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
