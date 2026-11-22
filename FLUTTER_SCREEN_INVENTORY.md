# Flutter Screen Inventory & Architectural Analysis

> **Analysis Target**: `flutter-source-reference` (`https://github.com/abuanwar072/E-commerce-Complete-Flutter-UI.git`)  
> **Prepared for**: React Native + Expo Migration (Phase 1)  
> **Status**: Completed  

---

## 1. Executive Summary & Repository Reality

The source repository is the public demonstration codebase for **FlutterShop (Shoplon)** by Abu Anwar / The Flutter Way. While the marketing README and Gumroad listing advertise "100+ screens and 50+ pages", a rigorous static analysis of the 114 Dart files in `lib/` reveals three distinct tiers of implementation:

1. **Fully Coded Screens & Sheets (13 Screens / Views)**:  
   Real Flutter UI implementations with complete widget trees, layout structures, form validation, theme styling, scroll behavior, and interactive state management.
2. **Stubbed Screens Using `BuyFullKit` (15 Screens)**:  
   These screens mount the `BuyFullKit` widget (`lib/components/buy_full_ui_kit.dart`), which displays high-resolution PNG mockups from `assets/screens/` in an auto-scrolling `PageView` alongside a floating purchase card linking to Gumroad.
   *Crucial Architectural Finding*: While the screen containers themselves are stubs, several of their child UI components (such as `OrderStatusCard`, `OrderProcess`, `InchesSizeTable`, `ReviewCard`, `ReviewProductInfoCard`, and `SearchForm`) were actually authored in `lib/components/` and are fully implemented in code.
3. **Commented / Unimplemented Routes (45+ Screens)**:  
   Listed in `lib/route/router.dart` and `lib/route/route_constants.dart` as comments referring to the paid commercial tier.

---

## 2. Comprehensive Screen Inventory Matrix

