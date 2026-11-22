# Comprehensive Asset Inventory & Audit

> **Source**: `flutter-source-reference/assets/`  
> **Prepared for**: React Native + Expo Migration (Phase 1)  
> **Total Asset Files**: 193 files (100 SVG icons, 37 illustrations, 35 screen mockups, 8 font files, 6 country flags, 5 auth hero images, 2 brand logos)

---

## 1. Overview & Directory Structure

```
flutter-source-reference/assets/
├── flags/              # 6 Country flag vector files (SVG)
├── fonts/              # 8 TrueType & OpenType font files
│   ├── grandis_extended/  # 5 weights: Thin, Regular, Medium, Bold, Black
│   └── plus_jakarta/      # 3 weights: Regular, Medium, Bold
├── icons/              # 100 Specialized e-commerce SVG icons
├── Illustration/       # 37 Illustrations (paired Light & Dark modes)
├── images/             # 5 Auth & notification raster images (PNG)
├── logo/               # Shoplon official brand logo (SVG)
└── screens/            # 35 High-resolution reference mockups (PNG)
```

---

## 2. Vector Icon Inventory (`assets/icons/`)

All icons are clean, standard SVG vector graphics designed on a 24x24 or 32x32 viewbox grid. They migrate directly to React Native using `react-native-svg` and `react-native-svg-transformer`.

### A. Navigation & Shell Icons
| Icon Name | File Path | Usage in Flutter App | React Native Target |
|-----------|-----------|----------------------|---------------------|
| `Shop.svg` | `assets/icons/Shop.svg` | Bottom Tab 1: Shop / Home | `<ShopIcon />` (`react-native-svg`) |
| `Category.svg` | `assets/icons/Category.svg` | Bottom Tab 2: Discover | `<CategoryIcon />` |
| `Bookmark.svg` | `assets/icons/Bookmark.svg` | Bottom Tab 3: Wishlist | `<BookmarkIcon />` |
| `Bag.svg` | `assets/icons/Bag.svg` | Bottom Tab 4: Cart | `<BagIcon />` |
| `bag_full.svg` | `assets/icons/bag_full.svg` | Cart with items badge | `<BagFullIcon />` |
| `Profile.svg` | `assets/icons/Profile.svg` | Bottom Tab 5: Profile | `<ProfileIcon />` |
| `Search.svg` | `assets/icons/Search.svg` | AppBar search trigger & SearchForm | `<SearchIcon />` |
| `Notification.svg` | `assets/icons/Notification.svg` | AppBar notification bell | `<NotificationIcon />` |

### B. Directional & Navigation Controls
| Icon Name | File Path | Usage |
|-----------|-----------|-------|
| `Arrow - Down.svg` | `assets/icons/Arrow - Down.svg` | Dropdown triggers |
| `Arrow - Left.svg` | `assets/icons/Arrow - Left.svg` | Back button |
| `Arrow - Right.svg` | `assets/icons/Arrow - Right.svg` | List item disclosure indicator |
| `Arrow - Up.svg` | `assets/icons/Arrow - Up.svg` | Scroll-to-top |
| `miniDown.svg`, `miniLeft.svg`, `miniRight.svg`, `miniTop.svg` | `assets/icons/mini*.svg` | Compact disclosure chevrons |
| `Close.svg`, `Close-Circle.svg` | `assets/icons/Close*.svg` | Modal dismiss buttons |
| `DotsH.svg`, `DotsV.svg` | `assets/icons/Dots*.svg` | Contextual action overflow menus |

### C. E-Commerce & Product Detail Icons
| Icon Name | File Path | Usage |
|-----------|-----------|-------|
| `Discount.svg`, `Discount_tag.svg` | `assets/icons/Discount*.svg` | Sale badges, coupon chips |
| `Sale.svg` | `assets/icons/Sale.svg` | Flash sale category pill |
| `Stores.svg`, `Location.svg`, `Mylocation.svg` | `assets/icons/Stores.svg` etc. | Store pickup, geocoding |
| `Sizeguid.svg` | `assets/icons/Sizeguid.svg` | Size guide modal trigger |
| `Return.svg` | `assets/icons/Return.svg` | 30-day return policy sheet |
| `Delivery.svg`, `Standard.svg` | `assets/icons/Delivery.svg` | Shipping method indicators |
| `Star.svg`, `Star-bold.svg`, `Star_filled.svg` | `assets/icons/Star*.svg` | Review ratings rating bar |
| `Like.svg`, `Dislike.svg` | `assets/icons/Like.svg` | Customer feedback on reviews |
| `Coupon.svg` | `assets/icons/Coupon.svg` | Promotional discount code entry |
| `Order.svg`, `Trackorder.svg` | `assets/icons/Order.svg` | Order status and tracking |
| `Wishlist.svg` | `assets/icons/Wishlist.svg` | Favorite button toggle |

