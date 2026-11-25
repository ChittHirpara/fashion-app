// Shoplon Expo - High-Fashion Editorial Lookbook & Campaign Banner
// Visual branding showcase inspired by luxury fashion editorials (Net-a-Porter, SSENSE, Zara Studio)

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
import { MiniRightIcon } from '../icons/HomeIcons';
import { EditorialLookbook } from '../../data/products';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const LOOKBOOK_HEIGHT = SCREEN_WIDTH * 0.95;

interface EditorialLookbookCardProps {
  lookbook: EditorialLookbook;
  onPress?: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const EditorialLookbookCard: React.FC<EditorialLookbookCardProps> = ({
  lookbook,
  onPress,
}) => {
  const router = useRouter();
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 16, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 16, stiffness: 200 });
  };

  const handleCardPress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push('/on-sale');
    }
  };

  return (
    <View style={styles.wrapper}>
      <AnimatedTouchable
        activeOpacity={0.92}
        onPress={handleCardPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, animatedStyle]}
      >
        {/* Full-bleed Editorial Campaign Image */}
        <Image
          source={{ uri: lookbook.image }}
          style={styles.backgroundImage}
          resizeMode="cover"
        />

        {/* Gradient Contrast Overlay & Subtle Inner Editorial Frame */}
        <View style={styles.darkGradientOverlay} />
        <View style={styles.innerEditorialFrame} pointerEvents="none" />

        {/* Editorial Top Badge */}
        <View style={styles.topBadgeRow}>
          <View style={styles.badgePill}>
            <AppText style={styles.badgeText}>{lookbook.badge.toUpperCase()}</AppText>
          </View>
          <AppText style={styles.seasonText}>{lookbook.season.toUpperCase()}</AppText>
        </View>

        {/* Editorial Content Bottom Block */}
        <View style={styles.contentBottom}>
          <AppText style={styles.curatorText}>
            CURATED BY {lookbook.curator.toUpperCase()}
          </AppText>

          <AppText style={styles.headlineTitle}>
            {lookbook.title}
          </AppText>

          <AppText style={styles.subDescription} numberOfLines={2}>
            {lookbook.subtitle}
          </AppText>

          {/* Luxury CTA Button */}
          <View style={styles.ctaRow}>
            <View style={[styles.ctaButton, { backgroundColor: '#FFFFFF' }]}>
              <AppText style={styles.ctaButtonText}>EXPLORE LOOKBOOK</AppText>
              <View style={styles.ctaIconWrapper}>
                <MiniRightIcon color="#16161E" size={14} />
              </View>
            </View>
          </View>
        </View>
      </AnimatedTouchable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    marginVertical: 14,
  },
  container: {
    width: '100%',
    height: LOOKBOOK_HEIGHT,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111116',
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  darkGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 10, 14, 0.44)',
  },
  innerEditorialFrame: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    bottom: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    zIndex: 1,
  },
  topBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    zIndex: 2,
  },
  badgePill: {
    backgroundColor: 'rgba(17, 17, 22, 0.85)',
    borderWidth: 0.5,
    borderColor: '#C5A880',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  seasonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  contentBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
    zIndex: 2,
  },
  curatorText: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  headlineTitle: {
    fontFamily: 'GrandisExtended-Medium',
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 29,
    letterSpacing: 0.2,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  subDescription: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
    fontWeight: '400',
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 4,
  },
  ctaButtonText: {
    color: '#16161E',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  ctaIconWrapper: {
    marginLeft: 6,
  },
});
