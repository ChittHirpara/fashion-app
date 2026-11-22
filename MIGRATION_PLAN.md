# Flutter to React Native Migration Plan

> **Project Goal**: Recreate the FlutterShop e-commerce application faithfully in React Native + Expo with pixel-perfect visual fidelity to the original Flutter source code and design mockups.  
> **Source Repository**: `https://github.com/abuanwar072/E-commerce-Complete-Flutter-UI.git` (`flutter-source-reference`)  
> **Target Stack**: React Native 0.74+, Expo SDK 51+, TypeScript, Expo Router, React Native Reanimated  
> **Strict Guideline**: Visual accuracy is the top priority. Do not redesign or alter the visual identity.

---

## Migration Phase Roadmap

```
Phase 1: Source Analysis & Asset Audit [COMPLETED]
   │
   ▼
Phase 2: Project Setup, Design Tokens & Core Primitives
   │
   ▼
Phase 3: Auth & Onboarding Flow
   │
   ▼
Phase 4: Navigation Shell & Tab Architecture
   │
   ▼
Phase 5: Home Feed & Product Discovery (Category Accordions)
   │
   ▼
Phase 6: Product Detail Screen & Interactive Bottom Sheets
   │
   ▼
Phase 7: Cart, Checkout & Order Management
   │
   ▼
Phase 8: User Profile, Wallet, Preferences & Notifications
   │
   ▼
Phase 9: Cross-Platform Visual Verification & Polish
```

---

## Phase 1 — Source Code Analysis & Asset Extraction (COMPLETED)

- [x] Clone reference repository into `flutter-source-reference/` (isolate from active code).
- [x] Scan and inventory all 114 Dart files, identifying fully coded vs stubbed screens.
- [x] Extract all 100 SVG icons, 37 illustrations, 35 screen mockups, 8 font files, and brand logos.
- [x] Copy high-resolution visual reference mockups to `references/`.
- [x] Extract exact design tokens (`constants.dart`, `app_theme.dart`, `theme_data.dart`).
- [x] Author comprehensive analysis documentation:
  - `FLUTTER_SCREEN_INVENTORY.md`
  - `ASSET_INVENTORY.md`
  - `MIGRATION_MAPPING.md`
  - `MIGRATION_PLAN.md`

---

## Phase 2 — Project Setup, Design Tokens & Core Primitives

### Objectives
Establish the design system foundation, asset pipeline, and atomic UI components matching Flutter's `lib/components/` and `lib/theme/`.

### Work Breakdown
1. **Asset Integration**:
   - Transfer required SVG icons into `assets/icons/` with `react-native-svg-transformer` support.
   - Load `Plus Jakarta Sans` and `Grandis Extended` (or approved fallback) via `expo-font`.
   - Transfer paired Light/Dark illustrations from `flutter-source-reference/assets/Illustration/`.
2. **Design Tokens (`src/constants/theme.ts`)**:
   - Implement exact color palette: Primary Purple (`#7B61FF`), Black Ramp (`#16161E` down to `#F3F3F4`), White Ramp, Greys (`#B8B5C3`, `#F8F8F9`), Price Cyan (`#31B0D8`), Feedback colors (`#2ED573`, `#FFBE21`, `#EA5B5B`).
   - Standardize geometry: `defaultPadding: 16`, `defaultBorderRadius: 12`, `defaultDuration: 300ms`.
3. **Atomic UI Primitives**:
   - `Button`: Primary Elevated, Outlined (1.5px border), TextButton.
   - `Input`: Filled light grey input with outline borders, prefix/suffix SVG icon slots, error states.
   - `BannerDiscountTag`: Rounded pill badge for percentage discounts.
   - `ProductCard`: Exact aspect ratio (1.15), brand subtitle, title, dual price display (cyan discounted + strike-through original), and favorite badge.
   - `SecondaryProductCard`: Horizontal row layout for search results and compact lists.
   - `SkeletonLoader`: Pulsing placeholder rectangles matching `lib/components/skleton/`.

---

## Phase 3 — Authentication & Onboarding Flow