### D. Payment & Wallet Icons
| Icon Name | File Path | Usage |
|-----------|-----------|-------|
| `Wallet.svg` | `assets/icons/Wallet.svg` | User digital wallet |
| `card.svg`, `Newcard.svg` | `assets/icons/card.svg` | Credit/Debit card payment |
| `Cash.svg`, `Payonline.svg` | `assets/icons/Cash.svg` | COD and Net Banking |
| `CVV.svg` | `assets/icons/CVV.svg` | Security code helper tooltip |
| `Card_Pattern.svg` | `assets/icons/Card_Pattern.svg` | Decorative credit card background overlay |

### E. Account, Social & Utility Icons
| Icon Name | File Path | Usage |
|-----------|-----------|-------|
| `Address.svg` | `assets/icons/Address.svg` | Saved addresses list |
| `Lock.svg`, `Fingerprint.svg`, `FaceId.svg` | `assets/icons/Lock.svg` etc. | Security & Biometrics |
| `Preferences.svg`, `Setting.svg` | `assets/icons/Preferences.svg` | Cookie & system settings |
| `Language.svg` | `assets/icons/Language.svg` | Multi-language selector |
| `Logout.svg` | `assets/icons/Logout.svg` | Sign out action |
| `Man.svg`, `Woman.svg`, `Child.svg`, `Accessories.svg`, `Man&Woman.svg` | `assets/icons/*.svg` | Category classification |
| `Facebook.svg`, `Instagram.svg`, `twitter.svg`, `Linkedin.svg`, `Behance.svg`, `Dribbble.svg` | `assets/icons/*.svg` | Social share & brand links |
| `world_map.svg` | `assets/icons/world_map.svg` | Store locator background graphic |

---

## 3. Brand & Country Flag Assets

### A. Brand Logo
- **`assets/logo/Shoplon.svg`**:  
  Primary horizontal wordmark + icon mark for the FlutterShop application. Used in `EntryPoint` AppBar header.

### B. Internationalization Flags (`assets/flags/`)
- `England.svg`: English (en-US / en-GB)
- `france.svg`: French (fr-FR)
- `German.svg`: German (de-DE)
- `India.svg`: Hindi / Indian English (en-IN)
- `Italy.svg`: Italian (it-IT)
- `japanese.svg`: Japanese (ja-JP)

---

## 4. Illustration Assets Matrix (`assets/Illustration/`)

The repository includes paired raster illustrations for both Light and Dark modes:

| Concept / Workflow | Light Theme Asset | Dark Theme Asset | Usage |
|--------------------|-------------------|------------------|-------|
| **Onboarding Step 1** | `Illustration-0.png` | `Illustration_darkTheme_0.png` | Discover latest fashion trends |
| **Onboarding Step 2** | `Illustration-1.png` | `Illustration_darkTheme_1.png` | Secure online payment methods |
| **Onboarding Step 3** | `Illustration-2.png` | `Illustration_darkTheme_2.png` | Real-time order tracking |
| **Onboarding Step 4** | `Illustration-3.png` | `Illustration_darkTheme_3.png` | Hassle-free doorstep returns |
| **Onboarding Step 5** | `Illustration-4.png` | `Illustration_darkTheme_4.png` | 24/7 Premium customer support |
| **Empty State** | `EmptyState_lightTheme.png` | `EmptyState_darkTheme.png` | Empty Cart, Empty Wallet, Empty Wishlist |
| **Success State** | `success.png`, `Success_lightTheme.png` | `success_dark.png`, `Success_darkTheme.png` | Added to cart, Order Placed, Reset password |
| **Error / Failed** | `Failed_lightTheme.png` | `Failed_darkTheme.png` | Payment failed, order submission failure |
| **No Search Results** | `NoResult.png` | `NoResultDarkTheme.png` | Search query yielded 0 products |
| **No Internet Connection** | `no_internet.png` | `no_internet_dark.png` | Offline / Network loss error screen |
| **Server Error** | `server_error.png` | `server_error_dark.png` | HTTP 500 / API failure state |
| **Turn On Notifications** | `TurnOnNotification_lightTheme.png` | `TurnOnNotification_darkTheme.png` | Push notification permission prompt |
| **Cash on Delivery** | `PayWithCash_lightTheme.png` | `PayWithCash_darkTheme.png` | Checkout COD confirmation |
| **Biometric Authentication** | `faceId.png`, `fingerprint.png` | `faceId_dark.png`, `fingerprint_dark.png` | FaceID and TouchID setup screens |
| **Password & Security** | `Password.png` | `Password_dark.png`, `VerificationCode_dark.png` | Password recovery and OTP entry |
| **Customer Support** | `Help_lightTheme.png` | `Help_darkTheme.png` | Help center & FAQ header |

---

## 5. High-Resolution Screen Mockups (`assets/screens/` & `references/`)

All 35 mockups have been copied to `references/` for visual verification and pixel-perfect UI migration:

