import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Calendar,
  ChevronLeft,
  DollarSign,
  Mail,
  Package,
  RefreshCw,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '../../src/context/AuthContext';
import { adminService } from '../../src/services/adminService';
import { AdminCustomer } from '../../src/types/admin';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

export default function AdminCustomersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchCustomers = useCallback(async () => {
    try {
      const params: any = { limit: 50 };
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const res = await adminService.getCustomers(params);
      setCustomers(res.customers || []);
      setTotalCount(res.total || 0);
    } catch (err: any) {
      console.error('[AdminCustomers] Fetch error:', err);
      Alert.alert('Directory Error', err?.message || 'Could not load clients');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCustomers();
  };

  if (user?.role !== 'admin') {
    return (
      <View style={[styles.centerContainer, { paddingTop: insets.top }]}>
        <Text style={styles.deniedText}>Access restricted to administrators.</Text>
      </View>
    );
  }

  const collectiveSpend = customers.reduce((acc, c) => acc + (c.totalSpentRupees || 0), 0);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.headerIconBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <ChevronLeft size={22} color={colors.shopPrimaryText} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>CLIENT DIRECTORY</Text>
          <Text style={styles.headerSub}>
            {totalCount} {totalCount === 1 ? 'MEMBER' : 'MEMBERS'}
          </Text>
        </View>

        <Pressable
          style={styles.headerIconBtn}
          onPress={onRefresh}
          accessibilityRole="button"
          accessibilityLabel="Refresh"
        >
          <RefreshCw size={18} color={colors.shopPrimaryText} />
        </Pressable>
      </View>

      {/* Spend & Member Banner */}
      <View style={styles.metricsBanner}>
        <View style={styles.metricCol}>
          <Text style={styles.metricVal}>{totalCount}</Text>
          <Text style={styles.metricLbl}>TOTAL CLIENTS</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricCol}>
          <Text style={styles.metricVal}>₹{collectiveSpend.toLocaleString('en-IN')}</Text>
          <Text style={styles.metricLbl}>VERIFIED SPEND</Text>
        </View>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchBarWrap}>
        <Search size={16} color={colors.shopSecondaryText} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by client name or email..."
          placeholderTextColor={colors.shopSecondaryText}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          autoCapitalize="none"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} style={styles.clearBtn}>
            <X size={14} color={colors.shopSecondaryText} />
          </Pressable>
        )}
      </View>

      {/* Customers List */}
      {loading && !refreshing ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="small" color={colors.shopPrimaryText} />
          <Text style={styles.loadingText}>ACCESSING CLIENT DIRECTORY...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + spacing.xxxl },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.shopPrimaryText}
            />
          }
        >
          <Animated.View entering={FadeIn.duration(200)}>
            {customers.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Users size={36} color={colors.shopSecondaryText} />
                <Text style={styles.emptyTitle}>NO CLIENTS FOUND</Text>
                <Text style={styles.emptySub}>
                  No client records matched the search query.
                </Text>
              </View>
            ) : (
              <View style={styles.customersList}>
                {customers.map((c) => {
                  const initials = c.fullName
                    ? c.fullName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)
                    : 'CL';

                  const joinedDate = new Date(c.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  });

                  const lastOrderStr = c.lastOrderDate
                    ? new Date(c.lastOrderDate).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'No orders yet';

                  const isAdmin = c.role === 'admin';

                  return (
                    <View key={c._id} style={styles.customerCard}>
                      <View style={styles.cardHeaderRow}>
                        <View style={styles.avatarWrap}>
                          <Text style={styles.avatarText}>{initials}</Text>
                        </View>

                        <View style={styles.nameCol}>
                          <View style={styles.titleBadgeRow}>
                            <Text style={styles.clientName}>{c.fullName}</Text>
                            <View
                              style={[
                                styles.roleBadge,
                                isAdmin ? styles.badgeAdmin : styles.badgeCustomer,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.roleBadgeText,
                                  isAdmin ? styles.badgeAdminText : styles.badgeCustomerText,
                                ]}
                              >
                                {c.role.toUpperCase()}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.clientEmail}>{c.email}</Text>
                        </View>
                      </View>

                      {/* Lifetime Performance Strip */}
                      <View style={styles.metricsStrip}>
                        <View style={styles.stripMetric}>
                          <ShoppingBag size={12} color={colors.shopSecondaryText} />
                          <Text style={styles.stripVal}>{c.totalOrders}</Text>
                          <Text style={styles.stripLbl}>ORDERS</Text>
                        </View>

                        <View style={styles.stripDivider} />

                        <View style={styles.stripMetric}>
                          <DollarSign size={12} color={colors.shopSecondaryText} />
                          <Text style={styles.stripVal}>
                            ₹{(c.totalSpentRupees || 0).toLocaleString('en-IN')}
                          </Text>
                          <Text style={styles.stripLbl}>VERIFIED SPEND</Text>
                        </View>

                        <View style={styles.stripDivider} />

                        <View style={styles.stripMetric}>
                          <Calendar size={12} color={colors.shopSecondaryText} />
                          <Text style={styles.stripVal}>{joinedDate}</Text>
                          <Text style={styles.stripLbl}>MEMBER SINCE</Text>
                        </View>
                      </View>

                      {/* Style Preferences (if available) */}
                      {c.stylePreferences && c.stylePreferences.length > 0 && (
                        <View style={styles.prefWrap}>
                          <Text style={styles.prefTitle}>STYLE AESTHETICS:</Text>
                          <View style={styles.prefChipsRow}>
                            {c.stylePreferences.map((pref, idx) => (
                              <View key={idx} style={styles.prefChip}>
                                <Text style={styles.prefChipText}>{pref}</Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      )}

                      <View style={styles.cardFooter}>
                        <Text style={styles.lastOrderText}>
                          Latest Order: {lastOrderStr}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </Animated.View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  deniedText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.shopSecondaryText,
  },
  loadingText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.shopSecondaryText,
    marginTop: spacing.md,
    letterSpacing: letterSpacing.wider,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    backgroundColor: colors.background,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  headerSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: 1,
  },
  metricsBanner: {
    flexDirection: 'row',
    backgroundColor: colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    paddingVertical: spacing.sm,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricVal: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.shopPrimaryText,
  },
  metricLbl: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    backgroundColor: colors.shopBorder,
  },
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
    paddingVertical: 4,
  },
  clearBtn: {
    padding: 6,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.shopPrimaryText,
    marginTop: spacing.md,
    letterSpacing: letterSpacing.wider,
  },
  emptySub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.shopSecondaryText,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  customersList: {
    gap: spacing.md,
  },
  customerCard: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    padding: spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  avatarWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.shopPrimaryText,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontFamily: fonts.sans.bold,
    fontSize: 14,
    color: colors.cardBackground,
  },
  nameCol: {
    flex: 1,
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clientName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.shopPrimaryText,
  },
  roleBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  badgeAdmin: {
    backgroundColor: '#FEF3C7',
  },
  badgeCustomer: {
    backgroundColor: '#F3F4F6',
  },
  roleBadgeText: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    letterSpacing: letterSpacing.wider,
  },
  badgeAdminText: {
    color: '#92400E',
  },
  badgeCustomerText: {
    color: '#4B5563',
  },
  clientEmail: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    marginTop: 1,
  },
  metricsStrip: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    paddingVertical: spacing.sm,
    marginVertical: spacing.xs,
  },
  stripMetric: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  stripVal: {
    fontFamily: fonts.serif.bold,
    fontSize: 12,
    color: colors.shopPrimaryText,
  },
  stripLbl: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
  },
  stripDivider: {
    width: 1,
    backgroundColor: colors.shopBorder,
  },
  prefWrap: {
    marginTop: spacing.sm,
  },
  prefTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: 4,
  },
  prefChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  prefChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
  },
  prefChipText: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopPrimaryText,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
    marginTop: spacing.sm,
    paddingTop: spacing.xs,
  },
  lastOrderText: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
  },
});
