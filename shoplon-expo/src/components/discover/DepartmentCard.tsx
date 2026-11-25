// Shoplon Expo - Editorial Department Visual Card
// High-fashion visual showcase for Woman's, Man's, Kid's & Accessories

import React from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { CategoryWithImage } from '../../data/categories';
import { MiniRightIcon } from '../icons/HomeIcons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 44) / 2;
const CARD_HEIGHT = CARD_WIDTH * 1.35;

interface DepartmentCardProps {
  category: CategoryWithImage;
  onPress?: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const DepartmentCard: React.FC<DepartmentCardProps> = ({
  category,
  onPress,
}) => {
  const router = useRouter();
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 15, stiffness: 280 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 280 });
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push({
        pathname: '/on-sale',
        params: {
          title: category.title.toUpperCase(),
          category: category.categoryKey,
        },
      });
    }
  };

  return (
    <AnimatedTouchable
      activeOpacity={0.9}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.container, animatedStyle]}
    >
      {/* Background High-Fashion Image */}
      <Image
        source={{ uri: category.image }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Dark Contrast Gradient Overlay */}
      <View style={styles.darkGradient} />

      {/* Item Count Top Badge */}
      <View style={styles.topBadgeRow}>
        <View style={styles.countPill}>
          <AppText style={styles.countText}>{`${category.itemCount} PIECES`}</AppText>
        </View>
      </View>

      {/* Bottom Content */}
      <View style={styles.contentBottom}>
        <AppText style={styles.titleText}>{category.title.toUpperCase()}</AppText>
        <AppText style={styles.subtitleText} numberOfLines={1}>
          {category.subtitle}
        </AppText>

        <View style={styles.exploreRow}>
          <AppText style={styles.exploreText}>SHOP NOW</AppText>
          <MiniRightIcon color="#FFFFFF" size={12} />
        </View>
      </View>
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111116',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  darkGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(12, 12, 18, 0.42)',
  },
  topBadgeRow: {
    padding: 10,
    zIndex: 2,
    alignItems: 'flex-start',
  },
  countPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  contentBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    zIndex: 2,
  },
  titleText: {
    fontFamily: 'GrandisExtended-Medium',
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  subtitleText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
    fontWeight: '500',
    marginBottom: 8,
  },
  exploreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  exploreText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});
