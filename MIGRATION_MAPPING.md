# Flutter to React Native Migration Mapping Matrix

> **Source**: `flutter-source-reference`  
> **Target**: React Native 0.74+ / Expo SDK 51+ with TypeScript & Expo Router  
> **Prepared for**: Phase 1 Architecture & Design Token Alignment  

---

## 1. Core Widget & Component Mapping

| Flutter Widget | React Native Equivalent | Library / Package | Behavioral Notes |
|----------------|-------------------------|-------------------|------------------|
| `Scaffold` | `<SafeAreaView>` or `<View style={{ flex: 1, backgroundColor }}>` | `react-native-safe-area-context` | Handles top notch and bottom indicator safe insets |
| `AppBar` | `<Stack.Screen options={{...}}>` or Custom Header `<View>` | `expo-router` | Provides title, left back button, right action buttons |
| `CustomScrollView` + `Slivers` | `<ScrollView>` or `<Animated.ScrollView>` | `react-native` or `react-native-reanimated` | Collapsing headers, sticky headers, multi-section scroll |
| `SliverGrid` | `<FlatList numColumns={2}>` | `react-native` | Used for 2-column product catalogs and bookmarks |
| `ListView.separated` | `<FlatList ItemSeparatorComponent={...}>` | `react-native` | Memory-efficient virtualized list with item spacing |
| `PageView.builder` | `<FlatList horizontal pagingEnabled>` or `<PagerView>` | `react-native-pager-view` | Used for Onboarding slider, Promo Carousels, and Image Galleries |
| `Container` (with `BoxDecoration`) | `<View style={{ backgroundColor, borderRadius, borderWidth, ... }}>` | `react-native` | Direct Flexbox and CSS box-model styling |
| `ElevatedButton` | `<TouchableOpacity>` or `<Pressable>` with button styles | `react-native` | Primary purple background, rounded corners, white label |
| `OutlinedButton` | `<Pressable>` with border style | `react-native` | Transparent fill, 1.5px border, rounded corners |
| `TextButton` | `<Pressable>` with plain text | `react-native` | No background, colored text label |
| `TextFormField` | `<TextInput>` with helper text and validation | `react-native` | Controlled input with placeholder, icons, and error label |
| `Checkbox` | Custom SVG Checkbox or `<Pressable>` toggle | Custom component | Square box with checkmark SVG, animated state |
| `Switch.adaptive` | `<Switch>` | `react-native` | Native iOS/Android preference toggles |
| `InkWell` | `<Pressable android_ripple={{...}}>` | `react-native` | Surface touch handling with ripple on Android and opacity on iOS |
| `ClipRRect` | `<View style={{ borderRadius: 12, overflow: 'hidden' }}>` | `react-native` | Masks child image or content to border radius |
| `AspectRatio` | `<View style={{ aspectRatio: 1.14 }}>` | `react-native` | Supported natively in React Native Flexbox |
| `SvgPicture.asset` | `<SvgXml>` or SVG component import | `react-native-svg` + `transformer` | Direct vector rendering with dynamic color tinting |
| `showModalBottomSheet` | `<Modal>` or Bottom Sheet | `@gorhom/bottom-sheet` | Half-screen draggable interactive drawers (Buy Now, Returns, Store Finder) |

---

## 2. Layout & Flexbox Translations

Flutter's layout model is closely mirrored by React Native's Yoga Flexbox engine, with a few syntax distinctions:

```
+------------------------------------+-------------------------------------------+
| Flutter Layout Construct           | React Native Flexbox Equivalent           |
+------------------------------------+-------------------------------------------+
| Column(children: [...])            | <View style={{ flexDirection: 'column' }}>|
| Row(children: [...])               | <View style={{ flexDirection: 'row' }}>   |
| MainAxisAlignment.spaceBetween     | justifyContent: 'space-between'           |
| CrossAxisAlignment.center          | alignItems: 'center'                      |
| SizedBox(height: 16)               | <View style={{ height: 16 }} /> or gap: 16|
| SizedBox(width: 16)                | <View style={{ width: 16 }} /> or gap: 16 |
| Padding(padding: EdgeInsets.all(16)| padding: 16 (or paddingTop, paddingHorizontal)
| Expanded(child: ...)               | style={{ flex: 1 }}                       |
| Spacer()                           | <View style={{ flex: 1 }} />              |
| Stack(children: [..., Positioned]) | <View><View style={{ position: 'absolute'}}|
+------------------------------------+-------------------------------------------+
```

