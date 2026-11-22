// Shoplon Expo - Replicated ProductColorSelector Component
// Source: Flutter lib/screens/product/views/components/selected_colors.dart & color_dot.dart

import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { CheckmarkIcon } from '../icons/ProductIcons';

interface ProductColorSelectorProps {
  colors?: string[];
  selectedIndex: number;
  onSelectColor: (index: number) => void;
}

const DEFAULT_COLORS = [
  '#EA6262', // Coral Red
  '#B1CC63', // Olive Green
  '#FFBF5F', // Warm Amber
  '#9FE1DD', // Mint Aqua
  '#C482DB', // Lavender Purple
];

export const ProductColorSelector: React.FC<ProductColorSelectorProps> = ({
  colors = DEFAULT_COLORS,
  selectedIndex,
  onSelectColor,
}) => {
  const { colors: themeColors } = useTheme();

  return (
    <View style={styles.container}>
      <AppText style={[styles.heading, { color: themeColors.text }]}>
        Select Color
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollRow}
      >
        {colors.map((colorHex, index) => {
          const isSelected = index === selectedIndex;
          return (
            <TouchableOpacity
              key={index}
              activeOpacity={0.75}
              onPress={() => onSelectColor(index)}
              style={[
                styles.outerRing,
                {
                  borderColor: isSelected
                    ? themeColors.primary
                    : 'transparent',
                },
              ]}
            >
              <View style={[styles.colorCircle, { backgroundColor: colorHex }]}>
                {isSelected && <CheckmarkIcon size={14} color="#FFFFFF" />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  heading: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  scrollRow: {
    paddingHorizontal: 16,
    gap: 12,
  },
  outerRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  colorCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
