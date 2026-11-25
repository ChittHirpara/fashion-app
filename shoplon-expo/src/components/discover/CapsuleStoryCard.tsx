// Shoplon Expo - Curated Aesthetic Capsule Story Card
// Horizontal card for Discover screen showcasing designer capsules

import React from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

export interface CapsuleStory {
  id: string;
  season: string;
  title: string;
  description: string;
  image: string;
  itemCount: number;
  categoryKey: string;
}

interface CapsuleStoryCardProps {
  story: CapsuleStory;
  onPress?: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const CapsuleStoryCard: React.FC<CapsuleStoryCardProps> = ({
  story,
  onPress,
}) => {
  const router = useRouter();
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 260 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 260 });
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push({
        pathname: '/on-sale',
        params: {
          title: story.title.toUpperCase(),
          category: story.categoryKey,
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
      <Image
        source={{ uri: story.image }}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      <View style={styles.gradientOverlay} />

      {/* Season Tag */}
      <View style={styles.topBadge}>
        <AppText style={styles.seasonText}>{story.season.toUpperCase()}</AppText>
      </View>

      {/* Content */}
      <View style={styles.bottomBlock}>
        <AppText style={styles.headlineTitle}>{story.title}</AppText>
        <AppText style={styles.description} numberOfLines={2}>
          {story.description}
        </AppText>
        <View style={styles.piecesPill}>
          <AppText style={styles.piecesText}>
            {`VIEW ${story.itemCount} PIECES →`}
          </AppText>
        </View>
      </View>
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 268,
    height: 168,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111116',
    borderWidth: 0.5,
    borderColor: 'rgba(197, 168, 128, 0.3)',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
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
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 10, 14, 0.45)',
  },
  topBadge: {
    padding: 12,
  },
  seasonText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 3,
  },
  bottomBlock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  headlineTitle: {
    fontFamily: 'GrandisExtended-Medium',
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  description: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 8,
  },
  piecesPill: {
    alignSelf: 'flex-start',
  },
  piecesText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
});
