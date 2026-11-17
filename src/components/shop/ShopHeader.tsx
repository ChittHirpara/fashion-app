import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Search, ShoppingBag } from 'lucide-react-native';
import { useShop } from '../../context/ShopContext';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../../theme';

interface ShopHeaderProps {
  title?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  showSearch?: boolean;
  onSearchPress?: () => void;
  transparent?: boolean;
}

export const ShopHeader: React.FC<ShopHeaderProps> = ({
  title,
  showBack = false,
  onBackPress,
  showSearch = true,
  onSearchPress,
  transparent = false,
}) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartCount } = useShop();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/(tabs)/shop');
    }
  };

  const handleSearch = () => {
    if (onSearchPress) {
      onSearchPress();
    } else {
      router.push('/(tabs)/shop');
    }
  };

  const handleOpenCart = () => {
    router.push('/cart');
  };

  return (
    <View
      style={[
        styles.headerContainer,
        { paddingTop: insets.top + spacing.xs },
        transparent ? styles.headerTransparent : styles.headerSolid,
      ]}
    >
      <View style={styles.headerInner}>
        {showBack ? (
          <View style={styles.leftWithBack}>
            <Pressable
              style={styles.backButton}
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={10}
            >
              <ChevronLeft size={24} color={colors.shopPrimaryText} strokeWidth={1.8} />
            </Pressable>
            {title ? (
              <Text style={styles.customTitleWithBack} numberOfLines={1}>
                {title}
              </Text>
            ) : (
              <View style={styles.brandRow}>
                <Text style={styles.brandText}>REWEAR AI</Text>
              </View>
            )}
          </View>
        ) : (
          <Pressable onPress={() => router.push('/(tabs)')} style={styles.titleBox}>
            {title ? (
              <Text style={styles.customTitle}>{title}</Text>
            ) : (
              <View style={styles.brandRow}>
                <Text style={styles.brandText}>REWEAR AI</Text>
                <Text style={styles.brandSub}>ATELIER</Text>
              </View>
            )}
          </Pressable>
        )}

        {/* Action Icons */}
        <View style={styles.actionsRow}>
          {showSearch && (
            <Pressable
              style={styles.iconButton}
              onPress={handleSearch}
              accessibilityRole="button"
              accessibilityLabel="Search catalog"
            >
              <Search size={20} color={colors.shopPrimaryText} strokeWidth={1.8} />
            </Pressable>
          )}

          <Pressable
            style={styles.iconButton}
            onPress={handleOpenCart}
            accessibilityRole="button"
            accessibilityLabel="Shopping bag"
          >
            <ShoppingBag size={20} color={colors.shopPrimaryText} strokeWidth={1.8} />
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {cartCount > 99 ? '99+' : cartCount}
                </Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    zIndex: 100,
  },
  headerSolid: {
    backgroundColor: colors.shopBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  headerTransparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  titleBox: {
    justifyContent: 'center',
  },
  leftWithBack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.xs,
  },
  customTitleWithBack: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 18,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
    flexShrink: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  brandText: {
    fontFamily: fonts.serif.bold,
    fontSize: 22,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.editorial,
  },
  brandSub: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wider,
  },
  customTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h3,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 3,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.shopPrimaryText,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
    lineHeight: 11,
  },
});