### Objectives
Faithfully recreate the 5-step onboarding slider, Login form, Sign Up form, and Password Recovery sequence.

### Work Breakdown
1. **Onboarding (`OnBordingScreen`)**:
   - Implement horizontal swiping with active animated dot indicators.
   - Bind 5 illustration steps (`Illustration-0.png` through `4.png`).
   - "Get Started" and "Skip" navigation controls.
2. **Login (`LoginScreen`)**:
   - Hero header image (`login_light.png`).
   - Email input with regex validation (`emaildValidator`).
   - Password input with 8-character and special symbol validation (`passwordValidator`).
   - "Forgot Password?" trigger and "Sign Up" route link.
3. **Sign Up (`SignUpScreen`)**:
   - Hero header image (`signUp_light.png`).
   - Input fields with validators.
   - Terms & Conditions checkbox toggle.
4. **Password Recovery Sequence (`PasswordRecoveryScreen`)**:
   - Implement the 5-step recovery flow depicted in the reference mockups:
     1. Email entry
     2. Verification code (OTP) entry with countdown timer
     3. Password reset form
     4. Success confirmation modal

---

## Phase 4 — Navigation Shell & Tab Architecture

### Objectives
Implement the 5-tab application shell (`EntryPoint`) using Expo Router with custom SVG tab icons, unread notification badges, and animated transitions.

### Work Breakdown
1. **Tabs Layout (`app/(tabs)/_layout.tsx`)**:
   - Tab 1: **Shop** (`Shop.svg`) -> Home Feed
   - Tab 2: **Discover** (`Category.svg`) -> Category Accordion
   - Tab 3: **Bookmark** (`Bookmark.svg`) -> Wishlist Grid
   - Tab 4: **Cart** (`Bag.svg` / `bag_full.svg`) -> Shopping Bag
   - Tab 5: **Profile** (`Profile.svg`) -> User Profile
2. **Global Header (AppBar)**:
   - Centered `Shoplon` SVG logo.
   - Left action: optional back button or drawer.
   - Right actions: Search icon button (`Search.svg`) and Notification bell (`Notification.svg`) with unread badge.
3. **Tab Switch Transitions**:
   - Configure subtle cross-fade screen transition matching Flutter's `FadeThroughTransition`.

---

## Phase 5 — Home Screen & Catalog Feeds

### Objectives
Build the complete `HomeScreen` with nested scroll views, promo banners, countdown timers, and product carousels.

### Work Breakdown
1. **Promo Banners Carousel**:
   - Autoscrolling horizontal banner slider with page indicators.
   - Support `BannerMStyle1`, `BannerSStyle1`, and `BannerSStyle5` banner layouts.
2. **Category Filter Bar**:
   - Horizontal scrolling pills (All, On Sale, Men, Women, Kids, Accessories) with active highlight state.
3. **Product Sections**:
   - **Popular Products**: Horizontal scrolling `ProductCard` list.
   - **Flash Sale Banner**: Dark promotional card with real-time countdown timer (`HH:MM:SS`) and horizontal sale items.
   - **Best Sellers**: Horizontal product list.
   - **Most Popular**: 2-column vertical product grid.
4. **Bookmark / Wishlist Screen (`BookmarkScreen`)**:
   - 2-column grid (`FlatList numColumns={2}`) with bookmark toggle interaction.

---

## Phase 6 — Product Discovery, Details & Bottom Sheets

### Objectives
Recreate the expandable category accordion, full product details page, and interactive modal sheets.

### Work Breakdown
1. **Discover Screen (`DiscoverScreen`)**:
   - Reusable `SearchForm` header with prefix search icon and suffix filter button.
   - Expandable accordion tiles (`ExpansionTile`) for categories (On Sale, Man's, Woman's, Kids, Accessories) with child sub-categories.
2. **Product Details Screen (`ProductDetailsScreen`)**:
   - Full-width swipeable image carousel with dot pagination.
   - Product brand, title, availability badge ("In Stock" / "Out of Stock").
   - Star rating summary with total review count.
   - Product description and expandable policy tiles.
   - Sticky bottom bar with unit price and "Buy Now" CTA.