| # | Screen Name | Flutter File Path | Implementation Status | Visual Reference (in `references/`) | Migration Complexity |
|---|-------------|-------------------|-----------------------|-------------------------------------|----------------------|
| 1 | **Onboarding** | `lib/screens/onbording/views/onbording_screnn.dart` | Fully Coded | `Illustration-0.png` ... `4.png` | Medium |
| 2 | **Login** | `lib/screens/auth/views/login_screen.dart` | Fully Coded | `login_light.png`, `login_dark.png` | Low |
| 3 | **Sign Up** | `lib/screens/auth/views/signup_screen.dart` | Fully Coded | `signUp_light.png`, `signUp_dark.png` | Low |
| 4 | **Password Recovery** | `lib/screens/auth/views/password_recovery_screen.dart` | Stubbed (`BuyFullKit`) | `Forgot_password.png`, `Reset password.png`, `Enter verification code.png` | Medium |
| 5 | **Entry Point (App Shell)** | `lib/entry_point.dart` | Fully Coded | `Device_frame.png`, `Shoplon.svg` | Medium |
| 6 | **Home Feed** | `lib/screens/home/views/home_screen.dart` | Fully Coded | `FlutterShop_Intro.gif`, `Cart_1.png` | High |
| 7 | **Discover (Categories)** | `lib/screens/discover/views/discover_screen.dart` | Fully Coded | `ExpansionCategory` widgets | Medium |
| 8 | **Bookmark (Wishlist)** | `lib/screens/bookmark/views/bookmark_screen.dart` | Fully Coded | `productDemoImg1` ... `6` | Low |
| 9 | **Product Details** | `lib/screens/product/views/product_details_screen.dart` | Fully Coded | `Product detail.png` | High |
| 10 | **Product Buy Now Modal** | `lib/screens/product/views/product_buy_now_screen.dart` | Fully Coded | Bottom sheet modal in `Product detail.png` | High |
| 11 | **Product Returns Sheet** | `lib/screens/product/views/product_returns_screen.dart` | Fully Coded | Bottom sheet modal | Low |
| 12 | **Added to Cart Sheet** | `lib/screens/product/views/added_to_cart_message_screen.dart` | Fully Coded | `success.png`, `success_dark.png` | Low |
| 13 | **Location Store Finder**| `lib/screens/product/views/location_permission_store_availability_screen.dart` | Fully Coded | `world_map.svg`, `Mylocation.svg` | Medium |
| 14 | **Cart / Checkout** | `lib/screens/checkout/views/cart_screen.dart` | Stubbed (`BuyFullKit`) | `Cart_1.png` through `Cart_6.png` | High |
| 15 | **Search & Filters** | `lib/screens/search/views/search_screen.dart` | Stubbed (`BuyFullKit` + real `SearchForm`) | `SEARCH_1.png` through `Search_8.png` | High |
| 16 | **Orders Management** | `lib/screens/order/views/orders_screen.dart` | Stubbed (`BuyFullKit` + real `OrderStatusCard`) | `Orders.png`, `Cancel order - Select a reason.png` | High |
| 17 | **Addresses** | `lib/screens/address/views/addresses_screen.dart` | Stubbed (`BuyFullKit`) | `Addresses.png`, `Shipping information.png` | Medium |
| 18 | **On Sale Catalog** | `lib/screens/on_sale/views/on_sale_screen.dart` | Stubbed (`BuyFullKit`) | `On sales.png` | Medium |
| 19 | **Kids Category** | `lib/screens/kids/views/kids_screen.dart` | Stubbed (`BuyFullKit`) | `Kids.png` | Medium |
| 20 | **User Profile Feed** | `lib/screens/profile/views/profile_screen.dart` | Fully Coded | `Profile.png` | Low |
| 21 | **User Info / Edit Profile** | `lib/screens/user_info/views/user_info_screen.dart` | Stubbed (`BuyFullKit`) | `Profile.png`, `Edit profile.png` | Medium |
| 22 | **Preferences (Cookies)**| `lib/screens/preferences/views/preferences_screen.dart` | Fully Coded | Preference toggles | Low |
| 23 | **Wallet (Balance & History)** | `lib/screens/wallet/views/wallet_screen.dart` | Fully Coded | `WalletBalanceCard`, `Card_Pattern.svg` | Medium |
| 24 | **Empty Wallet** | `lib/screens/wallet/views/empty_wallet_screen.dart` | Fully Coded | `EmptyState_lightTheme.png` | Low |
| 25 | **Product Reviews** | `lib/screens/reviews/view/product_reviews_screen.dart` | Stubbed (`BuyFullKit` + real `ReviewCard`) | `reviews.png`, `Add review rate.png` | Medium |
| 26 | **Size Guide** | `lib/screens/product/views/size_guide_screen.dart` | Stubbed (`BuyFullKit` + real `InchesSizeTable`)| `Size Guide.png` | Medium |
| 27 | **Notifications Feed** | `lib/screens/notification/view/notificatios_screen.dart` | Stubbed (`BuyFullKit` with real AppBar) | `Notification.png` | Medium |
| 28 | **Enable Notifications** | `lib/screens/notification/view/enable_notification_screen.dart` | Stubbed (`BuyFullKit`) | `Enable notification.png` | Low |
| 29 | **No Notifications** | `lib/screens/notification/view/no_notification_screen.dart` | Stubbed (`BuyFullKit`) | `No notification.png` | Low |
| 30 | **Notification Options** | `lib/screens/notification/view/notification_ontions_screen.dart` | Stubbed (`BuyFullKit`) | `notification setting.png` | Low |

---

## 3. Detailed Screen Breakdown

### Tier 1: Fully Coded Dart Screens

