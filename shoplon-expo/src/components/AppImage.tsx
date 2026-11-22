// Shoplon Design System - AppImage (Preserved from Flutter network_image_with_loader.dart)

import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { Image as ExpoImage, ImageProps as ExpoImageProps } from 'expo-image';
import { useTheme } from '../theme';

export interface AppImageProps extends Omit<ExpoImageProps, 'style'> {
  aspectRatio?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const AppImage: React.FC<AppImageProps> = ({
  source,
  aspectRatio,
  borderRadius,
  style,
  contentFit = 'cover',
  transition = 300,
  ...props
}) => {
  const { colors, radii } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const radius = borderRadius !== undefined ? borderRadius : radii.md;

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius: radius,
          backgroundColor: colors.surface,
          ...(aspectRatio ? { aspectRatio } : {}),
        },
        style,
      ]}
    >
      <ExpoImage
        source={source}
        contentFit={contentFit}
        transition={transition}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
        style={[styles.image, { borderRadius: radius }]}
        {...props}
      />

      {isLoading && (
        <View style={[styles.loadingOverlay, { borderRadius: radius }]}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      )}

      {hasError && (
        <View style={[styles.errorOverlay, { backgroundColor: colors.surface, borderRadius: radius }]}>
          {/* Fallback container */}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