| Filename | Dimensions | Theme | Description / Screen Target |
|----------|------------|-------|-----------------------------|
| `Cart_1.png` - `Cart_6.png` | 1170x2532 | Light | Full Cart workflow: items list, voucher entry, price breakdown, checkout transition |
| `Orders.png` | 1170x2532 | Light | Orders list with status badges (`Processing`, `Delivered`, `Cancelled`) |
| `Cancel order - Select a reason.png` | 1170x2532 | Light | Modal selector with cancellation radio reasons |
| `Addresses.png`, `Shipping information.png` | 1170x2532 | Light | Delivery address management, default tags, new address form |
| `SEARCH_1.png` - `Search_8.png` | 1170x2532 | Light | Recent searches, trending chips, filter bottom sheet (price, brand, color, size, rating) |
| `Product detail.png` | 1170x2532 | Light | Complete product page with carousel, specs, reviews, and Buy Now sheet |
| `Profile.png`, `Edit profile.png` | 1170x2532 | Light | Account overview, user stats, avatar upload, editable name/phone/email inputs |
| `reviews.png`, `Add review rate.png` | 1170x2532 | Light | Rating distribution bars, review list, interactive star selector and photo uploader |
| `Size Guide.png` | 1170x2532 | Light | Measurement diagrams and size comparison table |
| `Kids.png`, `On sales.png` | 1170x2532 | Light | Specialized category landing feeds with hero banners and curated grids |
| `Forgot_password.png` - `Reset password.png` | 1170x2532 | Light | 5-step recovery flow (email request, OTP verification, new password entry, success confirmation) |
| `Notification.png`, `Enable notification.png` | 1170x2532 | Light | Notification feed, permission graphic, granularity toggles |

---

## 6. Typography & Font Specifications

```
assets/fonts/
├── grandis_extended/
│   ├── GrandisExtended-Thin.ttf
│   ├── GrandisExtended-Regular.ttf
│   ├── GrandisExtended-Medium.ttf
│   ├── GrandisExtended-Bold.ttf
│   └── GrandisExtended-Black.ttf
└── plus_jakarta/
    ├── PlusJakartaDisplay-Regular.otf
    ├── PlusJakartaDisplay-Medium.otf
    └── PlusJakartaDisplay-Bold.otf
```

### Font Metrics & Target Mappings
1. **Primary Text Font (`Plus Jakarta Display`)**:
   - Weights in repo: Regular (400), Medium (500), Bold (700)
   - Usage: Body text, buttons, form inputs, list items, price tags, badges.
   - Licensing: `Plus Jakarta Sans` is an open-source Google Font (OFL - Open Font License). Freely distributable and compatible with Expo Font (`useFonts`).
2. **Display & Accent Font (`Grandis Extended`)**:
   - Weights in repo: Thin (100), Regular (400), Medium (500), Bold (700), Black (900)
   - Usage: Banner headlines, brand promo cards, large numeric discounts (`-20% OFF`).
   - Licensing Consideration: *Grandis Extended* is a commercial type design by Fontfabric. In the Flutter reference template, TTF files are committed to `assets/fonts/grandis_extended/`.
   - Migration Recommendation: For native Expo builds, we can load the bundled TTF fonts directly via `expo-font`. For production releases, a free open-source equivalent with wide geometric proportions (such as `Syne Bold`, `Cabinet Grotesk`, or `Plus Jakarta Sans ExtraBold`) can serve as an unencumbered fallback.

---

## 7. Remote Demo Media (Imgur CDN Links)

The Flutter demo data relies on several external Imgur hosted images:

| Category | URL | Usage in Code |
|----------|-----|---------------|
| Product 1 | `https://i.imgur.com/CGCyp1d.png` | Mountain Warehouse Coat (Women) |
| Product 2 | `https://i.imgur.com/AkzWQuJ.png` | Lipsy London Floral Dress |
| Product 3 | `https://i.imgur.com/J7mGZ12.png` | Casual Leather Handbag |
| Product 4 | `https://i.imgur.com/q9oF9Yq.png` | Mountain Beta Warehouse Jacket |
| Product 5 | `https://i.imgur.com/MsppAcx.png` | Nike Air Max 270 Sneakers |
| Product 6 | `https://i.imgur.com/JfyZlnO.png` | Green Poplin Ruched Blouse |
| Product 7 | `https://i.imgur.com/tXyOMMG.png` | Best Seller Ruched Front Top |
| Product 8 | `https://i.imgur.com/h2LqppX.png` | White Satin Corset Top |
| Category Women | `https://i.imgur.com/5M89G2P.png` | Discover Category Hero |
| Category Men | `https://i.imgur.com/UM3GdWg.png` | Discover Category Hero |
| Category Kids | `https://i.imgur.com/Lp0D6k5.png` | Discover Category Hero |
| Category Accessories | `https://i.imgur.com/3mSE5sN.png` | Discover Category Hero |

> [!WARNING] Production Longevity Notice  
> Public Imgur URLs are subject to deletion, rate limits, or CDN throttling. During Phase 2 implementation, all demo images should either be backed up into the app's local assets or uploaded to our persistent backend Cloudinary bucket.