#### 1. Onboarding Screen (`OnBordingScreen`)
- **File**: `lib/screens/onbording/views/onbording_screnn.dart`
- **Sub-components**: `components/onbording_content.dart`, `components/dot_indicators.dart`
- **Visual Reference**: `Illustration-0.png` through `Illustration-4.png` (light mode), `Illustration_darkTheme_0.png` through `4.png` (dark mode)
- **Main Widgets**: `Scaffold`, `SafeArea`, `PageView.builder`, `AnimatedContainer`, `ElevatedButton`, `TextButton`, `Row`, `Column`, `SvgPicture`
- **Navigation Destination**: Navigates to `logInScreenRoute` on "Get Started" or "Skip".
- **User Interactions**: Horizontal swiping through 5 onboarding steps, animated active page indicator dots, Next button step progression, Skip button to jump to Login.
- **Dependencies**: `Onboard` model data array (5 illustrations, titles, and descriptions).
- **Migration Complexity**: **Medium** (requires `react-native-reanimated` or `PagerView` for smooth page indicator interpolation).

#### 2. Login Screen (`LoginScreen`)
- **File**: `lib/screens/auth/views/login_screen.dart`
- **Sub-components**: `components/login_form.dart`
- **Visual Reference**: `assets/images/login_light.png`, `login_dark.png`
- **Main Widgets**: `Scaffold`, `SingleChildScrollView`, `Column`, `Image.asset`, `Form`, `TextFormField`, `SvgPicture`, `ElevatedButton`, `TextButton`
- **Navigation Destination**:
  - `entryPointScreenRoute` on successful login
  - `passwordRecoveryScreenRoute` on "Forgot Password?"
  - `signUpScreenRoute` on "Sign Up" CTA link
- **User Interactions**: Email input with format validation, password input with length and special character validation, form submit button, route triggers.
- **Dependencies**: `emaildValidator`, `passwordValidator` (`form_field_validator` package), `constants.dart` theme tokens.
- **Migration Complexity**: **Low** (standard React Hook Form / Yup or native controlled text inputs with state).

#### 3. Sign Up Screen (`SignUpScreen`)
- **File**: `lib/screens/auth/views/signup_screen.dart`
- **Sub-components**: `components/sign_up_form.dart`
- **Visual Reference**: `assets/images/signUp_light.png`, `signUp_dark.png`
- **Main Widgets**: `Scaffold`, `SingleChildScrollView`, `Image.asset`, `Form`, `TextFormField`, `Checkbox`, `GestureDetector`, `ElevatedButton`, `Row`
- **Navigation Destination**:
  - `termsOfServicesScreenRoute` on clicking terms text link
  - `entryPointScreenRoute` on sign-up submit
  - `logInScreenRoute` on "Sign In" link
- **User Interactions**: Email and password entry, terms & conditions checkbox toggle, link clicks.
- **Dependencies**: Form validators, `Shoplon` branding.
- **Migration Complexity**: **Low**.

#### 4. Entry Point / App Shell (`EntryPoint`)
- **File**: `lib/entry_point.dart`
- **Visual Reference**: `Device_frame.png`, `assets/logo/Shoplon.svg`
- **Main Widgets**: `Scaffold`, `AppBar`, `SvgPicture`, `IconButton`, `PageTransitionSwitcher`, `FadeThroughTransition`, `CupertinoTabBar` / `NavigationBar`, `BottomNavigationBarItem`
- **Navigation Destination**:
  - Tab 0: `HomeScreen`
  - Tab 1: `DiscoverScreen`
  - Tab 2: `BookmarkScreen`
  - Tab 3: `CartScreen`
  - Tab 4: `ProfileScreen`
  - Header actions: `searchScreenRoute`, `notificationsScreenRoute`
- **User Interactions**: 5-item tab bar switching with smooth cross-fade animation, search button click, notification button with unread badge.
- **Dependencies**: `animations` Flutter package (`FadeThroughTransition`), SVG navigation icons (`Shop.svg`, `Category.svg`, `Bookmark.svg`, `Bag.svg`, `Profile.svg`).
- **Migration Complexity**: **Medium** (maps cleanly to Expo Router `(tabs)/_layout.tsx` with customized tab bar icons and animated tab transitions).

