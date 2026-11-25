// Shoplon Design System - Preview & Validation Screen (Phase 2 Test Screen)

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  useTheme,
  RAW_COLORS,
  FONTS,
} from '../src/theme';
import { useAuth } from '../src/context/AuthContext';
import {
  AppText,
  AppButton,
  AppIconButton,
  AppInput,
  AppDivider,
  AppCard,
  AppHeader,
  AppImage,
  AppLoading,
  AppSkeleton,
  AppError,
  AppEmptyState,
  AppBottomSheet,
  ProductPrice,
  DiscountTag,
  AnimatedSplashScreen,
} from '../src/components';
import { DEMO_PRODUCT_IMAGES } from '../src/assets';

export default function AppLaunchScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const auth = useAuth();

  const router = useRouter();
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const [inputText, setInputText] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'shell' | 'auth' | 'tokens' | 'components' | 'states'>('shell');
  const [isSplashDone, setIsSplashDone] = useState(false);

  const handleAnimationComplete = () => {
    setIsSplashDone(true);
  };

  useEffect(() => {
    if (!isSplashDone || !auth.isReady || preview === 'true') {
      return;
    }

    if (!auth.isOnboarded) {
      router.replace('/(auth)/onboarding');
    } else if (!auth.isAuthenticated) {
      router.replace('/(auth)/login');
    } else {
      router.replace('/(tabs)');
    }
  }, [isSplashDone, auth.isReady, auth.isOnboarded, auth.isAuthenticated, preview, router]);

  // Play luxury intro starting animation whenever app boots!
  if (!isSplashDone && preview !== 'force-preview') {
    return <AnimatedSplashScreen onAnimationComplete={handleAnimationComplete} />;
  }

  // Avoid flashing the design-system dev screen while Expo Router transitions
  if (preview !== 'true' && preview !== 'force-preview') {
    return <View style={[styles.root, { backgroundColor: colors.background }]} />;
  }

  const handleSmartLaunch = () => {
    if (!auth.isOnboarded) {
      router.push('/(auth)/onboarding');
    } else if (!auth.isAuthenticated) {
      router.push('/(auth)/login');
    } else {
      router.push('/(tabs)');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Design System Header */}
      <AppHeader
        title="SHOPLON DESIGN SYSTEM"
        rightActions={
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={toggleTheme}
            style={[styles.themeToggle, { backgroundColor: colors.surface }]}
          >
            <AppText variant="caption" color={colors.primary}>
              {isDark ? '☀️ LIGHT' : '🌙 DARK'}
            </AppText>
          </TouchableOpacity>
        }
      />

      {/* Segmented Control Tabs */}
      <View style={[styles.tabBar, { borderBottomColor: colors.borderLight }]}>
        <TouchableOpacity
          onPress={() => setActiveTab('shell')}
          style={[styles.tabItem, activeTab === 'shell' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <AppText
            variant="buttonSmall"
            color={activeTab === 'shell' ? colors.primary : colors.textMuted}
          >
            Tabs Shell
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('auth')}
          style={[styles.tabItem, activeTab === 'auth' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <AppText
            variant="buttonSmall"
            color={activeTab === 'auth' ? colors.primary : colors.textMuted}
          >
            Auth
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('tokens')}
          style={[styles.tabItem, activeTab === 'tokens' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <AppText
            variant="buttonSmall"
            color={activeTab === 'tokens' ? colors.primary : colors.textMuted}
          >
            Tokens
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('components')}
          style={[styles.tabItem, activeTab === 'components' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <AppText
            variant="buttonSmall"
            color={activeTab === 'components' ? colors.primary : colors.textMuted}
          >
            UI Kit
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('states')}
          style={[styles.tabItem, activeTab === 'states' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <AppText
            variant="buttonSmall"
            color={activeTab === 'states' ? colors.primary : colors.textMuted}
          >
            Modals
          </AppText>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'shell' && (
          <View>
            <SectionHeader title="Phase 4 & 5: Navigation Shell & Home Screen" />
            <AppText variant="bodySmall" color={colors.textSecondary} style={styles.sectionSubtitle}>
              Recreated original Flutter EntryPoint & HomeScreen with auto-advancing carousel, live countdown timer, and product feed.
            </AppText>

            {/* Main EntryPoint Launch Card */}
            <AppCard variant="elevated" style={{ marginBottom: 16, backgroundColor: isDark ? '#1D1D26' : '#F6F6F9' }}>
              <AppText variant="sectionHeading" color={colors.primary}>
                🚀 Launch Phase 5 Home Screen (/(tabs))
              </AppText>
              <AppText variant="bodyMedium" color={colors.textSecondary} style={{ marginVertical: 8 }}>
                Experience the faithful Flutter HomeScreen migration: 4s Offers Carousel, Categories pill bar, Popular Products, Live 8hr Flash Sale countdown, Mid & Bottom banners, Most Popular horizontal cards, and synchronized Bookmarks.
              </AppText>
              <AppButton
                title="Enter Shoplon Home Screen (/(tabs))"
                variant="elevated"
                onPress={() => router.push('/(tabs)')}
              />
            </AppCard>

            {/* Phase 6 Discover, Product Details & Modals */}
            <AppCard variant="outlined" style={{ marginBottom: 16 }}>
              <AppText variant="sectionHeading">Phase 6 Discover & Product Flow</AppText>
              <AppText variant="bodySmall" color={colors.textSecondary} style={{ marginVertical: 6 }}>
                Test newly migrated Discover, Product Details, Buy Now, Size Guide, and Returns:
              </AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                <AppButton
                  title="📂 Discover Catalog"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push('/(tabs)/discover')}
                />
                <AppButton
                  title="👗 Product Details"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push({ pathname: '/product-details', params: { id: 'pop-1' } })}
                />
                <AppButton
                  title="⚡ Buy Now Modal / Flow"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push({ pathname: '/buy-now', params: { id: 'pop-1' } })}
                />
                <AppButton
                  title="📏 Size Guide"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push('/size-guide')}
                />
                <AppButton
                  title="🔄 Product Returns"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push('/product-returns')}
                />
                <AppButton
                  title="🔥 On Sale"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push('/on-sale')}
                />
                <AppButton
                  title="👶 Kids"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push('/kids')}
                />
              </View>
            </AppCard>

            {/* Direct Tab Jumps */}
            <AppCard variant="outlined" style={{ marginBottom: 16 }}>
              <AppText variant="sectionHeading">Direct Tab Access</AppText>
              <AppText variant="bodySmall" color={colors.textSecondary} style={{ marginVertical: 6 }}>
                Test individual tab routes directly:
              </AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                <AppButton title="1. Shop (Home)" variant="outlined" size="sm" onPress={() => router.push('/(tabs)')} />
                <AppButton title="2. Discover" variant="outlined" size="sm" onPress={() => router.push('/(tabs)/discover')} />
                <AppButton title="3. Bookmark" variant="outlined" size="sm" onPress={() => router.push('/(tabs)/bookmark')} />
                <AppButton title="4. Cart" variant="outlined" size="sm" onPress={() => router.push('/(tabs)/cart')} />
                <AppButton title="5. Profile" variant="outlined" size="sm" onPress={() => router.push('/(tabs)/profile')} />
              </View>
            </AppCard>

            {/* Header Actions */}
            <AppCard variant="outlined" style={{ marginBottom: 16 }}>
              <AppText variant="sectionHeading">Header Actions</AppText>
              <AppText variant="bodySmall" color={colors.textSecondary} style={{ marginVertical: 6 }}>
                Recreated Flutter AppBar actions:
              </AppText>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <AppButton
                  title="🔍 Search Modal (/search)"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push('/search')}
                />
                <AppButton
                  title="🔔 Notifications (/notifications)"
                  variant="outlined"
                  size="sm"
                  onPress={() => router.push('/notifications')}
                />
              </View>
            </AppCard>

            {/* Auth State & Persistence */}
            <AppCard variant="outlined" style={{ marginBottom: 16 }}>
              <AppText variant="sectionHeading">Auth & Onboarding Persistence</AppText>
              <View style={{ marginVertical: 8, gap: 4 }}>
                <AppText variant="bodyMedium">
                  • Onboarding Complete:{' '}
                  <AppText variant="bodyMedium" color={auth.isOnboarded ? '#00C569' : '#EB5757'}>
                    {auth.isOnboarded ? 'YES' : 'NO'}
                  </AppText>
                </AppText>
                <AppText variant="bodyMedium">
                  • User Authenticated:{' '}
                  <AppText variant="bodyMedium" color={auth.isAuthenticated ? '#00C569' : '#EB5757'}>
                    {auth.isAuthenticated ? `YES (${auth.user?.email})` : 'NO (Guest)'}
                  </AppText>
                </AppText>
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                <AppButton
                  title="Smart Route Launch"
                  variant="elevated"
                  size="sm"
                  onPress={handleSmartLaunch}
                />
                <AppButton
                  title="Reset State"
                  variant="text"
                  size="sm"
                  onPress={() => {
                    auth.resetOnboarding();
                    Alert.alert('Reset Complete', 'Onboarding & Auth state cleared in AsyncStorage.');
                  }}
                />
              </View>
            </AppCard>
          </View>
        )}
        {activeTab === 'auth' && (
          <View>
            <SectionHeader title="Phase 3 Migrated Auth Screens" />
            <AppText variant="bodySmall" color={colors.textSecondary} style={styles.sectionSubtitle}>
              Tap any screen below to experience the faithful Flutter UI migration.
            </AppText>

            <AppCard variant="outlined" style={{ marginBottom: 14 }}>
              <AppText variant="sectionHeading">1. Onboarding Screen</AppText>
              <AppText variant="bodyMedium" color={colors.textSecondary} style={{ marginVertical: 6 }}>
                5 native slides with alternating text/image layout, vertical dot indicators, skip and circle next button.
              </AppText>
              <AppButton
                title="Launch Onboarding Screen"
                variant="elevated"
                size="sm"
                onPress={() => router.push('/(auth)/onboarding')}
              />
            </AppCard>

            <AppCard variant="outlined" style={{ marginBottom: 14 }}>
              <AppText variant="sectionHeading">2. Login Screen</AppText>
              <AppText variant="bodyMedium" color={colors.textSecondary} style={{ marginVertical: 6 }}>
                Hero banner illustration, email & password validation, SVG prefix icons, and forgot password navigation.
              </AppText>
              <AppButton
                title="Launch Login Screen"
                variant="elevated"
                size="sm"
                onPress={() => router.push('/(auth)/login')}
              />
            </AppCard>

            <AppCard variant="outlined" style={{ marginBottom: 14 }}>
              <AppText variant="sectionHeading">3. Sign Up Screen</AppText>
              <AppText variant="bodyMedium" color={colors.textSecondary} style={{ marginVertical: 6 }}>
                Hero banner, registration fields, interactive Terms of Service checkbox, and login switch.
              </AppText>
              <AppButton
                title="Launch Sign Up Screen"
                variant="elevated"
                size="sm"
                onPress={() => router.push('/(auth)/signup')}
              />
            </AppCard>

            <AppCard variant="outlined" style={{ marginBottom: 14 }}>
              <AppText variant="sectionHeading">4. Password Recovery Flow</AppText>
              <AppText variant="bodyMedium" color={colors.textSecondary} style={{ marginVertical: 6 }}>
                3-stage recovery flow: Email request → 4-digit OTP code with countdown → New password reset.
              </AppText>
              <AppButton
                title="Launch Password Recovery Flow"
                variant="elevated"
                size="sm"
                onPress={() => router.push('/(auth)/forgot-password')}
              />
            </AppCard>
          </View>
        )}
        {activeTab === 'tokens' && (
          <View>
            {/* 1. BRAND COLORS */}
            <SectionHeader title="1. Brand & Theme Colors" />
            <AppText variant="bodySmall" color={colors.textSecondary} style={styles.sectionSubtitle}>
              Preserved from Flutter constants.dart (Primary #7B61FF, Price Cyan #31B0D8)
            </AppText>

            <View style={styles.colorGrid}>
              <ColorSwatch name="Primary Brand" hex={RAW_COLORS.primary} textColor="#FFF" />
              <ColorSwatch name="Material Swatch" hex={RAW_COLORS.primaryMaterial} textColor="#FFF" />
              <ColorSwatch name="Price Cyan" hex={RAW_COLORS.priceCyan} textColor="#FFF" />
              <ColorSwatch name="Success Mint" hex={RAW_COLORS.success} textColor="#FFF" />
              <ColorSwatch name="Warning Amber" hex={RAW_COLORS.warning} textColor="#000" />
              <ColorSwatch name="Error Coral" hex={RAW_COLORS.error} textColor="#FFF" />
            </View>

            <AppText variant="caption" color={colors.textMuted} style={styles.subsectionTitle}>
              NEUTRAL BLACK RAMP
            </AppText>
            <View style={styles.colorGrid}>
              <ColorSwatch name="Black 100%" hex={RAW_COLORS.black} textColor="#FFF" />
              <ColorSwatch name="Black 80%" hex={RAW_COLORS.black80} textColor="#FFF" />
              <ColorSwatch name="Black 60%" hex={RAW_COLORS.black60} textColor="#FFF" />
              <ColorSwatch name="Black 40%" hex={RAW_COLORS.black40} textColor="#000" />
              <ColorSwatch name="Black 20%" hex={RAW_COLORS.black20} textColor="#000" />
              <ColorSwatch name="Black 10%" hex={RAW_COLORS.black10} textColor="#000" />
              <ColorSwatch name="Black 5%" hex={RAW_COLORS.black5} textColor="#000" />
              <ColorSwatch name="Light Grey" hex={RAW_COLORS.lightGrey} textColor="#000" />
            </View>

            <AppDivider spacing={20} />

            {/* 2. TYPOGRAPHY SAMPLES */}
            <SectionHeader title="2. Typography Hierarchy" />
            <AppText variant="bodySmall" color={colors.textSecondary} style={styles.sectionSubtitle}>
              Plus Jakarta Display (sans-serif) & Grandis Extended (geometric display)
            </AppText>

            <View style={[styles.typographyBox, { backgroundColor: colors.surface }]}>
              <AppText variant="displayLarge">Display Large (28px Bold)</AppText>
              <AppText variant="displayMedium">Display Medium (24px Bold)</AppText>
              <AppText variant="pageTitle">Page Title / Section (20px Bold)</AppText>
              <AppText variant="sectionHeading">Section Heading (18px Bold)</AppText>
              <AppText variant="bodyLarge">Body Large — Premium fashion e-commerce shopping experience.</AppText>
              <AppText variant="bodyMedium">Body Medium — Regular product specifications and descriptions.</AppText>
              <AppText variant="bodySmall">Body Small — Secondary metadata and product notes.</AppText>
              <AppText variant="caption">CAPTION / BRAND UPPERCASE</AppText>
            </View>
          </View>
        )}

        {activeTab === 'components' && (
          <View>
            {/* 3. BUTTONS IN ALL STATES */}
            <SectionHeader title="3. Buttons in Different States" />
            <View style={styles.componentGroup}>
              <AppButton
                title="Elevated Primary Button"
                variant="elevated"
                onPress={() => Alert.alert('Button Pressed', 'Primary elevated button works!')}
              />
              <View style={styles.spacer} />
              <AppButton
                title="Outlined Button"
                variant="outlined"
                onPress={() => Alert.alert('Button Pressed', 'Outlined button works!')}
              />
              <View style={styles.spacer} />
              <AppButton
                title="Text CTA Button"
                variant="text"
                onPress={() => Alert.alert('Button Pressed', 'Text button works!')}
              />
              <View style={styles.spacer} />
              <AppButton
                title="Disabled Button"
                variant="elevated"
                disabled
                onPress={() => {}}
              />
              <View style={styles.spacer} />
              <AppButton
                title="Loading Button"
                variant="elevated"
                loading
                onPress={() => {}}
              />
            </View>

            <AppDivider spacing={20} />

            {/* 4. FORM INPUTS */}
            <SectionHeader title="4. Input Fields & Form Controls" />
            <AppInput
              label="Email Address"
              placeholder="Enter your email (e.g. user@shoplon.com)"
              value={inputText}
              onChangeText={(text) => {
                setInputText(text);
                if (text.length > 0 && !text.includes('@')) {
                  setInputError('Please enter a valid email address');
                } else {
                  setInputError(null);
                }
              }}
              error={inputError}
            />

            <AppInput
              label="Password (with visibility toggle)"
              placeholder="Enter password"
              isPassword
              defaultValue="ShoplonSecret123!"
            />

            <AppDivider spacing={20} />

            {/* 5. PRODUCT PRICES & DISCOUNT BADGES */}
            <SectionHeader title="5. Product Prices & Discount Badges" />
            <View style={styles.priceRow}>
              <View style={styles.priceItem}>
                <AppText variant="caption" color={colors.textMuted}>Regular Price</AppText>
                <ProductPrice price={540.0} size="md" />
              </View>

              <View style={styles.priceItem}>
                <AppText variant="caption" color={colors.textMuted}>Discounted Price</AppText>
                <ProductPrice price={540.0} discountedPrice={420.0} size="md" />
              </View>

              <View style={styles.priceItem}>
                <AppText variant="caption" color={colors.textMuted}>Large Detail Price</AppText>
                <ProductPrice price={1264.0} discountedPrice={1200.8} size="lg" />
              </View>
            </View>

            <View style={styles.badgeRow}>
              <DiscountTag percentage={20} size="sm" />
              <DiscountTag percentage={40} size="md" />
              <DiscountTag percentage={50} backgroundColor={RAW_COLORS.primary} size="md" />
            </View>

            <AppDivider spacing={20} />

            {/* 6. CARDS & PRODUCT PREVIEWS */}
            <SectionHeader title="6. Cards & Image Integration" />
            <View style={styles.cardsRow}>
              <AppCard variant="outlined" style={styles.cardSample}>
                <AppImage
                  source={{ uri: DEMO_PRODUCT_IMAGES.product1 }}
                  aspectRatio={1.15}
                  borderRadius={8}
                />
                <View style={styles.cardInfo}>
                  <DiscountTag percentage={20} size="sm" style={styles.cardBadge} />
                  <AppText variant="caption">LIPSY LONDON</AppText>
                  <AppText variant="buttonSmall" numberOfLines={1}>
                    Mountain Warehouse Coat
                  </AppText>
                  <ProductPrice price={540} discountedPrice={420} size="sm" />
                </View>
              </AppCard>

              <AppCard variant="outlined" style={styles.cardSample}>
                <AppSkeleton height={120} borderRadius={8} />
                <View style={styles.cardInfo}>
                  <AppSkeleton width="60%" height={10} style={{ marginTop: 8 }} />
                  <AppSkeleton width="90%" height={14} style={{ marginTop: 6 }} />
                  <AppSkeleton width="40%" height={14} style={{ marginTop: 6 }} />
                </View>
              </AppCard>
            </View>
          </View>
        )}

        {activeTab === 'states' && (
          <View>
            {/* 7. BOTTOM SHEET MODAL */}
            <SectionHeader title="7. Interactive Bottom Sheet Modal" />
            <AppText variant="bodyMedium" color={colors.textSecondary} style={{ marginBottom: 12 }}>
              Used in Flutter for Buy Now, Size Guide, Store Availability, and Returns policies.
            </AppText>
            <AppButton
              title="Open Product Buy Now Sheet"
              variant="elevated"
              onPress={() => setIsSheetVisible(true)}
            />

            <AppDivider spacing={24} />

            {/* 8. EMPTY & ERROR STATES */}
            <SectionHeader title="8. Empty State & Error Components" />
            <AppCard variant="flat" style={{ marginBottom: 16 }}>
              <AppEmptyState
                title="Your Cart is Empty"
                subtitle="Looks like you haven't added any fashion items to your shopping bag yet."
                actionLabel="Explore Products"
                onAction={() => Alert.alert('Shop Action', 'Navigating to catalog...')}
              />
            </AppCard>
          </View>
        )}
      </ScrollView>

      {/* Interactive Bottom Sheet Preview */}
      <AppBottomSheet
        visible={isSheetVisible}
        onClose={() => setIsSheetVisible(false)}
        title="Quick Buy Now"
      >
        <View style={styles.sheetBody}>
          <View style={styles.sheetProductRow}>
            <AppImage
              source={{ uri: DEMO_PRODUCT_IMAGES.product1 }}
              aspectRatio={1}
              style={{ width: 80, height: 80 }}
            />
            <View style={{ flex: 1, marginLeft: 16 }}>
              <AppText variant="caption">LIPSY LONDON</AppText>
              <AppText variant="sectionHeading" numberOfLines={1}>
                Mountain Warehouse
              </AppText>
              <ProductPrice price={540} discountedPrice={420} size="md" />
            </View>
          </View>

          <AppDivider spacing={16} />

          <AppText variant="inputLabel" style={{ marginBottom: 8 }}>
            Select Size
          </AppText>
          <View style={styles.sizePillRow}>
            {['S', 'M', 'L', 'XL'].map((size, index) => (
              <View
                key={size}
                style={[
                  styles.sizePill,
                  {
                    borderColor: index === 1 ? colors.primary : colors.border,
                    backgroundColor: index === 1 ? colors.primaryLight : 'transparent',
                  },
                ]}
              >
                <AppText
                  variant="buttonSmall"
                  color={index === 1 ? colors.primary : colors.text}
                >
                  {size}
                </AppText>
              </View>
            ))}
          </View>

          <View style={{ marginTop: 24 }}>
            <AppButton
              title="Add to Cart — $420.00"
              variant="elevated"
              onPress={() => {
                setIsSheetVisible(false);
                Alert.alert('Success', 'Item added to shopping bag!');
              }}
            />
          </View>
        </View>
      </AppBottomSheet>
    </View>
  );
}

