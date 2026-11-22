// Shoplon Expo - Replicated ExpansionCategory (Accordion category item)
// Source: Flutter lib/screens/discover/views/components/expansion_category.dart
// Enhanced with Luxury Boutique Styling, Item Count Badges & Tactile Micro-Interactions

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { SaleIcon, ChildIcon } from '../icons/HomeIcons';
import { ManAndWomanIcon, AccessoriesIcon } from '../icons/ProductIcons';
import { SubCategory } from '../../data/categories';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface ExpansionCategoryProps {
  title: string;
  svgIcon: 'sale' | 'man_woman' | 'child' | 'accessories';
  subCategories: SubCategory[];
  defaultExpanded?: boolean;
  itemCount?: number;
}

export const ExpansionCategory: React.FC<ExpansionCategoryProps> = ({
  title,
  svgIcon,
  subCategories,
  defaultExpanded = false,
  itemCount,
}) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded((prev) => !prev);
  };

  const handleSubCategoryPress = (subCat: SubCategory) => {
    if (subCat.route) {
      router.push(subCat.route as any);
    } else {
      router.push({
        pathname: '/on-sale',
        params: {
          title: subCat.title,
          category: subCat.categoryKey || 'all',
        },
      });
    }
  };

  const renderIcon = () => {
    const iconColor = colors.primary;
    switch (svgIcon) {
      case 'sale':
        return <SaleIcon color={iconColor} size={20} />;
      case 'man_woman':
        return <ManAndWomanIcon color={iconColor} size={20} />;
      case 'child':
        return <ChildIcon color={iconColor} size={20} />;
      case 'accessories':
        return <AccessoriesIcon color={iconColor} size={20} />;
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAEAED',
        },
      ]}
    >
      {/* Category Header Row */}
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={toggleExpand}
        style={styles.headerRow}
      >
        <View
          style={[
            styles.iconWrapper,
            {
              backgroundColor: isDark ? 'rgba(123, 97, 255, 0.15)' : '#F0EEFF',
            },
          ]}
        >
          {renderIcon()}
        </View>

        <View style={styles.titleColumn}>
          <AppText style={[styles.title, { color: colors.text }]}>
            {title}
          </AppText>
          {itemCount && (
            <AppText
              style={[
                styles.itemCountText,
                { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
              ]}
            >
              {`${itemCount} items curated`}
            </AppText>
          )}
        </View>

        <View
          style={[
            styles.chevronPill,
            {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F4F4F6',
            },
          ]}
        >
          <AppText style={[styles.chevronText, { color: colors.primary }]}>
            {isExpanded ? '▲' : '▼'}
          </AppText>
        </View>
      </TouchableOpacity>

      {/* Expanded SubCategories List */}
      {isExpanded && (
        <View
          style={[
            styles.childrenContainer,
            { borderTopColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F0F0F3' },
          ]}
        >
          {subCategories.map((sub, index) => {
            const isLast = index === subCategories.length - 1;
            return (
              <View key={sub.id}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleSubCategoryPress(sub)}
                  style={styles.subCategoryTile}
                >
                  <AppText style={[styles.subCategoryTitle, { color: colors.text }]}>
                    {sub.title}
                  </AppText>

                  <View style={styles.subCategoryRight}>
                    {sub.itemCount !== undefined && (
                      <View
                        style={[
                          styles.countBadge,
                          {
                            backgroundColor: isDark
                              ? 'rgba(255, 255, 255, 0.08)'
                              : '#F0F0F4',
                          },
                        ]}
                      >
                        <AppText
                          style={[
                            styles.countBadgeText,
                            {
                              color: isDark
                                ? 'rgba(255, 255, 255, 0.7)'
                                : '#666670',
                            },
                          ]}
                        >
                          {sub.itemCount}
                        </AppText>
                      </View>
                    )}
                    <AppText
                      style={[
                        styles.rightChevron,
                        { color: isDark ? 'rgba(255, 255, 255, 0.3)' : '#BBBBC0' },
                      ]}
                    >
                      ›
                    </AppText>
                  </View>
                </TouchableOpacity>

                {!isLast && (
                  <View
                    style={[
                      styles.divider,
                      {
                        backgroundColor: isDark
                          ? 'rgba(255, 255, 255, 0.06)'
                          : '#F2F2F5',
                      },
                    ]}
                  />
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  iconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleColumn: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  itemCountText: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  chevronPill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronText: {
    fontSize: 10,
    fontWeight: '700',
  },
  childrenContainer: {
    borderTopWidth: 1,
    paddingVertical: 4,
    paddingLeft: 16,
    paddingRight: 16,
  },
  subCategoryTile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  subCategoryTitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  subCategoryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  rightChevron: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
