// Shoplon Expo - Base Medium & Runway Hero Banner with Optional Ken Burns Zoom

import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface BannerMProps {
  image: string;
  onPress?: () => void;
  height?: number;
  kenBurns?: boolean;
  children?: React.ReactNode;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DEFAULT_BANNER_HEIGHT = SCREEN_WIDTH / 1.87;

export const BannerM: React.FC<BannerMProps> = ({
  image,
  onPress,
  height = DEFAULT_BANNER_HEIGHT,
  kenBurns = false,
  children,
}) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!kenBurns) {
      scale.value = 1;
      return;
    }
    scale.value = withRepeat(
      withSequence(
        withTiming(1.07, { duration: 7500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 7500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [kenBurns]);

  const imageAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <TouchableOpacity
      activeOpacity={0.94}
      onPress={onPress}
      style={[styles.container, { height }]}
    >
      <Animated.Image
        source={{ uri: image }}
        style={[styles.image, kenBurns ? imageAnimStyle : null]}
        resizeMode="cover"
      />
      <View style={styles.topScrim} />
      <View style={styles.bottomScrim} />
      <View style={styles.content}>{children}</View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111116',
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
  topScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 10, 14, 0.22)',
  },
  bottomScrim: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '58%',
    backgroundColor: 'rgba(10, 10, 14, 0.42)',
  },
  content: {
    flex: 1,
    position: 'relative',
    zIndex: 2,
  },
});