#### 5. Home Screen (`HomeScreen`)
- **File**: `lib/screens/home/views/home_screen.dart`
- **Sub-components**:
  - `components/offers_carousel.dart`
  - `components/offer_carousel_and_categories.dart`
  - `components/categories.dart`
  - `components/popular_products.dart`
  - `components/flash_sale.dart`
  - `components/best_sellers.dart`
  - `components/most_popular.dart`
  - `components/Banner/M/banner_m_style_1.dart`
  - `components/Banner/S/banner_s_style_1.dart` and `style_5.dart`
- **Visual Reference**: `FlutterShop_Intro.gif`
- **Main Widgets**: `Scaffold`, `CustomScrollView`, `SliverToBoxAdapter`, `SliverPadding`, `PageView`, `ListView.separated`, `ProductCard`, `SecondaryProductCard`, `BannerDiscountTag`
- **Navigation Destination**:
  - Category pill tap -> `discoverScreenRoute` or category filter
  - Product tap -> `productDetailsScreenRoute`
  - "See all" taps -> respective sub-screens (`onSaleScreenRoute`, etc.)
- **User Interactions**: Horizontal banner swiping with autoscroll indicator, category filter selection pills, horizontal product carousels (Popular, Flash Sale with countdown timer, Best Sellers, Most Popular), bookmark quick-toggle.
- **Dependencies**: `demoPopularProducts`, `demoBestSellersProducts`, `demoFlashSaleProducts`, `CategoryModel.dart`, `ProductModel.dart`.
- **Migration Complexity**: **High** (dense nested scrolling structure, countdown timer interval, multiple banner geometries, horizontal FlatLists inside vertical ScrollView).

#### 6. Discover / Categories Screen (`DiscoverScreen`)
- **File**: `lib/screens/discover/views/discover_screen.dart`
- **Sub-components**: `components/expansion_category.dart`
- **Visual Reference**: Category mockups in `references/`
- **Main Widgets**: `Scaffold`, `SafeArea`, `SearchForm`, `ExpansionTile`, `ListView`, `ListTile`, `Divider`
- **Navigation Destination**: Sub-category selection, search bar focus -> `searchScreenRoute`.
- **User Interactions**: Search input trigger, accordion collapse/expand of main categories (On Sale, Man's, Woman's, Kids, Accessories), child sub-category tap.
- **Dependencies**: `demoCategoriesWithChildren` tree model.
- **Migration Complexity**: **Medium** (accordion animation built with `react-native-reanimated` or `LayoutAnimation`).

#### 7. Bookmark / Wishlist Screen (`BookmarkScreen`)
- **File**: `lib/screens/bookmark/views/bookmark_screen.dart`
- **Visual Reference**: Product card grid
- **Main Widgets**: `Scaffold`, `CustomScrollView`, `SliverAppBar`, `SliverPadding`, `SliverGrid`, `ProductCard`
- **Navigation Destination**: Product tap -> `productDetailsScreenRoute`.
- **User Interactions**: 2-column grid scroll, removing bookmark, tapping item to open detail.
- **Dependencies**: `demoPopularProducts` list.
- **Migration Complexity**: **Low** (standard 2-column `FlatList` with `numColumns={2}`).

#### 8. Product Details Screen (`ProductDetailsScreen`)
- **File**: `lib/screens/product/views/product_details_screen.dart`
- **Sub-components**:
  - `components/product_images.dart`
  - `components/product_info.dart`
  - `components/product_availability_tag.dart`
  - `components/product_list_tile.dart`
  - `components/notify_me_card.dart`
  - `components/unit_price.dart`
  - `components/cart_button.dart`