---

## 3. Design Tokens Extraction & Mapping

### A. Color Palette (`constants.dart`)

```typescript
// src/constants/theme.ts - Design Tokens

export const COLORS = {
  // Primary Swatch
  primary: '#7B61FF',
  primaryMaterial: '#9581FF',
  primaryLight: '#EFECFF',
  primaryDark: '#5E45FF',
  
  // Black Ramp (Neutral Dark)
  black: '#16161E',
  black80: '#45454B',
  black60: '#737378',
  black40: '#A2A2A5',
  black20: '#D0D0D2',
  black10: '#E8E8E9',
  black5: '#F3F3F4',
  
  // White Ramp (Neutral Light)
  white: '#FFFFFF',
  white80: '#CCCCCC',
  white60: '#999999',
  white40: '#666666',
  white20: '#333333',
  white10: '#191919',
  white5: '#0D0D0D',
  
  // Greys
  grey: '#B8B5C3',
  lightGrey: '#F8F8F9',
  darkGrey: '#1C1C25',
  
  // Semantic / Feedback
  success: '#2ED573',  // Mint Green
  warning: '#FFBE21',  // Amber / Warm Yellow
  error: '#EA5B5B',    // Soft Coral Red
  
  // Specialized E-commerce Colors
  priceDiscount: '#31B0D8', // Cyan for discounted prices
  ratingStar: '#FFBE21',
  divider: '#E8E8E9',
} as const;
```

### B. Geometry & Timing Tokens

```typescript
export const GEOMETRY = {
  defaultPadding: 16,
  paddingSmall: 8,
  paddingLarge: 24,
  defaultBorderRadius: 12,
  radiusSmall: 6,
  radiusRound: 9999,
  cardElevation: 4,
} as const;

export const TIMING = {
  defaultDuration: 300, // milliseconds
  fastDuration: 150,
  slowDuration: 500,
} as const;
```

### C. Typography System

| Flutter Style | React Native Typography Specification |
|---------------|---------------------------------------|
| `grandisExtendedFont` | `fontFamily: 'GrandisExtended-Bold'` or fallback `'PlusJakartaSans-Bold'` |
| `Plus Jakarta` Bold (w700) | `fontFamily: 'PlusJakartaSans-Bold', fontWeight: '700'` |
| `Plus Jakarta` Medium (w500) | `fontFamily: 'PlusJakartaSans-Medium', fontWeight: '500'` |
| `Plus Jakarta` Regular (w400) | `fontFamily: 'PlusJakartaSans-Regular', fontWeight: '400'` |
| Display Large (Banner promo) | `fontSize: 28, lineHeight: 34, fontFamily: 'GrandisExtended-Bold'` |
| Headline Medium (Category title) | `fontSize: 20, lineHeight: 26, fontFamily: 'PlusJakartaSans-Bold'` |
| Title Small (Product card title) | `fontSize: 14, lineHeight: 18, fontFamily: 'PlusJakartaSans-Medium'` |
| Body Medium (Descriptions) | `fontSize: 14, lineHeight: 20, color: COLORS.black60` |
| Caption (Brand name uppercase) | `fontSize: 10, letterSpacing: 1.0, textTransform: 'uppercase', color: COLORS.black40` |
| Price Tag (Regular) | `fontSize: 14, textDecorationLine: 'line-through', color: COLORS.black40` |
| Price Tag (Discounted) | `fontSize: 16, fontWeight: '700', color: COLORS.priceDiscount` |

---

## 4. Navigation & Routing Architecture

