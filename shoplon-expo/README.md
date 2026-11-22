# Shoplon Expo — Premium Fashion E-Commerce App

A faithful React Native + Expo + TypeScript migration of the **Shoplon** Flutter e-commerce mobile application ([abuanwar072/E-commerce-Complete-Flutter-UI](https://github.com/abuanwar072/E-commerce-Complete-Flutter-UI)).

Shoplon reproduces the original Flutter UI with pixel-level precision, preserving the color palette (`#7B61FF`), typography (`Grandis Extended` & `Plus Jakarta Display`), layout geometries, card dimensions, interactive countdown timers, and bottom navigation shell.

---

## 📱 Features

- **Authentication & Onboarding**:
  - 5-slide animated onboarding experience with alternating headlines and illustrations.
  - Sign in, sign up, and 3-stage password recovery with 4-digit OTP code verification.
- **5-Tab Navigation Shell**:
  - **Shop (Home)**: Auto-advancing 4s promo carousel, categories bar, popular items, live 8-hour flash sale countdown timer, and secondary product cards.
  - **Discover**: Expandable accordion category catalog (`ExpansionCategory`), search input, and subcategory browsing.
  - **Bookmark**: Wishlist synchronized with heart/bookmark toggles across cards.
  - **Cart**: Shopping bag with variant controls (color, size, quantity), promo coupon codes (`SHOPLON20`), price summary breakdown, and live tab badge.
  - **Profile**: Avatar card with VIP Silver badge, promo banner, and 4 categorized setting sections.
- **Product Details & Purchasing**:
  - Hero image gallery with thumbnail previews, size guide modal, 30-day return policy, and rating breakdowns.
  - Replicated bottom sheet modal for color and size selection, quantity stepper, and "Added to Cart" confirmation.
- **Checkout & Order Tracking**:
  - Shipping address selection, payment method options (Credit Card, Apple Pay, Cash on Delivery), and order placement.
  - 1:1 Dart port of `OrderProgress` and `OrderStatusCard` featuring a 5-stage progress indicator (`Ordered`, `Processing`, `Packed`, `Shipped`, `Delivered`/`Canceled`).
- **Preferences & Digital Wallet**:
  - Cookie preferences toggles with "Reset" and integrated Dark Mode theme toggle.
  - Digital wallet with balance card, interactive top-up modal (+ $50, + $100, + $250), purchase/return transaction history, and empty wallet state.
- **Theming & Offline Persistence**:
  - Full support for both daylight light theme and `#101015` dark theme.
  - Offline persistence with `@react-native-async-storage/async-storage`.

---

## 📸 Screenshots

| Onboarding | Home Feed | Product Details | Shopping Bag |
| :---: | :---: | :---: | :---: |
| *[Onboarding Screen]* | *[Home Screen]* | *[Product Details]* | *[Cart Screen]* |

| Checkout | Order Tracking | Profile & Settings | Digital Wallet |
| :---: | :---: | :---: | :---: |
| *[Checkout Review]* | *[5-Step Order Progress]* | *[Profile Menu]* | *[Wallet History]* |

---

## 🛠️ Technology Stack

- **React Native 0.88.1**
- **Expo SDK 58**
- **TypeScript 5.9+** & **React 19.3**
- **Expo Router 58.0**
- **React Native Reanimated & Gesture Handler**
- **React Native Pager View**
- **React Native SVG**
- **AsyncStorage**

---

## 🚀 Getting Started

### 1. Installation
Clone the repository and install dependencies:

```bash
cd shoplon-expo
npm install
```

### 2. Development Server
Start the Metro development server:

```bash
npx expo start --port 8082
```

### 3. Running on Devices / Simulators
- **Android**: Press `a` in the terminal or run `npm run android`
- **iOS**: Press `i` in the terminal or run `npm run ios`
- **Expo Go**: Scan the QR code in the terminal using the Expo Go mobile app.

### 4. Verification & Testing
```bash
# Typecheck with TypeScript (0 errors)
npx tsc --noEmit

# Validate Expo dependencies
npx expo-doctor
```

---

## 📂 Project Structure

```
shoplon-expo/
├── app/                  # Expo Router file-based screens
│   ├── (auth)/           # Onboarding, Login, Signup, Forgot Password
│   ├── (tabs)/           # Shop, Discover, Bookmark, Cart, Profile
│   ├── buy-now.tsx       # Buy Now configuration
│   ├── checkout.tsx      # Checkout & review
│   ├── orders.tsx        # Order history & live 5-step status tracking
│   ├── preferences.tsx   # Cookie preferences & dark theme switch
│   ├── product-details.tsx # Product details
│   └── wallet.tsx        # Digital wallet
├── src/
│   ├── components/       # Modular UI components (banners, cart, order, product, etc.)
│   ├── context/          # AuthContext, BookmarkContext, CartContext, ThemeContext
│   ├── data/             # Typed product catalog & demo records
│   └── theme/            # Color tokens, fonts, and theme providers
└── assets/               # Fonts, SVG icons, and illustrations
```

---

## ⚠️ Notes & Limitations

- **Commercial Stubs in Upstream Source**: The upstream public Flutter repository contains `BuyFullKit` image placeholders on several screens. In this Expo migration, all screens were faithfully reconstructed using reference screenshots and fully implemented Flutter widgets.
- **Payment & Backend APIs**: The application is an offline-first frontend client. Payment processing, order placement, and push notification toggles are simulated locally and safely persisted in `AsyncStorage`. Real payment gateways (e.g. Stripe) and push services (APNs/FCM) are not attached.