function SectionHeader({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <AppText variant="sectionHeading" color={colors.text} style={styles.sectionHeader}>
      {title}
    </AppText>
  );
}

function ColorSwatch({
  name,
  hex,
  textColor,
}: {
  name: string;
  hex: string;
  textColor: string;
}) {
  return (
    <View style={[styles.swatchCard, { backgroundColor: hex }]}>
      <AppText variant="caption" color={textColor} style={styles.swatchName}>
        {name}
      </AppText>
      <AppText variant="caption" color={textColor} style={styles.swatchHex}>
        {hex}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  themeToggle: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  sectionHeader: {
    marginBottom: 4,
    marginTop: 8,
  },
  sectionSubtitle: {
    marginBottom: 16,
  },
  subsectionTitle: {
    marginTop: 12,
    marginBottom: 8,
    letterSpacing: 1,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  swatchCard: {
    width: '31%',
    height: 60,
    borderRadius: 8,
    padding: 6,
    justifyContent: 'space-between',
  },
  swatchName: {
    fontSize: 9,
    fontWeight: '700',
  },
  swatchHex: {
    fontSize: 9,
    opacity: 0.9,
  },
  typographyBox: {
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginTop: 8,
  },
  componentGroup: {
    width: '100%',
  },
  spacer: {
    height: 10,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  priceItem: {
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cardSample: {
    flex: 1,
    padding: 8,
  },
  cardInfo: {
    paddingTop: 8,
    gap: 4,
    position: 'relative',
  },
  cardBadge: {
    position: 'absolute',
    top: -115,
    right: 4,
  },
  sheetBody: {
    paddingVertical: 8,
  },
  sheetProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sizePillRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sizePill: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