### Flutter Route Table vs Expo Router File-System Routes

```
Flutter (lib/route/router.dart)                 Expo Router (app/)
-----------------------------------------------------------------------------
entryPointScreenRoute ("entry_point")        -> app/(tabs)/_layout.tsx
  ├── homeScreenRoute ("home")               -> app/(tabs)/index.tsx
  ├── discoverScreenRoute ("discover")       -> app/(tabs)/discover.tsx
  ├── bookmarkScreenRoute ("bookmark")       -> app/(tabs)/bookmark.tsx
  ├── cartScreenRoute ("cart")               -> app/(tabs)/cart.tsx
  └── profileScreenRoute ("profile")         -> app/(tabs)/profile.tsx

onbordingScreenRoute ("onbording")           -> app/onboarding.tsx
logInScreenRoute ("login")                   -> app/auth/login.tsx
signUpScreenRoute ("signup")                 -> app/auth/signup.tsx
passwordRecoveryScreenRoute                  -> app/auth/password-recovery.tsx

productDetailsScreenRoute ("product_details")-> app/product/[id].tsx
  ├── ProductBuyNowSheet                     -> app/product/buy-now-modal.tsx
  ├── ProductReturnsSheet                    -> app/product/returns-modal.tsx
  └── LocationStoreAvailability              -> app/product/store-locator.tsx

searchScreenRoute ("search")                 -> app/search.tsx
ordersScreenRoute ("orders")                 -> app/orders/index.tsx
walletScreenRoute ("wallet")                 -> app/wallet.tsx
preferencesScreenRoute ("preferences")       -> app/preferences.tsx
notificationsScreenRoute ("notifications")   -> app/notifications.tsx
```

---

## 5. Direct Code Migration Patterns

### Example 1: `BannerDiscountTag`

#### Flutter Original (`lib/components/Banner/banner_discount_tag.dart`)
```dart
class BannerDiscountTag extends StatelessWidget {
  const BannerDiscountTag({
    super.key,
    this.percentage = 0,
    this.height = 16,
  });
  final int percentage;
  final double height;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 4),
      height: height,
      decoration: const BoxDecoration(
        color: errorColor,
        borderRadius: BorderRadius.all(Radius.circular(defaultBorderRadious)),
      ),
      child: Text(
        "-$percentage%",
        style: const TextStyle(
          color: Colors.white,
          fontSize: 10,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }
}
```

#### React Native Target (`src/components/BannerDiscountTag.tsx`)
```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, GEOMETRY } from '../constants/theme';

interface BannerDiscountTagProps {
  percentage: number;
  height?: number;
}

export const BannerDiscountTag: React.FC<BannerDiscountTagProps> = ({
  percentage,
  height = 18,
}) => {
  return (
    <View style={[styles.container, { height }]}>
      <Text style={styles.text}>-{percentage}%</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.error,
    borderRadius: GEOMETRY.defaultBorderRadius / 2,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans-Bold',
  },
});
```

---

### Example 2: `ProductCard`

