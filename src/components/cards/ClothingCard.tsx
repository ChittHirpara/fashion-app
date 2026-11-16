import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Heart } from 'lucide-react-native';
import { ClothingItem } from '../../types/wardrobe';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  lineHeights,
  borderRadius,
  spacing,
  shadows,
} from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - spacing.screenPadding * 2 - 12) / 2;

export interface ClothingCardProps {
  item: ClothingItem;
  onPress: () => void;
  onToggleFavorite?: (id: string) => void;
}

export const ClothingCard: React.FC<ClothingCardProps> = ({
  item,
  onPress,
  onToggleFavorite,
}) => {
  const [isFav, setIsFav] = useState(item.isFavorite);

  const handleHeartPress = (e: any) => {
    e.stopPropagation?.();
    setIsFav(!isFav);
    onToggleFavorite?.(item._id);
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          width: CARD_WIDTH,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, category ${item.category}`}
    >
      {/* Photograph Container */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />

        {/* Favorite Heart Button */}
        <Pressable
          onPress={handleHeartPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.heartButton}
          accessibilityRole="button"
          accessibilityLabel={isFav ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart
            size={16}
            color={isFav ? colors.error : colors.primaryText}
            fill={isFav ? colors.error : 'transparent'}
            strokeWidth={1.8}
          />
        </Pressable>

        {/* Wear Count Badge if worn */}
        {item.wearCount > 0 && (
          <View style={styles.wearBadge}>
            <Text style={styles.wearBadgeText}>{item.wearCount}x worn</Text>
          </View>
        )}
      </View>

      {/* Meta Text Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.categoryLabel}>{item.category.toUpperCase()}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {item.name}
        </Text>
        {item.primaryColor ? (
          <Text style={styles.colorSubtext}>
            {item.primaryColor.charAt(0).toUpperCase() + item.primaryColor.slice(1)}
            {item.subcategory ? ` • ${item.subcategory}` : ''}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: 14,
    ...(shadows.subtle as object),
  },
  imageContainer: {
    width: '100%',
    height: CARD_WIDTH * 1.25,
    backgroundColor: colors.secondaryBackground,
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  heartButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...(shadows.subtle as object),
  },
  wearBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(41, 39, 34, 0.75)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: borderRadius.pill,
  },
  wearBadgeText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.white,
    letterSpacing: letterSpacing.normal,
  },
  infoContainer: {
    padding: 10,
  },
  categoryLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 3,
  },
  name: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 15,
    lineHeight: 18,
    color: colors.primaryText,
    marginBottom: 2,
  },
  colorSubtext: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
});
