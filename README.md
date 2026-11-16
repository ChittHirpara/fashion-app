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
  - `Surface White`: `#FFFFFF` (Crisp Accent Surface)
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
- **Animation**: [React Native Reanimated v4](https://docs.swmansion.com/react-native-reanimated/)
- **Typography Packages**: `@expo-google-fonts/cormorant-garamond` & `@expo-google-fonts/dm-sans`
- **Iconography**: [Lucide React Native](https://lucide.dev/) + `react-native-svg`
- **Device & Layout**: `react-native-safe-area-context` + `react-native-screens`

---

## Project Architecture

```
fashion-app/
├── app/                        # Expo Router file-based route hierarchy
│   ├── _layout.tsx             # Root layout: font loading, splash orchestrator & providers
│   ├── index.tsx               # Editorial splash screen & foundation showcase
│   ├── (auth)/                 # Authentication route group (Phase 02)
│   │   ├── _layout.tsx
│   │   └── index.tsx
│   └── (tabs)/                 # Main application tab group (Phase 02)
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
│   ├── services/               # API, AI, and network services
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
├── app.json                    # Expo configuration
├── babel.config.js             # Babel preset configuration
├── package.json                # Project dependencies and scripts
└── tsconfig.json               # TypeScript strict configuration
```

---

## Global Design System Foundation

The design system is exposed through modular, strongly typed design tokens and reusable components:

### Reusable Components

| Component | Description | Key Props |
| :--- | :--- | :--- |
| **`PrimaryButton`** | High-tactile editorial CTA | `variant` (`primary`, `accent`, `dark`), `size`, `loading`, `icon`, `fullWidth` |
| **`SecondaryButton`** | Elegant outlined/ghost button | `variant` (`outline`, `ghost`, `soft`), `size`, `loading`, `icon` |
| **`ScreenContainer`** | Safe-area aware screen wrapper | `scrollable`, `padded`, `statusBarStyle`, `keyboardAvoiding` |
| **`SectionHeader`** | Serif heading with overline | `title`, `overline`, `subtitle`, `actionText`, `align` |
| **`PremiumCard`** | Luxury elevated/tinted surface | `variant` (`elevated`, `outlined`, `tinted`, `flat`), `padding`, `onPress` |
| **`CustomIconButton`** | Tactile circular/rounded icon button | `icon`, `variant`, `size`, `shape`, `badge` |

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
- [ ] **Phase 02: Authentication & Wardrobe Architecture** (Upcoming)
- [ ] **Phase 03: AI Styling Engine & Core Features** (Upcoming)
