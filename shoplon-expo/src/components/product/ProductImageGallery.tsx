// Shoplon Expo - Replicated Product Image Gallery
// Aspect ratio 1:1 with image peek and floating dot indicator pill
// Source: Flutter lib/screens/product/views/components/product_images.dart

import React, { useState } from 'react';
import {
  View,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useTheme } from '../../theme';

interface ProductImageGalleryProps {
  images: string[];
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_WIDTH = SCREEN_WIDTH * 0.9;
const IMAGE_HEIGHT = Math.round(SCREEN_WIDTH * 1.15);

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({ images }) => {
  const { colors, isDark } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / IMAGE_WIDTH);
    if (index >= 0 && index < images.length && index !== currentIndex) {
      setCurrentIndex(index);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={IMAGE_WIDTH + 16}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={styles.scrollContent}
      >
        {images.map((imgUri, index) => (
          <View key={index} style={styles.imageCard}>
            <Image
              source={{ uri: imgUri }}
              style={styles.image}
              resizeMode="cover"
            />
          </View>
        ))}
      </ScrollView>

      {/* Floating Dot Indicator Pill (bottom-right) */}
      {images.length > 1 && (
        <View
          style={[
            styles.dotPill,
            { backgroundColor: colors.surface },
          ]}
        >
          {images.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === currentIndex
                      ? colors.primary
                      : isDark
                      ? 'rgba(255, 255, 255, 0.25)'
                      : 'rgba(0, 0, 0, 0.2)',
                  width: i === currentIndex ? 8 : 6,
                  height: i === currentIndex ? 8 : 6,
                },
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: IMAGE_HEIGHT,
    position: 'relative',
    backgroundColor: '#F3F3F4',
  },
  scrollContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  imageCard: {
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT - 24,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 16,
    backgroundColor: '#E8E8E9',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  dotPill: {
    position: 'absolute',
    bottom: 24,
    right: SCREEN_WIDTH * 0.12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 50,
    gap: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  dot: {
    borderRadius: 4,
  },
});
