// Shoplon Expo - Replicated ProductSizeSelector Component
// Source: Flutter lib/screens/product/views/components/selected_size.dart

import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

interface ProductSizeSelectorProps {
  sizes?: string[];
  selectedIndex: number;
  onSelectSize: (index: number) => void;
}

const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export const ProductSizeSelector: React.FC<ProductSizeSelectorProps> = ({
  sizes = DEFAULT_SIZES,
  selectedIndex,
  onSelectSize,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <AppText style={[styles.heading, { color: colors.text }]}>
        Select Size
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollRow}
      >
        {sizes.map((sizeStr, index) => {
          const isSelected = index === selectedIndex;
          return (
            <TouchableOpacity
              key={sizeStr}
              activeOpacity={0.75}
              onPress={() => onSelectSize(index)}
              style={[
                styles.sizeCircle,
                {
                  borderColor: isSelected
                    ? colors.primary
                    : isDark
                    ? 'rgba(255, 255, 255, 0.15)'
                    : '#E8E8E9',
                  backgroundColor: isSelected
                    ? isDark
                      ? 'rgba(123, 97, 255, 0.15)'
                      : 'rgba(123, 97, 255, 0.08)'
                    : 'transparent',
                },
              ]}
            >
              <AppText
                style={[
                  styles.sizeText,
                  {
                    color: isSelected
                      ? colors.primary
                      : colors.text,
                    fontWeight: isSelected ? '700' : '500',
                  },
                ]}
              >
                {sizeStr}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  heading: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  scrollRow: {
    paddingHorizontal: 16,
    gap: 10,
  },
  sizeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeText: {
    fontSize: 12,
  },
});
