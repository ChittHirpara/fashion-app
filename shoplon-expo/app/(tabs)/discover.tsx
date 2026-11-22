// Shoplon Expo - Tab 2: Discover / Catalog Screen
// Replicated from Flutter lib/screens/discover/views/discover_screen.dart
// Enhanced with Luxury Editorial Departments, Visual Capsules & High-Fashion Branding

import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme';
import { AppText } from '../../src/components/AppText';
import { SearchForm } from '../../src/components/search/SearchForm';
import { ExpansionCategory } from '../../src/components/discover/ExpansionCategory';
import { DepartmentCard } from '../../src/components/discover/DepartmentCard';
import { CapsuleStoryCard } from '../../src/components/discover/CapsuleStoryCard';
import {
  DEMO_DISCOVER_CATEGORIES,
  DEMO_CATEGORIES_WITH_IMAGE,
  CURATED_CAPSULES,
} from '../../src/data/categories';

const TRENDING_TAGS = [
  { label: 'All On Sale', category: 'all' },
  { label: 'New In', category: 'new-in' },
  { label: 'Trench Coats', category: 'outerwear' },
  { label: 'Linen Dresses', category: 'dresses' },
  { label: 'Cashmere', category: 'knitwear' },
  { label: 'Leather Bags', category: 'bags' },
  { label: 'Sneakers', category: 'footwear' },
];

export default function DiscoverScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleTagPress = (category: string, label: string) => {
    router.push({
      pathname: '/on-sale',
      params: {
        title: label.toUpperCase(),
        category,
      },
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* 1. Search Bar Input Header */}
      <View style={styles.searchHeaderWrapper}>
        <SearchForm editable={false} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 36 },
        ]}
      >
        {/* 2. Trending Quick Filter Tags */}
        <Animated.View
          entering={FadeInDown.delay(50).duration(450)}
          style={styles.tagsContainer}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tagsScroll}
          >
            {TRENDING_TAGS.map((tag, idx) => (
              <TouchableOpacity
                key={idx}
                activeOpacity={0.75}
                onPress={() => handleTagPress(tag.category, tag.label)}
                style={[
                  styles.tagPill,
                  {
                    backgroundColor: isDark ? '#1C1C25' : '#F2F2F5',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#E6E6EA',
                  },
                ]}
              >
                <AppText style={[styles.tagText, { color: colors.text }]}>
                  {`# ${tag.label}`}
                </AppText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* 3. Editorial Department Cards (2x2 Grid) */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(450)}
          style={styles.sectionBlock}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <AppText
                style={[
                  styles.sectionOverline,
                  { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
                ]}
              >
                CURATED COLLECTIONS
              </AppText>
              <AppText style={[styles.sectionHeading, { color: colors.text }]}>
                Shop by Department
              </AppText>
            </View>
          </View>

          <View style={styles.departmentsGrid}>
            {DEMO_CATEGORIES_WITH_IMAGE.map((dept) => (
              <View key={dept.id} style={styles.deptItem}>
                <DepartmentCard category={dept} />
              </View>
            ))}
          </View>
        </Animated.View>

        {/* 4. Curated Aesthetic Capsules (Horizontal Scroll) */}
        <Animated.View
          entering={FadeInDown.delay(150).duration(450)}
          style={styles.sectionBlock}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <AppText
                style={[
                  styles.sectionOverline,
                  { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
                ]}
              >
                SEASONAL HIGHLIGHTS
              </AppText>
              <AppText style={[styles.sectionHeading, { color: colors.text }]}>
                Aesthetic Capsules
              </AppText>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.capsulesScroll}
          >
            {CURATED_CAPSULES.map((capsule, index) => (
              <View
                key={capsule.id}
                style={{
                  marginLeft: index === 0 ? 16 : 10,
                  marginRight: index === CURATED_CAPSULES.length - 1 ? 16 : 0,
                }}
              >
                <CapsuleStoryCard story={capsule} />
              </View>
            ))}
          </ScrollView>
        </Animated.View>

        {/* 5. Hierarchical Category Accordion List */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(450)}
          style={styles.sectionBlock}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <AppText
                style={[
                  styles.sectionOverline,
                  { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
                ]}
              >
                COMPLETE DIRECTORY
              </AppText>
              <AppText style={[styles.sectionHeading, { color: colors.text }]}>
                Explore All Categories
              </AppText>
            </View>
          </View>

          {DEMO_DISCOVER_CATEGORIES.map((cat, index) => (
            <ExpansionCategory
              key={cat.id}
              title={cat.title}
              svgIcon={cat.svgIcon}
              subCategories={cat.subCategories}
              itemCount={cat.itemCount}
              defaultExpanded={index === 0}
            />
          ))}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 4,
  },
  searchHeaderWrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  tagsContainer: {
    paddingVertical: 6,
  },
  tagsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tagPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  sectionBlock: {
    marginTop: 18,
  },
  sectionHeaderRow: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionOverline: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  departmentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    rowGap: 12,
  },
  deptItem: {
    marginBottom: 2,
  },
  capsulesScroll: {
    paddingVertical: 4,
  },
});