3. **Modal Bottom Sheets**:
   - **Buy Now Sheet (`ProductBuyNowScreen`)**:
     - Product thumbnail, live unit price.
     - Color swatch dots with active ring.
     - Size selection chips (S, M, L, XL) with "Size Guide" trigger.
     - Quantity stepper (`- [count] +`).
     - "Check Store Availability" trigger.
     - "Add to Bag" primary button.
   - **Size Guide Sheet (`SizeGuideScreen`)**:
     - Measurement diagram and `InchesSizeTable` data table.
   - **Product Returns Sheet (`ProductReturnsScreen`)**:
     - Return policy text and 30-day guarantee info.
   - **Store Locator Sheet (`LocationPermissonStoreAvailabilityScreen`)**:
     - Postal code search and geocoding permission prompt.
   - **Added to Cart Sheet (`AddedToCartMessageScreen`)**:
     - Success illustration with "Checkout" and "Continue Shopping" actions.

---

## Phase 7 — Cart, Checkout & Order Management

### Objectives
Reconstruct the complete cart and checkout flow based on the reference mockups in `references/` (`Cart_1.png` - `Cart_6.png` and `Orders.png`).

### Work Breakdown
1. **Cart Screen (`CartScreen`)**:
   - List of added products with image, title, selected size/color, and quantity stepper.
   - Swipe-to-delete item action.
   - Coupon code input with "Apply" button.
   - Order summary breakdown: Subtotal, Shipping fee, Estimated Tax, Discount, Total.
   - "Proceed to Checkout" primary action.
2. **Order Review & Checkout Workflow**:
   - Delivery address selector card (`Addresses.png`).
   - Shipping method selector (Standard, Express, Store Pickup).
   - Payment method selector (Credit/Debit Card, Net Banking, Cash on Delivery).
   - Order confirmation screen with success illustration (`Success_lightTheme.png`).
3. **Orders History (`OrdersScreen`)**:
   - Active orders and past orders tabs.
   - Render `OrderStatusCard` with 4-stage `OrderProcess` timeline stepper (`Order placed` -> `Processing` -> `Packed` -> `Delivered`).
   - "Cancel Order" modal with cancellation reason options (`Cancel order - Select a reason.png`).

---

## Phase 8 — Profile, Wallet, Preferences & Notifications

### Objectives
Implement user account management, digital wallet, preferences toggles, and notification settings.

### Work Breakdown
1. **User Profile Screen (`ProfileScreen`)**:
   - Avatar, user name, email, and "Edit Profile" action.
   - Account menu list tiles: My Orders, Wishlist, Saved Addresses, Payment Methods, Wallet, Cookie Preferences, Language, Notifications, Log Out.
2. **Wallet Screen (`WalletScreen`) & Empty Wallet (`EmptyWalletScreen`)**:
   - Digital card balance preview with decorative `Card_Pattern.svg` overlay.
   - "Top Up" and "Transfer" quick action buttons.
   - Transaction history list with product thumbnails and amounts.
   - Empty wallet illustration when zero transactions exist.
3. **Preferences Screen (`PreferencesScreen`)**:
   - Switch toggles for Analytics, Personalization, Marketing, and Social cookies.
4. **Notifications Flow**:
   - Notification feed (`Notification.png`).
   - Notification permissions prompt (`Enable notification.png`).
   - Notification options toggles (`notification setting.png`).

---

## Phase 9 — Cross-Platform Verification & Quality Assurance

### Objectives
Verify visual parity, layout fidelity, and responsive design across iOS and Android.

### Verification Checklist
- [ ] Side-by-side comparison of each screen against reference screenshots in `references/`.
- [ ] Exact color match against hex values extracted in `MIGRATION_MAPPING.md`.
- [ ] Exact font rendering and typography hierarchy.
- [ ] Margins, padding, and border radius verified to `16px` / `12px` standards.
- [ ] Safe area insets verified on iPhone notch / Dynamic Island and Android system bars.
- [ ] Performance profiling: ensure 60fps scrolling on product feeds and carousels.
