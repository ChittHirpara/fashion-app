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

### Mobile Frontend
- **Framework**: [React Native](https://reactnative.dev/) with [Expo SDK 58](https://expo.dev/)
- **Routing**: [Expo Router v58](https://docs.expo.dev/router/introduction/) (File-based navigation)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict mode)
- **Secure Token Storage**: `expo-secure-store` (Hardware-backed encrypted storage for JWT)
- **State Persistence**: `@react-native-async-storage/async-storage`
- **HTTP Client**: `axios` with automatic Bearer token interceptor
- **Animation**: [React Native Reanimated v4](https://docs.swmansion.com/react-native-reanimated/)
- **Gradients**: `expo-linear-gradient` (Editorial photography scrims)
- **Typography Packages**: `@expo-google-fonts/cormorant-garamond` & `@expo-google-fonts/dm-sans`
- **Iconography**: [Lucide React Native](https://lucide.dev/) + `react-native-svg`
- **Device & Layout**: `react-native-safe-area-context` + `react-native-screens`

### Backend API (`backend/`)
- **Runtime**: Node.js
- **Web Framework**: Express.js
- **Database**: MongoDB (Atlas or Local via Mongoose ODM)
- **Authentication**: JWT (`jsonwebtoken`) + `bcryptjs` password hashing
- **Security**: CORS, environment variables, centralized error handling

---

## Project Architecture

```
fashion-app/
├── app/                        # Expo Router file-based route hierarchy
│   ├── _layout.tsx             # Root layout: fonts, splash, AuthProvider & stack
│   ├── index.tsx               # Entry router: intelligent session & onboarding routing
│   ├── onboarding.tsx          # 3 swipeable editorial slides with animated pagination
│   ├── welcome.tsx             # Welcome screen with Sign In & Create Account
│   ├── style-profile.tsx       # Phase 03: 4-step personalized fashion style setup
│   ├── (auth)/                 # Authentication route group
│   │   ├── _layout.tsx
│   │   ├── sign-in.tsx         # Phase 03: Login screen
│   │   ├── sign-up.tsx         # Phase 03: Signup screen
│   │   └── forgot-password.tsx # Phase 03: Password recovery screen
│   └── (tabs)/                 # Main application tab group
│       ├── _layout.tsx
│       └── index.tsx           # Home dashboard with member greeting & style summary
│
├── src/                        # Modular application source
│   ├── components/
│   │   ├── common/             # Reusable UI primitives
│   │   │   ├── PrimaryButton.tsx
│   │   │   ├── SecondaryButton.tsx
│   │   │   ├── ScreenContainer.tsx
│   │   │   ├── SectionHeader.tsx
│   │   │   ├── CustomIconButton.tsx
│   │   │   └── InputField.tsx  # Phase 03: Editorial input with password toggle & validation
│   │   ├── cards/              # Card variants
│   │   │   └── PremiumCard.tsx
│   │   └── navigation/         # Navigation components placeholder
│   │
│   ├── constants/              # Application, brand, and API constants
│   │   ├── brand.ts
│   │   ├── api.ts              # Configurable API base URL (Android emulator/LAN/prod)
│   │   └── index.ts
│   │
│   ├── context/                # Application state contexts
│   │   └── AuthContext.tsx     # Phase 03: Session restoration, login, register, logout
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAppTheme.ts
│   │   └── index.ts
│   │
│   ├── services/               # API, storage & network services
│   │   ├── api.ts              # Axios instance with request/response interceptors
│   │   ├── authService.ts      # Authentication & user profile API calls
│   │   ├── tokenStorage.ts     # Expo SecureStore encrypted JWT storage
│   │   ├── onboardingStorage.ts# AsyncStorage onboarding persistence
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
│   └── types/                  # Shared TypeScript declarations
│       ├── theme.ts
│       ├── navigation.ts
│       ├── auth.ts             # Phase 03: User, Credentials, and Profile interfaces
│       └── index.ts
│
├── backend/                    # Phase 03: Node.js Express & MongoDB API
│   ├── .env.example
│   ├── package.json
│   ├── server.js               # Entry point
│   ├── src/
│   │   ├── app.js              # Express app setup, CORS, and route mounting
│   │   ├── config/
│   │   │   └── db.js           # Mongoose MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js # register, login, forgotPassword, getMe
│   │   │   └── userController.js # getProfile, updateProfile
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js # JWT Bearer token protection
│   │   │   └── errorHandler.js   # Centralized error handler
│   │   ├── models/
│   │   │   └── User.js         # Mongoose User model with style profile & bcrypt
│   │   └── routes/
│   │       ├── authRoutes.js
│   │       └── userRoutes.js
│   └── tests/
│       └── authTest.js         # Automated integration test suite (9 test cases)
│
├── .env.example                # Mobile environment template
├── app.json                    # Expo configuration
├── package.json                # Project dependencies and scripts
└── tsconfig.json               # TypeScript strict configuration
```

---

## Backend API Specification (Phase 03)

### Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create new account with full name, email & password |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token |
| `POST` | `/api/auth/forgot-password` | Public | Request password recovery instructions |
| `GET` | `/api/auth/me` | Protected | Fetch current authenticated user session |
| `PUT` | `/api/users/profile` | Protected | Update personalized fashion style profile |
| `GET` | `/api/users/profile` | Protected | Fetch personalized style profile |
| `GET` | `/api/health` | Public | API health check |

### Running the Backend

```bash
cd backend
npm install

# Run backend integration tests (connects to MongoDB and tests all 9 endpoints)
npm test

# Start the server (runs on port 5000 by default)
npm start
```

---

## Getting Started (Mobile App)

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

### Running the Mobile App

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
  - [x] Welcome screen with `"CREATE ACCOUNT"` & `"SIGN IN"`
- [x] **Phase 03: Authentication Backend & Personal Style Profile**
  - [x] Express.js & MongoDB backend with Mongoose User model & bcrypt hashing
  - [x] JWT authentication (`POST /register`, `POST /login`, `POST /forgot-password`, `GET /me`)
  - [x] Protected style profile endpoints (`PUT /profile`, `GET /profile`)
  - [x] Mobile Axios client with auto-attaching Bearer token interceptor
  - [x] Hardware-backed `expo-secure-store` JWT token storage
  - [x] `AuthContext` with session restoration on application launch
  - [x] Luxury Login, Signup, and Forgot Password screens with validation & password toggle
  - [x] Multi-step Personal Style Profile setup (Styles, Colors, Occasions, Department)
  - [x] Home Dashboard screen with user greeting, style summary, and sign out
  - [x] 9/9 automated backend tests passed
- [ ] **Phase 04: Digital Wardrobe & AI Styling Engine** (Upcoming)
