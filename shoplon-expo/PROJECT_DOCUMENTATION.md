# Shoplon Expo — Complete Project Documentation

## 1. Project Overview

**Shoplon Expo** is a native cross-platform e-commerce mobile application for iOS and Android, built with React Native and Expo Router. It is a faithful, pixel-level migration of the Flutter Shoplon e-commerce application ([abuanwar072/E-commerce-Complete-Flutter-UI](https://github.com/abuanwar072/E-commerce-Complete-Flutter-UI.git)).

The application reproduces the complete visual identity, typography, spacing, navigation shell, and interactive flows of the original Flutter app, while implementing a scalable TypeScript React architecture with offline persistence.

---

## 2. Technology Stack

- **Framework**: React Native 0.88.1, Expo SDK 58
- **Language**: TypeScript 5.9+ / React 19.3
- **Routing**: Expo Router 58.0 (file-based navigation with native stack and tabs)
- **State Management**: React Context (`AuthContext`, `ThemeProvider`, `BookmarkContext`, `CartContext`)
- **Offline Storage**: `@react-native-async-storage/async-storage`
- **Gestures & Animations**: `react-native-gesture-handler`, `react-native-reanimated`, `react-native-pager-view`
- **Vector Graphics**: `react-native-svg` (customized SVG components converted from Flutter vector assets)
- **Typography**: Custom fonts (`Plus Jakarta Display` & `Grandis Extended`) loaded via `expo-font`
- **Safe Area**: `react-native-safe-area-context`

---

## 3. Directory & Folder Structure

```
shoplon-expo/
├── app/                          # Expo Router file-based screens & layouts
│   ├── _layout.tsx               # Root application shell (Theme, Auth, Bookmark, Cart providers)
│   ├── index.tsx                 # App entry with smart redirect & design system preview
│   ├── (auth)/                   # Authentication route group
│   │   ├── _layout.tsx           # Auth stack layout
│   │   ├── onboarding.tsx        # 5-slide OnBordingScreen migration
│   │   ├── login.tsx             # LogInScreen migration
│   │   ├── signup.tsx            # SignUpScreen migration
│   │   └── forgot-password.tsx   # 3-stage password recovery flow
│   ├── (tabs)/                   # 5-destination bottom navigation shell (EntryPoint)
│   │   ├── _layout.tsx           # Bottom tab bar with dynamic cart badge
│   │   ├── index.tsx             # 1. Shop (Home Feed)
│   │   ├── discover.tsx          # 2. Discover (Categories accordion)
│   │   ├── bookmark.tsx          # 3. Bookmark (Saved Wishlist)
│   │   ├── cart.tsx              # 4. Cart (Shopping Bag)
│   │   └── profile.tsx           # 5. Profile (Account & Settings)
│   ├── buy-now.tsx               # Standalone product configuration screen
│   ├── checkout.tsx              # Order checkout & review screen
│   ├── empty-wallet.tsx          # Empty wallet history screen
│   ├── kids.tsx                  # Kids category catalog screen
│   ├── notifications.tsx         # Notifications feed screen
│   ├── on-sale.tsx               # On-sale promotional catalog screen
│   ├── orders.tsx                # Orders history and live 5-step status tracking
│   ├── preferences.tsx           # Cookie preferences and dark theme toggle
│   ├── product-details.tsx       # Product details screen with hero gallery & review cards
│   ├── product-returns.tsx       # 30-day return policy and steps
│   ├── search.tsx                # Search screen with filters modal
│   ├── size-guide.tsx            # Size guide table screen
│   └── wallet.tsx                # Digital wallet balance & transaction history
├── src/                          # Application source code
│   ├── assets/                   # Centralized asset imports (illustrations, images)
│   ├── components/               # Modular reusable UI components
│   │   ├── banners/              # Carousel banners & countdown timers
│   │   ├── cart/                 # Cart items, coupon card, price summary, empty state
│   │   ├── icons/                # Converted SVG icons (Auth, Home, Nav, Product, Cart, Profile)
│   │   ├── navigation/           # ShoplonHeader and AppBar components
│   │   ├── order/                # 1:1 Dart OrderProgress & OrderStatusCard
│   │   ├── preferences/          # PreferencesListTile
│   │   ├── product/              # Product cards, selectors, galleries, buy now modal
│   │   ├── profile/              # ProfileCard and ProfileMenuItem
│   │   └── wallet/               # WalletBalanceCard and WalletHistoryCard
│   ├── context/                  # Context providers (Auth, Theme, Bookmark, Cart)
│   ├── data/                     # Typed demo product catalog and categories
│   └── theme/                    # Color constants, typography styles, and ThemeProvider
├── assets/                       # Static fonts, icons, and illustrations
│   ├── fonts/                    # Plus Jakarta & Grandis Extended font binaries
│   ├── icons/                    # Original Flutter SVG assets
│   └── images/                   # Product and banner images
├── app.json                      # Expo project configuration
├── package.json                  # Dependencies and scripts
└── tsconfig.json                 # TypeScript configuration
```

---

## 4. Context & State Architecture

### 4.1 Authentication Context (`src/context/AuthContext.tsx`)
- Manages `isOnboarded`, `isAuthenticated`, and `user`.
- Persists to `@shoplon_onboarded_v1` and `@shoplon_user_v1`.
- Methods: `completeOnboarding()`, `login(email)`, `logout()`, `resetOnboarding()`.

### 4.2 Theme Context (`src/theme/ThemeContext.tsx`)
- Manages `themeMode` (`'light'` or `'dark'`).
- Persists to `@shoplon_theme_mode`.
- Methods: `toggleTheme()`, `setThemeMode()`.
- Synchronizes with Flutter light/dark color definitions (`#FFFFFF` / `#101015`).

### 4.3 Bookmark Context (`src/context/BookmarkContext.tsx`)
- Manages saved product wishlists across Home, Details, and Bookmark screens.
- Persists to `@shoplon_bookmarks_v1`.
- Methods: `isBookmarked(id)`, `toggleBookmark(product)`, `clearBookmarks()`.

### 4.4 Cart & Orders Context (`src/context/CartContext.tsx`)
- Manages items, quantity adjustments, variants, promo coupon calculations, and order records.
- Persists to `@shoplon_cart_v1` and `@shoplon_orders_v1`.
- Methods:
  - `addItem(product, { color, size, quantity })`
  - `removeItem(cartItemId)`
  - `updateQuantity(cartItemId, delta)`
  - `applyCoupon(code)`
  - `createOrder(address, paymentMethod)`
  - `cancelOrder(orderId)`

---

## 5. Storage Keys Reference

| Storage Key | Managed Entity | Context / Provider |
| :--- | :--- | :--- |
| `@shoplon_onboarded_v1` | First-launch onboarding state | `AuthContext` |
| `@shoplon_user_v1` | Logged-in user credentials | `AuthContext` |
| `@shoplon_theme_mode` | User-selected theme mode | `ThemeContext` |
| `@shoplon_bookmarks_v1` | Wishlist items array | `BookmarkContext` |
| `@shoplon_cart_v1` | Active shopping bag items | `CartContext` |
| `@shoplon_orders_v1` | Order history records | `CartContext` |
| `@shoplon_cookie_preferences_v1` | Cookie consent selections | `app/preferences.tsx` |

---

## 6. Installation & Development

### 6.1 Prerequisites
- Node.js 18+ or 20+
- npm 9+
- Expo Go app on iOS/Android, or an emulator/simulator

### 6.2 Setup Instructions
```bash
# 1. Navigate to the shoplon-expo directory
cd shoplon-expo

# 2. Install dependencies
npm install

# 3. Start the Expo development server
npx expo start --port 8082
```

### 6.3 Run Commands
- Start Metro Bundler: `npm start` (or `npx expo start`)
- Run on Android: `npm run android` (or press `a` in Metro terminal)
- Run on iOS: `npm run ios` (or press `i` in Metro terminal)
- Run TypeScript Verification: `npx tsc --noEmit`
- Run Expo Doctor Check: `npx expo-doctor`