- **Visual Reference**: `Product detail.png`
- **Main Widgets**: `Scaffold`, `CustomScrollView`, `SliverAppBar`, `PageView`, `DotIndicators`, `SliverToBoxAdapter`, `SliverPadding`, `CardInfo`, `ReviewCard`, `ElevatedButton`
- **Navigation Destination**:
  - "Buy Now" button -> opens `ProductBuyNowScreen` modal bottom sheet
  - "Product Returns" list tile -> opens `ProductReturnsScreen` bottom sheet
  - "Store Availability" list tile -> opens `LocationPermissonStoreAvailabilityScreen` bottom sheet
  - "Reviews" tap -> opens `ProductReviewsScreen`
  - "Size Guide" tap -> opens `SizeGuideScreen`
- **User Interactions**: Multi-image carousel swipe, bookmark toggle, return policy modal trigger, size guide modal trigger, store locator modal trigger, sticky bottom checkout bar.
- **Dependencies**: `productDemoImg1` through `6`, availability boolean flag.
- **Migration Complexity**: **High** (rich modal triggers, carousel state, sticky bottom bar, product status branching).

#### 9. Product Buy Now Bottom Sheet (`ProductBuyNowScreen`)
- **File**: `lib/screens/product/views/product_buy_now_screen.dart`
- **Sub-components**:
  - `components/unit_price.dart`
  - `components/product_quantity.dart`
  - `components/selected_colors.dart`
  - `components/color_dot.dart`
  - `components/selected_size.dart`
- **Visual Reference**: Bottom sheet overlay in `Product detail.png`
- **Main Widgets**: `Scaffold` (sheet container), `Row`, `Column`, `NetworkImageWithLoader`, `UnitPrice`, `ProductQuantity` (increment/decrement stepper), `SelectedColors` (selectable colored circles with checkmark), `SelectedSize` (chip pills), `ElevatedButton`
- **Navigation Destination**: "Add to Cart" -> pushes `AddedToCartMessageScreen` modal.
- **User Interactions**: Color selection, size chip selection, quantity +/- increment/decrement, size guide click, store availability click, Add to Bag action.
- **Dependencies**: Product price, available colors list, available sizes list.
- **Migration Complexity**: **High** (requires `@gorhom/bottom-sheet` or native modal with spring animations).

#### 10. Product Returns Bottom Sheet (`ProductReturnsScreen`)
- **File**: `lib/screens/product/views/product_returns_screen.dart`
- **Visual Reference**: Return policy bottom sheet
- **Main Widgets**: `Padding`, `Column`, `Row`, `SvgPicture`, `Text`, `Divider`, `ElevatedButton`
- **Navigation Destination**: Dismiss modal via close icon or button.
- **User Interactions**: Reading return & exchange policies (30 days return guarantee, return shipping guidelines).
- **Dependencies**: `Return.svg`, typography tokens.
- **Migration Complexity**: **Low**.

#### 11. Added to Cart Confirmation Sheet (`AddedToCartMessageScreen`)
- **File**: `lib/screens/product/views/added_to_cart_message_screen.dart`
- **Visual Reference**: `success.png`, `success_dark.png`
- **Main Widgets**: `SafeArea`, `Padding`, `Column`, `Image.asset`, `Text`, `ElevatedButton`, `OutlinedButton`
- **Navigation Destination**:
  - "Checkout" -> navigates to `cartScreenRoute`
  - "Continue Shopping" -> pops back to catalog
- **User Interactions**: Dual CTA buttons, modal auto-dismiss or manual trigger.
- **Dependencies**: `assets/Illustration/success.png`.
- **Migration Complexity**: **Low**.

#### 12. Location & Store Availability (`LocationPermissonStoreAvailabilityScreen`)
- **File**: `lib/screens/product/views/location_permission_store_availability_screen.dart`
- **Visual Reference**: `world_map.svg`, `Mylocation.svg`
- **Main Widgets**: `Scaffold`, `AppBar`, `SvgPicture`, `SearchForm`, `Padding`, `Column`, `ElevatedButton`, `Text`
- **Navigation Destination**: Settings deep link or dismiss.
- **User Interactions**: Search postal code or city, grant location permission CTA.
- **Dependencies**: `assets/icons/world_map.svg`, `assets/icons/Mylocation.svg`.
- **Migration Complexity**: **Medium**.

