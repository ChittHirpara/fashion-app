# ReWear AI

> **Style more. Buy less. Wear better.**

ReWear AI is an AI-powered personal fashion stylist and digital wardrobe application engineered to elevate daily style with editorial intention, capsule cohesion, and sustainable wardrobe longevity.

---

## Brand & Aesthetic Identity

- **Design Philosophy**: High-fashion editorial meets modern AI intelligence.
- **Palette**:
  - `Background`: `#F7F4EE` (Warm Ivory Canvas)
  - `Secondary Background`: `#E8E0D4` (Muted Alabaster / Oatmeal)
  - `Accent`: `#B49A7A` (Champagne Bronze / Warm Sand)
  - `Primary Text`: `#292722` (Deep Charcoal Espresso)
  - `Secondary Text`: `#888176` (Mineral Warm Taupe)
  - `White`: `#FFFFFF` (Crisp Accent Surface)
  - `Border`: `#E7E0D6` (Hairline Separation)
- **Typography**:
  - Headings & Editorial Display: **Cormorant Garamond** (Serif)
  - Body & UI Controls: **DM Sans** (Humanist Geometric Sans)
  - Letter Spacing: Refined uppercase tracking with generous line-heights

---

## Technology Stack

- **Framework**: [React Native](https://reactnative.dev/) with [Expo SDK 58](https://expo.dev/)
- **Routing**: [Expo Router v58](https://docs.expo.dev/router/introduction/) (File-based routing)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict mode)
- **State Persistence**: `@react-native-async-storage/async-storage`
- **Animation**: [React Native Reanimated v4](https://docs.swmansion.com/react-native-reanimated/)
- **Gradients**: `expo-linear-gradient` (Editorial photography scrims)
- **Typography Packages**: `@expo-google-fonts/cormorant-garamond` & `@expo-google-fonts/dm-sans`
- **Iconography**: [Lucide React Native](https://lucide.dev/) + `react-native-svg`
- **Device & Layout**: `react-native-safe-area-context` + `react-native-screens`

---

## Project Architecture

```
fashion-app/
├── app/                        # Expo Router file-based route hierarchy
│   ├── _layout.tsx             # Root layout: font loading, splash orchestrator & providers
│   ├── index.tsx               # Entry router checking persisted onboarding state
│   ├── onboarding.tsx          # Phase 02: 3 swipeable editorial slides with animated pagination
│   ├── welcome.tsx             # Phase 02: Welcome screen with Sign In & Create Account
│   ├── (auth)/                 # Authentication route group
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── sign-in.tsx         # Phase 02: Sign-in route stub
│   │   └── sign-up.tsx         # Phase 02: Sign-up route stub
│   └── (tabs)/                 # Main application tab group (Upcoming Phase)
│       ├── _layout.tsx
│       └── index.tsx
│
├── src/                        # Modular application source
│   ├── components/
│   │   ├── common/             # Reusable UI primitives
│   │   │   ├── PrimaryButton.tsx
│   │   │   ├── SecondaryButton.tsx
│   │   │   ├── ScreenContainer.tsx
│   │   │   ├── SectionHeader.tsx
│   │   │   └── CustomIconButton.tsx
│   │   ├── cards/              # Card variants
│   │   │   └── PremiumCard.tsx
│   │   └── navigation/         # Navigation components placeholder
│   │
│   ├── constants/              # Application and brand constants
│   │   ├── brand.ts
│   │   └── index.ts
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAppTheme.ts
│   │   └── index.ts
│   │
│   ├── services/               # API, storage & network services
│   │   ├── onboardingStorage.ts# AsyncStorage onboarding persistence
│   │   └── index.ts
│   │
│   ├── store/                  # Client state management
│   │   └── index.ts
│   │
│   ├── theme/                  # Global design tokens
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   ├── borderRadius.ts
│   │   ├── shadows.ts
│   │   ├── layout.ts
│   │   └── index.ts
│   │
│   ├── types/                  # Shared TypeScript declarations
│   │   ├── theme.ts
│   │   ├── navigation.ts
│   │   └── index.ts
│   │
│   ├── utils/                  # Cross-platform utility helpers
│   │   └── index.ts
│   │
│   └── assets/                 # App icons, splash screens, and images
│
├── assets/
│   └── images/
│       └── onboarding/         # Curated editorial fashion photography
│           ├── wardrobe-rack.jpg
│           ├── fashion-flatlay.jpg
│           ├── ai-stylist.jpg
│           ├── welcome-fashion.jpg
│           └── LICENSE.md      # Unsplash royalty-free licensing attribution
│
├── app.json                    # Expo configuration
├── babel.config.js             # Babel preset configuration
├── package.json                # Project dependencies and scripts
└── tsconfig.json               # TypeScript strict configuration
```

---

## Onboarding & Authentication Architecture (Phase 02)

1. **State Persistence**:
   - Implemented via `@react-native-async-storage/async-storage` in [src/services/onboardingStorage.ts](file:///c:/Users/CHITT/OneDrive/Desktop/fashion%20app/src/services/onboardingStorage.ts).
   - Key: `@rewear_ai_onboarding_completed_v1`.
   - First launch routes to `/onboarding`. Once completed or skipped, subsequent launches route directly to `/welcome`.
   - Dedicated "Replay Onboarding" dev control on Welcome screen allows instant resetting for testing.

2. **The 3 Swipeable Slides** ([app/onboarding.tsx](file:///c:/Users/CHITT/OneDrive/Desktop/fashion%20app/app/onboarding.tsx)):
   - **Slide 1**: *"Your wardrobe, reimagined."* — Digitize your closet and rediscover the clothes you already own. (Curated neutral clothing rack).
   - **Slide 2**: *"Endless ways to wear."* — Let AI create beautiful outfit combinations for every occasion. (High-end fashion flat lay).
   - **Slide 3**: *"Your personal AI stylist."* — Discover your signature style, thoughtfully curated just for you. (Editorial street-style fashion).
   - Smooth Reanimated pagination indicator with active expanding luxury pills (`28px` active vs `8px` inactive).
   - Sensible Android back navigation: pressing back on Slide 2/3 scrolls to the previous slide instead of closing the application.

3. **Welcome & Authentication Entry** ([app/welcome.tsx](file:///c:/Users/CHITT/OneDrive/Desktop/fashion%20app/app/welcome.tsx)):
   - High-fashion editorial visual presentation with dual gradient scrims ensuring high contrast.
   - Primary `"CREATE ACCOUNT"` and secondary `"SIGN IN"` actions.
   - Navigates to actual route stubs ([app/(auth)/sign-up.tsx](file:///c:/Users/CHITT/OneDrive/Desktop/fashion%20app/app/(auth)/sign-up.tsx) and [app/(auth)/sign-in.tsx](file:///c:/Users/CHITT/OneDrive/Desktop/fashion%20app/app/(auth)/sign-in.tsx)).

---

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Expo Go app on iOS/Android or an emulator/simulator

### Installation

```bash
# Clone the repository
git clone https://github.com/ChittHirpara/fashion-app.git
cd fashion-app

# Install dependencies
npm install
```

### Running the App

```bash
# Start Metro bundler with Expo interactive CLI
npm start

# Run directly on Android (connected device or Android Studio emulator)
npm run android

# Run on iOS simulator (macOS required)
npm run ios

# Run in Web browser
npm run web
```

### Verification & Type Checking

```bash
# Run TypeScript compilation check
npm run typecheck
```

---

## Phase Status

- [x] **Phase 01: Project Foundation & Global Design System**
  - [x] Expo + Expo Router + TypeScript initialization
  - [x] Cormorant Garamond & DM Sans Google Fonts integration
  - [x] Token architecture (Colors, Typography, Spacing, Border Radius, Shadows, Layout)
  - [x] Reusable component library (`PrimaryButton`, `SecondaryButton`, `ScreenContainer`, `SectionHeader`, `PremiumCard`, `CustomIconButton`)
  - [x] Editorial splash & interactive design system showcase screen
  - [x] Verified Android bundling & 0 TypeScript errors
- [x] **Phase 02: Premium Onboarding & Welcome Flow**
  - [x] 3 swipeable editorial slides with animated expanding pagination pills
  - [x] Curated royalty-free high-fashion photography with dual gradient scrims
  - [x] AsyncStorage onboarding completion persistence (`@rewear_ai_onboarding_completed_v1`)
  - [x] Luxury splash routing check (`app/index.tsx`)
  - [x] Welcome screen with `"CREATE ACCOUNT"` & `"SIGN IN"`
  - [x] Actual route stubs (`app/(auth)/sign-in.tsx` & `app/(auth)/sign-up.tsx`)
  - [x] Adaptive layouts for compact Android screens & sensible back button handling
- [ ] **Phase 03: Authentication Backend & Wardrobe Architecture** (Upcoming)
- [ ] **Phase 04: AI Styling Engine & Core Features** (Upcoming)
