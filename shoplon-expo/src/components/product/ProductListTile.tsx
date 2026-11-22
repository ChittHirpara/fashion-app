// Shoplon Expo - Replicated ProductListTile
// Source: Flutter lib/screens/product/views/components/product_list_tile.dart

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { MiniRightIcon } from '../icons/HomeIcons';
import {
  ProductTileIcon,
  DeliveryTileIcon,
  ReturnTileIcon,
  ChatTileIcon,
  SizeGuideTileIcon,
  StoresTileIcon,
} from '../icons/ProductIcons';

interface ProductListTileProps {
  title: string;
  svgType: 'product' | 'delivery' | 'return' | 'chat' | 'sizeguide' | 'stores';
  isShowBottomBorder?: boolean;
  onPress?: () => void;
}

export const ProductListTile: React.FC<ProductListTileProps> = ({
  title,
  svgType,
  isShowBottomBorder = false,
  onPress,
}) => {
  const { colors, isDark } = useTheme();

  const renderIcon = () => {
    const iconColor = colors.text;
    switch (svgType) {
      case 'product':
        return <ProductTileIcon color={iconColor} size={22} />;
      case 'delivery':
        return <DeliveryTileIcon color={iconColor} size={22} />;
      case 'return':
        return <ReturnTileIcon color={iconColor} size={22} />;
      case 'chat':
        return <ChatTileIcon color={iconColor} size={22} />;
      case 'sizeguide':
        return <SizeGuideTileIcon color={iconColor} size={22} />;
      case 'stores':
        return <StoresTileIcon color={iconColor} size={22} />;
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.divider,
          { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9' },
        ]}
      />
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={styles.tileRow}
      >
        <View style={styles.leadingBox}>{renderIcon()}</View>
        <AppText style={[styles.title, { color: colors.text }]}>{title}</AppText>
        <MiniRightIcon
          color={isDark ? 'rgba(255, 255, 255, 0.45)' : '#A2A2A5'}
          size={20}
        />
      </TouchableOpacity>
      {isShowBottomBorder && (
        <View
          style={[
            styles.divider,
            { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9' },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  divider: {
    height: 1,
    width: '100%',
  },
  tileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  leadingBox: {
    width: 32,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
});