#### 13. Profile Screen (`ProfileScreen`)
- **File**: `lib/screens/profile/views/profile_screen.dart`
- **Sub-components**: `components/profile_card.dart`, `components/profile_menu_item_list_tile.dart`
- **Visual Reference**: `Profile.png`
- **Main Widgets**: `Scaffold`, `ListView`, `ProfileCard`, `DividerListTile`, `BannerMStyle1`, `SvgPicture`
- **Navigation Destination**:
  - Orders -> `ordersScreenRoute`
  - Returns -> `ordersScreenRoute`
  - Wishlist -> `bookmarkScreenRoute`
  - Addresses -> `addressesScreenRoute`
  - Payment -> `emptyPaymentScreenRoute`
  - Wallet -> `walletScreenRoute`
  - Preferences -> `preferencesScreenRoute`
  - Notifications -> `enableNotificationScreenRoute`
  - Log Out -> `logInScreenRoute`
- **User Interactions**: Profile tap, menu item list tile taps, logout dialog.
- **Dependencies**: User avatar, user name, SVG icon suite.
- **Migration Complexity**: **Low**.

#### 14. Preferences Screen (`PreferencesScreen`)
- **File**: `lib/screens/preferences/views/preferences_screen.dart`
- **Sub-components**: `components/prederence_list_tile.dart`
- **Visual Reference**: Preferences toggle mockup
- **Main Widgets**: `Scaffold`, `AppBar`, `SingleChildScrollView`, `Column`, `PreferenceListTile`, `CupertinoSwitch` / `Switch.adaptive`
- **Navigation Destination**: Back to Profile.
- **User Interactions**: 4 toggle switches (Analytics Cookies, Personalization, Marketing, Social Media cookies).
- **Dependencies**: Theme switch styles.
- **Migration Complexity**: **Low**.

#### 15. Wallet Screen (`WalletScreen`) & Empty Wallet (`EmptyWalletScreen`)
- **Files**: `lib/screens/wallet/views/wallet_screen.dart`, `empty_wallet_screen.dart`
- **Sub-components**: `components/wallet_balance_card.dart`, `components/wallet_history_card.dart`
- **Visual Reference**: `Card_Pattern.svg`, `EmptyState_lightTheme.png`
- **Main Widgets**: `Scaffold`, `AppBar`, `CustomScrollView`, `WalletBalanceCard`, `WalletHistoryCard`, `ProductCard`, `SvgPicture`
- **Navigation Destination**: Add funds modal, transaction item tap.
- **User Interactions**: Balance display card with decorative SVG background, transaction history list.
- **Dependencies**: `assets/icons/Card_Pattern.svg`, `demoWalletHistory`.
- **Migration Complexity**: **Medium**.

---

### Tier 2: Stubbed Screens Using `BuyFullKit`

These screens render static high-res mockups in the Flutter reference repository. In React Native + Expo, we will reconstruct these screens faithfully using our modular component library:

