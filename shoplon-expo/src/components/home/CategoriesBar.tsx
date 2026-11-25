// Shoplon Expo - Replicated Categories Horizontal Scroll Bar
// Source: Flutter lib/screens/home/views/components/categories.dart
// Enhanced with tactile spring micro-interactions on pill press

import React, { useState } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme, RAW_COLORS } from '../../theme';
import { AppText } from '../AppText';
import {
  SaleIcon,
  ManIcon,
  WomanIcon,
  ChildIcon,
} from '../icons/HomeIcons';
import { DEMO_CATEGORIES, Category } from '../../data/products';

interface CategoriesBarProps {
  onSelectCategory?: (category: Category) => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function CategoryPill({
  cat,
  isActive,
  isFirst,
  isLast,
  onPress,
  renderIcon,
}: {
  cat: Category;
  isActive: boolean;
  isFirst: boolean;
  isLast: boolean;
  onPress: () => void;
  renderIcon: (icon?: string, active?: boolean) => React.ReactNode;
}) {
  const { colors, isDark } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.93, { damping: 14, stiffness: 280 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 280 });
  };

  return (
    <AnimatedTouchable
      activeOpacity={0.8}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.pillButton,
        animatedStyle,
        {
          backgroundColor: isActive
            ? isDark
              ? RAW_COLORS.champagne
              : '#111116'
            : 'transparent',
          borderColor: isActive
            ? 'transparent'
            : isDark
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(17, 17, 22, 0.14)',
          marginLeft: isFirst ? 16 : 8,
          marginRight: isLast ? 16 : 0,
        },
      ]}
    >
      {cat.svgIcon && (
        <View style={styles.iconMargin}>
          {renderIcon(cat.svgIcon, isActive)}
        </View>
      )}
      <AppText
        style={[
          styles.pillText,
          {
            color: isActive
              ? isDark
                ? '#111116'
                : '#FFFFFF'
              : isDark
              ? '#E8E8E9'
              : '#111116',
          },
        ]}
      >
        {cat.name.toUpperCase()}
      </AppText>
    </AnimatedTouchable>
  );
}

export const CategoriesBar: React.FC<CategoriesBarProps> = ({ onSelectCategory }) => {
  const { isDark } = useTheme();
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>('cat-all');

  const handlePress = (category: Category) => {
    setSelectedId(category.id);
    if (category.route) {
      router.push(category.route as any);
    }
    if (onSelectCategory) {
      onSelectCategory(category);
    }
  };

  const renderIcon = (svgIcon?: string, isActive = false) => {
    const iconColor = isActive
      ? isDark
        ? '#111116'
        : '#FFFFFF'
      : isDark
      ? '#FFFFFF'
      : '#111116';
    switch (svgIcon) {
      case 'sale':
        return <SaleIcon color={iconColor} size={18} />;
      case 'man':
        return <ManIcon color={iconColor} size={18} />;
      case 'woman':
        return <WomanIcon color={iconColor} size={18} />;
      case 'child':
        return <ChildIcon color={iconColor} size={18} />;
      default:
        return null;
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
    >
      {DEMO_CATEGORIES.map((cat, index) => {
        const isActive = cat.id === selectedId;
        const isFirst = index === 0;
        const isLast = index === DEMO_CATEGORIES.length - 1;

        return (
          <CategoryPill
            key={cat.id}
            cat={cat}
            isActive={isActive}
            isFirst={isFirst}
            isLast={isLast}
            onPress={() => handlePress(cat)}
            renderIcon={renderIcon}
          />
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingVertical: 4,
  },
  pillButton: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMargin: {
    marginRight: 8,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
