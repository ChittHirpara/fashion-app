import React from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BarChart3,
  Calendar,
  ChevronRight,
  CloudSun,
  Edit3,
  Heart,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Settings,
  Shield,
  Shirt,
  ShoppingBag,
  Sparkles,
  User,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '../../src/context/AuthContext';
import { useShop } from '../../src/context/ShopContext';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { cartCount, wishlist } = useShop();

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you wish to conclude your atelier session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              router.replace('/welcome');
            } catch (err) {
              console.warn('[Account] Logout error:', err);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ACCOUNT & ATELIER</Text>
        <Pressable
          style={styles.settingsBtn}
          onPress={() => router.push('/settings')}
          accessibilityRole="button"
          accessibilityLabel="Settings"
        >
          <Settings size={18} color={colors.shopPrimaryText} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(350)}>
          {/* USER PROFILE HERO CARD */}
          <View style={styles.profileHeroCard}>
            <View style={styles.avatarWrap}>
              {user?.profileImage ? (
                <Image source={{ uri: user.profileImage }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitials}>
                    {user?.fullName
                      ? user.fullName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .toUpperCase()
                          .slice(0, 2)
                      : 'RA'}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.profileInfoCol}>
              <Text style={styles.userName}>{user?.fullName || 'Atelier Member'}</Text>
              <Text style={styles.userEmail} numberOfLines={1}>
                {user?.email || 'member@rewear.ai'}
              </Text>
              {user?.role === 'admin' ? (
                <View style={[styles.tierBadge, { backgroundColor: colors.shopPrimaryText }]}>
                  <Shield size={10} color="#D4AF37" style={{ marginRight: 4 }} />
                  <Text style={[styles.tierBadgeText, { color: colors.cardBackground }]}>
                    ATELIER ADMINISTRATOR
                  </Text>
                </View>
              ) : (
                <View style={styles.tierBadge}>
                  <Sparkles size={10} color={colors.accentDark} style={{ marginRight: 4 }} />
                  <Text style={styles.tierBadgeText}>REWEAR ATELIER MEMBER</Text>
                </View>
              )}
            </View>

            <Pressable
              style={styles.editProfileBtn}
              onPress={() => router.push('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Edit profile"
            >
              <Edit3 size={16} color={colors.shopPrimaryText} />
            </Pressable>
          </View>

          {/* SHOPPING QUICK SUMMARY STRIP */}
          <View style={styles.quickMetricsStrip}>
            <Pressable
              style={styles.metricItem}
              onPress={() => router.push('/cart')}
            >
              <ShoppingBag size={18} color={colors.shopPrimaryText} />
              <Text style={styles.metricValue}>{cartCount}</Text>
              <Text style={styles.metricLabel}>IN BAG</Text>
            </Pressable>

            <View style={styles.metricDivider} />

            <Pressable
              style={styles.metricItem}
              onPress={() => router.push('/(tabs)/wishlist')}
            >
              <Heart size={18} color={colors.shopPrimaryText} />
              <Text style={styles.metricValue}>{wishlist.length}</Text>
              <Text style={styles.metricLabel}>SAVED PIECES</Text>
            </Pressable>

            <View style={styles.metricDivider} />

            <Pressable
              style={styles.metricItem}
              onPress={() => router.push('/(tabs)/closet')}
            >
              <Shirt size={18} color={colors.shopPrimaryText} />
              <Text style={styles.metricValue}>CLOSET</Text>
              <Text style={styles.metricLabel}>DIGITIZED</Text>
            </Pressable>
          </View>

          {/* SECTION 1: WARDROBE & AI STYLING INTELLIGENCE */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionKicker}>WARDROBE & AI INTELLIGENCE</Text>

            <View style={styles.menuCard}>
              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/(tabs)/closet')}
              >
                <View style={styles.iconCircle}>
                  <Shirt size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>My Digital Closet</Text>
                  <Text style={styles.menuSub}>View, add, and organize wardrobe pieces</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/outfits')}
              >
                <View style={styles.iconCircle}>
                  <Sparkles size={16} color={colors.accentDark} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>AI Outfit Generator</Text>
                  <Text style={styles.menuSub}>Curate outfits from your clothes</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/chat')}
              >
                <View style={styles.iconCircle}>
                  <MessageSquare size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>AI Personal Stylist</Text>
                  <Text style={styles.menuSub}>Bespoke advice & outfit consultations</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/planner')}
              >
                <View style={styles.iconCircle}>
                  <Calendar size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Outfit Calendar & Diary</Text>
                  <Text style={styles.menuSub}>Plan future looks & track wear rotation</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/weather-style')}
              >
                <View style={styles.iconCircle}>
                  <CloudSun size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Weather & Climate Styling</Text>
                  <Text style={styles.menuSub}>Meteorological fashion adaptation</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/insights')}
              >
                <View style={styles.iconCircle}>
                  <BarChart3 size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Capsule Analytics & Insights</Text>
                  <Text style={styles.menuSub}>Wardrobe utilization % & rotation metrics</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>
            </View>
          </View>

          {/* SECTION 2: SHOPPING & ORDERS */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionKicker}>SHOPPING & ATELIER</Text>

            <View style={styles.menuCard}>
              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/orders' as any)}
              >
                <View style={styles.iconCircle}>
                  <Package size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>My Orders & Dispatches</Text>
                  <Text style={styles.menuSub}>Track timeline, status, and view invoices</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/addresses' as any)}
              >
                <View style={styles.iconCircle}>
                  <MapPin size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Saved Destinations</Text>
                  <Text style={styles.menuSub}>Manage delivery addresses & postal PINs</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/cart')}
              >
                <View style={styles.iconCircle}>
                  <ShoppingBag size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Shopping Bag</Text>
                  <Text style={styles.menuSub}>
                    {cartCount} {cartCount === 1 ? 'item' : 'items'} awaiting checkout
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/(tabs)/wishlist')}
              >
                <View style={styles.iconCircle}>
                  <Heart size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Saved Wishlist</Text>
                  <Text style={styles.menuSub}>
                    {wishlist.length} curated editorial garments
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/profile')}
              >
                <View style={styles.iconCircle}>
                  <User size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Style Identity Preferences</Text>
                  <Text style={styles.menuSub}>Aesthetic tags, department & favorite colors</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>
            </View>
          </View>

          {/* SECTION: ATELIER MANAGEMENT CONSOLE (ADMIN ONLY) */}
          {user?.role === 'admin' && (
            <View style={styles.menuSection}>
              <Text
                style={[
                  styles.sectionKicker,
                  { color: colors.shopPrimaryText, fontWeight: '700' },
                ]}
              >
                ADMIN ATELIER MANAGEMENT
              </Text>

              <View
                style={[
                  styles.menuCard,
                  { borderColor: colors.shopPrimaryText, borderWidth: 1.5 },
                ]}
              >
                <Pressable
                  style={styles.menuRow}
                  onPress={() => router.push('/admin' as any)}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: colors.shopPrimaryText },
                    ]}
                  >
                    <Shield size={16} color={colors.cardBackground} />
                  </View>
                  <View style={styles.menuTextCol}>
                    <Text style={[styles.menuTitle, { fontWeight: '700' }]}>
                      Atelier Management Console
                    </Text>
                    <Text style={styles.menuSub}>
                      Overview KPIs, catalog, inventory & order fulfillment
                    </Text>
                  </View>
                  <ChevronRight size={16} color={colors.shopPrimaryText} />
                </Pressable>
              </View>
            </View>
          )}

          {/* SECTION 3: SECURITY & ACCOUNT */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionKicker}>ACCOUNT & SECURITY</Text>

            <View style={styles.menuCard}>
              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/settings')}
              >
                <View style={styles.iconCircle}>
                  <Settings size={16} color={colors.shopPrimaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Settings & Password</Text>
                  <Text style={styles.menuSub}>Security, notifications & privacy policy</Text>
                </View>
                <ChevronRight size={16} color={colors.shopSecondaryText} />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable style={styles.menuRow} onPress={handleLogout}>
                <View style={[styles.iconCircle, { backgroundColor: '#FBEBEB' }]}>
                  <LogOut size={16} color={colors.error} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={[styles.menuTitle, { color: colors.error }]}>Sign Out</Text>
                  <Text style={styles.menuSub}>Conclude current atelier session</Text>
                </View>
                <ChevronRight size={16} color={colors.error} />
              </Pressable>
            </View>
          </View>

          {/* FOOTER */}
          <View style={styles.footerWrap}>
            <Text style={styles.footerBrand}>REWEAR AI</Text>
            <Text style={styles.footerTag}>Discover Your Style. Shop Smarter.</Text>
            <Text style={styles.footerVer}>Version 1.0.0 (Commerce Atelier)</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.shopSecondaryBackground,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.shopBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  settingsBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },

  /* Profile Hero Card */
  profileHeroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopBackground,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    marginBottom: spacing.md,
  },
  avatarWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    overflow: 'hidden',
    backgroundColor: colors.shopSecondaryBackground,
    marginRight: spacing.md,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopPrimaryText,
  },
  avatarInitials: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.white,
  },
  profileInfoCol: {
    flex: 1,
  },
  userName: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.shopPrimaryText,
  },
  userEmail: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.shopSecondaryText,
    marginTop: 1,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  tierBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  editProfileBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Quick Metrics Strip */
  quickMetricsStrip: {
    flexDirection: 'row',
    backgroundColor: colors.shopBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.shopPrimaryText,
    marginTop: 4,
  },
  metricLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wide,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: '60%',
    backgroundColor: colors.shopBorder,
    alignSelf: 'center',
  },

  /* Menu Section */
  menuSection: {
    marginBottom: spacing.lg,
  },
  sectionKicker: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
    marginLeft: 2,
  },
  menuCard: {
    backgroundColor: colors.shopBackground,
    borderWidth: 1,
    borderColor: colors.shopBorder,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  iconCircle: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopSecondaryBackground,
    marginRight: spacing.md,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.shopPrimaryText,
  },
  menuSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
    marginTop: 1,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.shopBorder,
    marginLeft: 56,
  },

  /* Footer */
  footerWrap: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  footerBrand: {
    fontFamily: fonts.serif.bold,
    fontSize: 14,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.editorial,
  },
  footerTag: {
    fontFamily: fonts.serif.italic,
    fontSize: 11,
    color: colors.shopSecondaryText,
    marginTop: 3,
  },
  footerVer: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    marginTop: 5,
  },
});