| Screen Name | File Path | Mockup Image Reference | Embedded Dart Components Found in Codebase |
|-------------|-----------|------------------------|--------------------------------------------|
| **Cart Screen** | `lib/screens/checkout/views/cart_screen.dart` | `Cart_1.png` - `Cart_6.png` | `CartButton`, `ShoppingBag`, `UnitPrice` |
| **Search Screen** | `lib/screens/search/views/search_screen.dart` | `SEARCH_1.png` - `Search_8.png` | `SearchForm` (`screens/search/views/components/search_form.dart`) |
| **Orders Screen** | `lib/screens/order/views/orders_screen.dart` | `Orders.png`, `Cancel order - Select a reason.png` | `OrderStatusCard`, `OrderProcess` (`components/`) |
| **Addresses Screen** | `lib/screens/address/views/addresses_screen.dart` | `Addresses.png`, `Shipping information.png` | `Address.svg`, `Delivery.svg`, `DividerListTile` |
| **On Sale Screen** | `lib/screens/on_sale/views/on_sale_screen.dart` | `On sales.png` | `ProductCard`, `BannerDiscountTag`, `Sale.svg` |
| **Kids Screen** | `lib/screens/kids/views/kids_screen.dart` | `Kids.png` | `ProductCard`, `Child.svg`, `BannerMStyle1` |
| **User Info Screen** | `lib/screens/user_info/views/user_info_screen.dart` | `Profile.png`, `Edit profile.png` | `ProfileCard`, `Camera-add.svg` |
| **Product Reviews** | `lib/screens/reviews/view/product_reviews_screen.dart` | `reviews.png`, `Add review rate.png` | `ReviewCard` (`components/`), `ReviewProductInfoCard` |
| **Size Guide** | `lib/screens/product/views/size_guide_screen.dart` | `Size Guide.png` | `InchesSizeTable` (`screens/product/views/components/inches_size_table.dart`) |
| **Notifications** | `lib/screens/notification/view/notificatios_screen.dart` | `Notification.png` | Scaffold + AppBar with `DotsV.svg` |
| **Enable Notification**| `lib/screens/notification/view/enable_notification_screen.dart`| `Enable notification.png` | `TurnOnNotification_lightTheme.png` |
| **No Notification** | `lib/screens/notification/view/no_notification_screen.dart` | `No notification.png` | `EmptyState_lightTheme.png` |
| **Notification Options**| `lib/screens/notification/view/notification_ontions_screen.dart`| `notification setting.png` | Switch list tiles |
| **Password Recovery** | `lib/screens/auth/views/password_recovery_screen.dart` | `Forgot_password.png`, `Reset password.png` | `Password.png`, `VerificationCode_dark.png` |

---

## 4. Reusable Component Inventory

The Flutter codebase features an extensive suite of reusable UI primitives in `lib/components/`:

1. **`ProductCard` (`components/product/product_card.dart`)**:
   - Aspect ratio container (`imageAspectRatio: 1.14`)
   - Network image with placeholder skeleton loader
   - Brand name in uppercase (`fontSize: 10, fontWeight: FontWeight.w500`)
   - Product title (`fontSize: 12, maxLines: 2`)
   - Discount tag (`BannerDiscountTag`)
   - Price display: discounted price in Price Cyan (`#31B0D8`) + original strike-through price
   - Favorite / Bookmark icon button in top-right corner
2. **`SecondaryProductCard` (`components/product/secondary_product_card.dart`)**:
   - Horizontal layout variant for compact product listings and search results
3. **`BannerDiscountTag` (`components/Banner/banner_discount_tag.dart`)**:
   - Rounded pill badge (`borderRadius: 4.0`)
   - White text on primary purple background or custom contrast color
4. **`OrderStatusCard` & `OrderProcess` (`components/order_status_card.dart`)**:
   - Stepper timeline with 4 states: `Order placed`, `Processing`, `Packed`, `Shipped`, `Delivered`
   - Active/completed icons with line connectors
5. **`InchesSizeTable` (`screens/product/views/components/inches_size_table.dart`)**:
   - Clean tabular matrix for US & UK sizes (S, M, L, XL, XXL) with Bust, Waist, and Hip dimensions
6. **`ReviewCard` (`components/review_card.dart`)**:
   - Star rating bar (1-5 stars)
   - Reviewer avatar, name, verification badge, timestamp, review prose, user photos
7. **`SearchForm` (`screens/search/views/components/search_form.dart`)**:
   - Rounded search input with search SVG prefix icon, vertical divider, and filter SVG suffix icon button
8. **Skeleton Loaders (`components/skleton/`)**:
   - `Skelton` base pulsing rectangle
   - `ProductCardSkelton`, `BannerSkelton`, `CircleSkelton`
