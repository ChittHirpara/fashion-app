# Phase 8: Shoplon Profile, Wallet, Preferences & Notifications — Source Code Mapping

## 1. Executive Summary & Source Code Audit

In Phase 8, we migrate the Profile, Preferences, Wallet, Empty Wallet, and Notifications experiences from the original Flutter codebase (`flutter-source-reference/`) to React Native + Expo Router (`shoplon-expo/`).

### Source Code Audit & Public Repository Reality
An inspection of the upstream source repository reveals:
1. **Profile Screen (`lib/screens/profile/views/profile_screen.dart`)**:
   - **Fully Implemented in Flutter source code**.
   - Features `ProfileCard` (avatar, "Hi, {name}", Pro/Silver badge, email, chevron), promotional banner (`https://i.imgur.com/dz0BBom.png`), and structured menu sections:
     - **Account**: Orders, Returns, Wishlist, Addresses, Payment, Wallet.
     - **Personalization**: Notification (with trailing status), Preferences.
     - **Settings**: Language, Location.
     - **Help & Support**: Get Help, FAQ.
     - **Log Out**: Distinct error-colored action tile.
2. **Preferences Screen (`lib/screens/preferences/views/preferences_screen.dart`)**:
   - **Fully Implemented in Flutter source code**.
   - Titled "Cookie preferences" with "Reset" action button.
   - Contains 4 cookie preference categories with `CupertinoSwitch` toggles and comprehensive explanations: Analytics (default active), Personalization, Marketing, and Social Media Cookies.
3. **Wallet Screen (`lib/screens/wallet/views/wallet_screen.dart`)**:
   - **Fully Implemented in Flutter source code**.
   - Features `WalletBalanceCard` (aspectRatio 2, current balance, + Charge Balance button) and `WalletHistoryCard` (purchase and return transaction groups with dates, amounts, and `SecondaryProductCard` items).
4. **Empty Wallet Screen (`lib/screens/wallet/views/empty_wallet_screen.dart`)**:
   - **Fully Implemented in Flutter source code**.
   - Features `WalletBalanceCard`, `EmptyState` illustration (light/dark themed), "Empty wallet history" heading, and description text.
5. **Notifications Screens (`lib/screens/notification/view/`)**:
   - `notificatios_screen.dart`: Public repository renders `BuyFullKit(images: ["assets/screens/Notification.png"])` with AppBar and `DotsV.svg`.
   - `enable_notification_screen.dart`: Renders `BuyFullKit(images: ["assets/screens/Enable notification.png"])`.
   - `no_notification_screen.dart`: Renders `BuyFullKit(images: ["assets/screens/No notification.png"])`.
   - `notification_ontions_screen.dart`: Renders `BuyFullKit(images: ["assets/screens/notification setting.png"])`.
   - We faithfully align the existing Expo `app/notifications.tsx` route with the AppBar, options, and structured notifications without inventing backend push infrastructure.

---

## 2. Component & Screen Mapping Table

| Flutter Source Component / File | Purpose | Expo Target File | Implementation Status |
| :--- | :--- | :--- | :--- |
| `lib/screens/profile/views/profile_screen.dart` | Main Profile tab screen with user card, promo banner, and 4 menu categories | `shoplon-expo/app/(tabs)/profile.tsx` | Full 1:1 migration with live AuthContext integration, theme toggle, and route links |
| `lib/screens/profile/views/components/profile_card.dart` | User avatar, name, pro badge, and email header tile | `shoplon-expo/src/components/profile/ProfileCard.tsx` | Recreated matching exact typography, avatar radius, and badge |
| `lib/screens/profile/views/components/profile_menu_item_list_tile.dart` | Menu item with leading SVG, title, trailing chevron, and divider | `shoplon-expo/src/components/profile/ProfileMenuItem.tsx` | Recreated with SVG icon support and dividers |
| `lib/screens/preferences/views/preferences_screen.dart` | Cookie preferences screen with toggles and reset | `shoplon-expo/app/preferences.tsx` | Full 1:1 migration with AsyncStorage persistence and Theme toggle |
| `lib/screens/preferences/views/components/prederence_list_tile.dart` | Switch tile with title, description, and toggle | `shoplon-expo/src/components/preferences/PreferencesListTile.tsx` | 1:1 migration matching Flutter CupertinoSwitch styling |
| `lib/screens/wallet/views/wallet_screen.dart` | Wallet screen with balance card and history items | `shoplon-expo/app/wallet.tsx` | Full 1:1 migration with interactive charge balance modal and transaction history |
| `lib/screens/wallet/views/empty_wallet_screen.dart` | Empty wallet history placeholder screen | `shoplon-expo/app/empty-wallet.tsx` | Full 1:1 migration with themed empty illustration |
| `lib/screens/wallet/views/components/wallet_balance_card.dart` | Two-tone balance container with charge action | `shoplon-expo/src/components/wallet/WalletBalanceCard.tsx` | 1:1 migration matching colors `#7B61FF` and `#9581FF` |
| `lib/screens/wallet/views/components/wallet_history_card.dart` | Transaction history card with product thumbnails | `shoplon-expo/src/components/wallet/WalletHistoryCard.tsx` | 1:1 migration supporting return and purchase transaction types |
| `lib/screens/notification/view/notificatios_screen.dart` | Notifications feed screen | `shoplon-expo/app/notifications.tsx` | Faithful Expo screen with AppBar, DotsV menu, and notifications feed |
| `assets/icons/` | Profile, Wallet, and Settings SVGs | `shoplon-expo/src/components/icons/ProfileIcons.tsx` | Converted SVG icons (`Return`, `Wishlist`, `Address`, `Wallet`, `Preferences`, `Language`, `Help`, `FAQ`, `Logout`, `DotsV`) |

---

## 3. Data Structure & State Architecture

### 3.1 Preferences State
```typescript
export interface CookiePreferences {
  analytics: boolean;
  personalization: boolean;
  marketing: boolean;
  socialMedia: boolean;
}
```
Persisted under `@shoplon_cookie_preferences_v1`.

### 3.2 Wallet Transaction Model
```typescript
export interface WalletTransaction {
  id: string;
  isReturn: boolean;
  date: string;
  amount: number;
  products: {
    image: string;
    brandName: string;
    title: string;
    price: number;
    priceAfterDiscount?: number;
  }[];
}
```

---

## 4. Visual Identity & Design Tokens Applied
- **Primary Color**: `#7B61FF` (Shoplon Electric Purple)
- **Secondary Button Color**: `#9581FF` (Flutter charge balance button background)
- **Error Color**: `#EA5B5B` (Logout text and icon, purchase deductions)
- **Success Color**: `#2ED573` (Return refunds)
- **Divider Color**: Light: `#E8E8E9`, Dark: `rgba(255, 255, 255, 0.08)`
- **Border Radius**: `defaultBorderRadious = 12.0`
- **Typography**: Grandis Extended for balances, Plus Jakarta Display for copy.
