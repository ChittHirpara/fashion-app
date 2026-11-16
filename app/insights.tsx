import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Award,
  BarChart2,
  Calendar,
  Check,
  ChevronRight,
  Flame,
  PieChart,
  Plus,
  RotateCw,
  Shirt,
  Sparkles,
  TrendingUp,
  User as UserIcon,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import {
  apiGetAnalyticsOverview,
  apiGetCategoryAnalytics,
  apiGetLeastWornClothing,
  apiGetMonthlyActivity,
  apiGetMostWornClothing,
} from '../src/services/analyticsService';
import {
  AnalyticsOverview,
  CategoryAnalyticItem,
  MonthlyActivityItem,
  RankedClothingItem,
} from '../src/types/analytics';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function WardrobeInsightsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [categories, setCategories] = useState<CategoryAnalyticItem[]>([]);
  const [mostWorn, setMostWorn] = useState<RankedClothingItem[]>([]);
  const [leastWorn, setLeastWorn] = useState<RankedClothingItem[]>([]);
  const [monthlyActivity, setMonthlyActivity] = useState<MonthlyActivityItem[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);

      const [resOv, resCat, resMost, resLeast, resMonth] = await Promise.all([
        apiGetAnalyticsOverview(),
        apiGetCategoryAnalytics(),
        apiGetMostWornClothing(5),
        apiGetLeastWornClothing(5),
        apiGetMonthlyActivity(),
      ]);

      if (resOv.success) setOverview(resOv.overview);
      if (resCat.success) setCategories(resCat.categories);
      if (resMost.success) setMostWorn(resMost.items);
      if (resLeast.success) setLeastWorn(resLeast.items);
      if (resMonth.success) setMonthlyActivity(resMonth.monthlyActivity);
    } catch (error) {
      console.warn('[WardrobeInsights] Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAnalytics(false);
    }, [fetchAnalytics])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAnalytics(true);
  };

  // Find max wear count for normalizing monthly histogram bars
  const maxMonthlyWears = Math.max(
    1,
    ...monthlyActivity.map((m) => m.wearCount)
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
      >
        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          >
            <ArrowLeft size={20} color={colors.primaryText} />
          </Pressable>

          <Pressable
            style={styles.profileButton}
            onPress={() => router.push('/profile')}
            accessibilityLabel="Profile"
          >
            <UserIcon size={18} color={colors.primaryText} />
          </Pressable>
        </View>

        {/* Header Title */}
        <View style={styles.header}>
          <Text style={styles.headerKicker}>CAPSULE METRICS & ROTATION</Text>
          <Text style={styles.headerTitle}>Wardrobe Insights</Text>
          <Text style={styles.headerDescription}>
            Factual analytics tracking rotation efficiency, favorite silhouettes, and capsule utilization.
          </Text>
        </View>

        {/* Loading Spinner */}
        {loading && !refreshing && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.loadingText}>Computing wardrobe analytics...</Text>
          </View>
        )}

        {!loading && overview && (
          <Animated.View entering={FadeIn.duration(400)}>
            {/* High-Level 4-Metric Grid */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricCard}>
                <Shirt size={18} color={colors.accent} style={{ marginBottom: 6 }} />
                <Text style={styles.metricNumber}>{overview.totalClothingItems}</Text>
                <Text style={styles.metricLabel}>TOTAL PIECES</Text>
              </View>

              <View style={styles.metricCard}>
                <Check size={18} color={colors.success} style={{ marginBottom: 6 }} />
                <Text style={styles.metricNumber}>{overview.confirmedOutfitsWorn}</Text>
                <Text style={styles.metricLabel}>LOOKS WORN</Text>
              </View>

              <View style={styles.metricCard}>
                <TrendingUp size={18} color={colors.accentDark} style={{ marginBottom: 6 }} />
                <Text style={styles.metricNumber}>{overview.wardrobeUtilization}%</Text>
                <Text style={styles.metricLabel}>UTILIZATION</Text>
              </View>

              <View style={styles.metricCard}>
                <Sparkles size={18} color={colors.warning} style={{ marginBottom: 6 }} />
                <Text style={styles.metricNumber}>{overview.unwornGarmentsCount}</Text>
                <Text style={styles.metricLabel}>UNWORN PIECES</Text>
              </View>
            </View>

            {/* Editorial Fashion Insights Card */}
            {overview.insights && overview.insights.length > 0 && (
              <View style={styles.insightsCard}>
                <View style={styles.insightsHeader}>
                  <Sparkles size={16} color={colors.accent} style={{ marginRight: 6 }} />
                  <Text style={styles.insightsKicker}>EDITORIAL OBSERVATIONS</Text>
                </View>
                {overview.insights.map((insight, idx) => (
                  <View key={`insight-${idx}`} style={styles.insightRow}>
                    <View style={styles.insightBullet} />
                    <Text style={styles.insightText}>{insight}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Category Distribution Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <PieChart size={17} color={colors.accent} style={{ marginRight: 6 }} />
                <Text style={styles.sectionTitle}>CATEGORY BREAKDOWN</Text>
              </View>

              <View style={styles.categoriesCard}>
                {categories.map((cat) => (
                  <View key={cat.category} style={styles.categoryRow}>
                    <View style={styles.categoryLabelCol}>
                      <Text style={styles.categoryName}>{cat.displayName}</Text>
                      <Text style={styles.categoryCount}>
                        {cat.itemCount} {cat.itemCount === 1 ? 'item' : 'items'} • {cat.totalWears} wears
                      </Text>
                    </View>

                    {/* Visual Progress Bar */}
                    <View style={styles.barWrapper}>
                      <View style={styles.barBackground}>
                        <View
                          style={[
                            styles.barFill,
                            { width: `${Math.max(4, cat.percentage)}%` },
                          ]}
                        />
                      </View>
                    </View>

                    <Text style={styles.categoryPercent}>{cat.percentage}%</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Monthly Activity Histogram / Bar Chart */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <BarChart2 size={17} color={colors.accent} style={{ marginRight: 6 }} />
                <Text style={styles.sectionTitle}>MONTHLY ROTATION ACTIVITY</Text>
              </View>

              <View style={styles.monthlyCard}>
                <View style={styles.histogramContainer}>
                  {monthlyActivity.map((monthItem) => {
                    const heightPercent =
                      maxMonthlyWears > 0
                        ? Math.max(12, Math.round((monthItem.wearCount / maxMonthlyWears) * 100))
                        : 12;

                    return (
                      <View key={monthItem.key} style={styles.histogramCol}>
                        <Text style={styles.histogramCount}>{monthItem.wearCount}</Text>
                        <View style={styles.histogramTrack}>
                          <View
                            style={[
                              styles.histogramBar,
                              { height: `${heightPercent}%` },
                              monthItem.wearCount > 0 && styles.histogramBarActive,
                            ]}
                          />
                        </View>
                        <Text style={styles.histogramLabel}>{monthItem.month}</Text>
                      </View>
                    );
                  })}
                </View>
                <Text style={styles.monthlyFooterText}>
                  Confirmed outfit wear events logged in your style calendar
                </Text>
              </View>
            </View>

            {/* Most Worn Pieces (Hero Silhouettes) */}
            {mostWorn.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Flame size={17} color={colors.accent} style={{ marginRight: 6 }} />
                  <Text style={styles.sectionTitle}>MOST FREQUENTLY WORN</Text>
                </View>

                {mostWorn.map((item, index) => (
                  <Pressable
                    key={item._id}
                    style={styles.pieceCard}
                    onPress={() => router.push({ pathname: '/clothing/[id]', params: { id: item._id } })}
                  >
                    <View style={styles.rankBadge}>
                      <Text style={styles.rankBadgeText}>#{index + 1}</Text>
                    </View>

                    <Image source={{ uri: item.imageUrl }} style={styles.pieceImage} />

                    <View style={styles.pieceInfo}>
                      <Text style={styles.pieceName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.pieceSub}>
                        {item.category.toUpperCase()} • {item.primaryColor || 'Neutral'}
                      </Text>
                    </View>

                    <View style={styles.wearCountPill}>
                      <Text style={styles.wearCountPillText}>
                        {item.wearCount} {item.wearCount === 1 ? 'wear' : 'wears'}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Least Worn Pieces (Capsule Rediscovery) */}
            {leastWorn.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <RotateCw size={17} color={colors.accent} style={{ marginRight: 6 }} />
                  <Text style={styles.sectionTitle}>CAPSULE REDISCOVERY (LEAST WORN)</Text>
                </View>

                <Text style={styles.rediscoverySub}>
                  Give these neglected pieces a fresh look by styling them into upcoming outfits.
                </Text>

                {leastWorn.map((item) => (
                  <Pressable
                    key={item._id}
                    style={styles.pieceCard}
                    onPress={() => router.push({ pathname: '/clothing/[id]', params: { id: item._id } })}
                  >
                    <Image source={{ uri: item.imageUrl }} style={styles.pieceImage} />

                    <View style={styles.pieceInfo}>
                      <Text style={styles.pieceName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.pieceSub}>
                        {item.category.toUpperCase()} •{' '}
                        {item.wearCount === 0 ? 'Never worn' : `Worn ${item.wearCount} times`}
                      </Text>
                    </View>

                    <Pressable
                      style={styles.stylePieceBtn}
                      onPress={() => router.push('/(tabs)/outfits')}
                    >
                      <Sparkles size={12} color={colors.accentDark} style={{ marginRight: 4 }} />
                      <Text style={styles.stylePieceBtnText}>Style</Text>
                    </Pressable>
                  </Pressable>
                ))}
              </View>
            )}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  /* Top Navigation Bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButton: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Header */
  header: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  headerKicker: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 4,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h1,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 4,
  },
  headerDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    lineHeight: 18,
  },

  /* 4-Metric Grid */
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  metricCard: {
    width: (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm) / 2,
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.subtle,
  },
  metricNumber: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.primaryText,
    marginBottom: 2,
  },
  metricLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },

  /* Narrative Insights Card */
  insightsCard: {
    backgroundColor: colors.backgroundDeep || '#EDE5D8',
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginBottom: spacing.xl,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  insightsKicker: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  insightBullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.accent,
    marginTop: 7,
    marginRight: 8,
  },
  insightText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    lineHeight: 18,
  },

  /* Section Common */
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },

  /* Category Breakdown Card */
  categoriesCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.subtle,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  categoryLabelCol: {
    width: 100,
  },
  categoryName: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  categoryCount: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
  },
  barWrapper: {
    flex: 1,
    marginHorizontal: spacing.sm,
  },
  barBackground: {
    height: 8,
    backgroundColor: colors.secondaryBackground,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: borderRadius.full,
  },
  categoryPercent: {
    width: 36,
    textAlign: 'right',
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },

  /* Monthly Histogram Card */
  monthlyCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.subtle,
  },
  histogramContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    paddingTop: 10,
    paddingBottom: 4,
  },
  histogramCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  histogramCount: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.secondaryText,
    marginBottom: 4,
  },
  histogramTrack: {
    width: 24,
    height: 80,
    backgroundColor: colors.secondaryBackground,
    borderRadius: borderRadius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  histogramBar: {
    width: '100%',
    backgroundColor: colors.borderStrong,
    borderRadius: borderRadius.sm,
  },
  histogramBarActive: {
    backgroundColor: colors.primaryText,
  },
  histogramLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    marginTop: 6,
  },
  monthlyFooterText: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: spacing.md,
  },

  /* Pieces Ranked Cards */
  pieceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
    ...shadows.subtle,
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  rankBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
  },
  pieceImage: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.secondaryBackground,
    marginRight: spacing.sm,
  },
  pieceInfo: {
    flex: 1,
  },
  pieceName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    marginBottom: 2,
  },
  pieceSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
  },
  wearCountPill: {
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  wearCountPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
  },
  rediscoverySub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginBottom: spacing.sm,
    lineHeight: 16,
  },
  stylePieceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
  },
  stylePieceBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.accentDark,
  },

  /* Loading */
  loadingBox: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: spacing.sm,
  },
});