#### Flutter Original (`lib/components/product/product_card.dart`)
```dart
class ProductCard extends StatelessWidget {
  const ProductCard({
    super.key,
    required this.image,
    required this.brandName,
    required this.title,
    required this.price,
    this.priceAfetDiscount,
    this.dicountpercent,
    required this.press,
  });
  final String image, brandName, title;
  final double price;
  final double? priceAfetDiscount;
  final int? dicountpercent;
  final VoidCallback press;

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: press,
      style: OutlinedButton.styleFrom(
        padding: const EdgeInsets.all(8),
        side: const BorderSide(color: blackColor10),
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.all(Radius.circular(defaultBorderRadious)),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AspectRatio(
            aspectRatio: 1.15,
            child: Stack(
              children: [
                NetworkImageWithLoader(image, radius: defaultBorderRadious),
                if (dicountpercent != null)
                  Positioned(
                    right: defaultPadding / 2,
                    top: defaultPadding / 2,
                    child: BannerDiscountTag(percentage: dicountpercent!),
                  ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  brandName.toUpperCase(),
                  style: Theme.of(context).textTheme.bodyMedium!.copyWith(fontSize: 10),
                ),
                const SizedBox(height: 4),
                Text(
                  title,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontWeight: FontWeight.w500, fontSize: 12),
                ),
                const SizedBox(height: 8),
                priceAfetDiscount != null
                    ? Row(
                        children: [
                          Text("\$$priceAfetDiscount",
                              style: const TextStyle(
                                  color: Color(0xFF31B0D8),
                                  fontWeight: FontWeight.w500,
                                  fontSize: 12)),
                          const SizedBox(width: 4),
                          Text("\$$price",
                              style: TextStyle(
                                  color: Theme.of(context).textTheme.bodyMedium!.color,
                                  fontSize: 10,
                                  decoration: TextDecoration.lineThrough)),
                        ],
                      )
                    : Text("\$$price",
                        style: const TextStyle(
                            color: Color(0xFF31B0D8),
                            fontWeight: FontWeight.w500,
                            fontSize: 12)),
              ],
            ),
          )
        ],
      ),
    );
  }
}
```

#### React Native Target (`src/components/ProductCard.tsx`)
```tsx
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, GEOMETRY } from '../constants/theme';
import { BannerDiscountTag } from './BannerDiscountTag';

interface ProductCardProps {
  image: string;
  brandName: string;
  title: string;
  price: number;
  priceAfterDiscount?: number;
  discountPercent?: number;
  onPress: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  image,
  brandName,
  title,
  price,
  priceAfterDiscount,
  discountPercent,
  onPress,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.cardContainer}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
        {discountPercent != null && (
          <View style={styles.discountBadge}>
            <BannerDiscountTag percentage={discountPercent} />
          </View>
        )}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.brandText}>{brandName.toUpperCase()}</Text>
        <Text style={styles.titleText} numberOfLines={2}>
          {title}
        </Text>

        <View style={styles.priceRow}>
          {priceAfterDiscount != null ? (
            <>
              <Text style={styles.discountedPrice}>
                ${priceAfterDiscount.toFixed(2)}
              </Text>
              <Text style={styles.originalPrice}>${price.toFixed(2)}</Text>
            </>
          ) : (
            <Text style={styles.discountedPrice}>${price.toFixed(2)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.black10,
    borderRadius: GEOMETRY.defaultBorderRadius,
    padding: 8,
    backgroundColor: COLORS.white,
    marginBottom: GEOMETRY.defaultPadding,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1.15,
    borderRadius: GEOMETRY.defaultBorderRadius - 4,
    overflow: 'hidden',
    backgroundColor: COLORS.lightGrey,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  infoContainer: {
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  brandText: {
    fontSize: 10,
    fontFamily: 'PlusJakartaSans-Medium',
    color: COLORS.black40,
    letterSpacing: 0.8,
  },
  titleText: {
    fontSize: 12,
    fontFamily: 'PlusJakartaSans-Medium',
    color: COLORS.black,
    marginTop: 4,
    lineHeight: 16,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  discountedPrice: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans-Bold',
    color: COLORS.priceDiscount,
  },
  originalPrice: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans-Regular',
    color: COLORS.black40,
    textDecorationLine: 'line-through',
  },
});
```

---

## 6. Form Validation & Interactive State Mapping

In Flutter, the app uses `form_field_validator` with `MultiValidator`:
- Email validation: `RequiredValidator`, `EmailValidator`
- Password validation: `RequiredValidator`, `MinLengthValidator(8)`, `PatternValidator(r'(?=.*?[#?!@$%^&*-])')`

In React Native, we map these exact validator constraints into standard TypeScript validator utilities or a lightweight validation hook:

```typescript
// src/utils/validators.ts
export const validateEmail = (email: string): string | null => {
  if (!email.trim()) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Enter a valid email address';
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 digits long';
  if (!/(?=.*?[#?!@$%^&*-])/.test(password)) {
    return 'Passwords must have at least one special character';
  }
  return null;
};
```
