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
- **Image Picker & Camera**: `expo-image-picker`
- **Secure Token Storage**: `expo-secure-store` (Hardware-backed encrypted storage for JWT)
- **State Persistence**: `@react-native-async-storage/async-storage`
- **HTTP Client**: `axios` with automatic Bearer token interceptor and multipart upload support
- **Animation**: [React Native Reanimated v4](https://docs.swmansion.com/react-native-reanimated/)
- **Gradients**: `expo-linear-gradient` (Editorial photography scrims)
- **Typography Packages**: `@expo-google-fonts/cormorant-garamond` & `@expo-google-fonts/dm-sans`
- **Iconography**: [Lucide React Native](https://lucide.dev/) + `react-native-svg`
- **Device & Layout**: `react-native-safe-area-context` + `react-native-screens`

### Backend API (`backend/`)
- **Runtime**: Node.js
- **Web Framework**: Express.js
- **Database**: MongoDB (Atlas or Local via Mongoose ODM)
- **Image Storage**: Cloudinary with seamless local filesystem fallback (`/uploads`)
- **AI Vision / Clothing Recognition**: Google Gen AI SDK (`@google/genai`, `gemini-2.5-flash`) with schema normalization & heuristic fallback
- **File Uploads**: `multer` memory storage (10MB limit with strict MIME validation)
- **Authentication**: JWT (`jsonwebtoken`) + `bcryptjs` password hashing
- **Security**: CORS, environment variables, centralized error handling

---

## Project Architecture

```
fashion-app/
├── app/                        # Expo Router file-based route hierarchy
│   ├── _layout.tsx             # Root layout: fonts, splash, AuthProvider, Stack routes
│   ├── index.tsx               # Entry router: intelligent session & onboarding routing
│   ├── onboarding.tsx          # 3 swipeable editorial slides with animated pagination
│   ├── welcome.tsx             # Welcome screen with Sign In & Create Account
│   ├── style-profile.tsx       # Phase 03: 4-step personalized fashion style setup
│   ├── add-clothing.tsx        # Phase 04: Camera/Gallery upload + Gemini AI recognition
│   ├── clothing/               # Phase 04: Clothing detail route group
│   │   └── [id].tsx            # Phase 04: Detail screen with wear counter, edit & delete
│   ├── (auth)/                 # Authentication route group
│   │   ├── _layout.tsx
│   │   ├── sign-in.tsx         # Phase 03: Login screen
│   │   ├── sign-up.tsx         # Phase 03: Signup screen
│   │   └── forgot-password.tsx # Phase 03: Password recovery screen
│   └── (tabs)/                 # Main application tab group
│       ├── _layout.tsx
│       └── index.tsx           # Phase 04: Digital Wardrobe dashboard (2-col grid, search, filter)
│
├── src/                        # Modular application source
│   ├── components/
│   │   ├── common/             # Reusable UI primitives
│   │   │   ├── PrimaryButton.tsx
│   │   │   ├── SecondaryButton.tsx
│   │   │   ├── ScreenContainer.tsx
│   │   │   ├── SectionHeader.tsx
│   │   │   ├── CustomIconButton.tsx
│   │   │   └── InputField.tsx  # Editorial input with password toggle & validation
│   │   ├── cards/              # Card variants
│   │   │   ├── PremiumCard.tsx
│   │   │   └── ClothingCard.tsx# Phase 04: Editorial clothing card with favorite toggle & wear badge
│   │   └── navigation/         # Navigation components
│   │
│   ├── constants/              # Application, brand, and API constants
│   │   ├── brand.ts
│   │   ├── api.ts              # Configurable API base URL & wardrobe endpoint paths
│   │   └── index.ts
│   │
│   ├── context/                # Application state contexts
│   │   └── AuthContext.tsx     # Session restoration, login, register, logout
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAppTheme.ts
│   │   └── index.ts
│   │
│   ├── services/               # API, storage & network services
│   │   ├── api.ts              # Axios instance with request/response interceptors
│   │   ├── authService.ts      # Authentication & user profile API calls
│   │   ├── wardrobeService.ts  # Phase 04: Digital wardrobe CRUD, AI analyze & wear tracking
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
│       ├── auth.ts             # User, Credentials, and Profile interfaces
│       ├── wardrobe.ts         # Phase 04: ClothingItem, Category, AnalyzeResponse
│       └── index.ts
│
├── backend/                    # Node.js Express & MongoDB API
│   ├── .env.example
│   ├── package.json
│   ├── server.js               # Entry point
│   ├── src/
│   │   ├── app.js              # Express app setup, CORS, static /uploads, and route mounting
│   │   ├── config/
│   │   │   ├── db.js           # Mongoose MongoDB connection
│   │   │   └── cloudinary.js   # Cloudinary storage config with local filesystem fallback
│   │   ├── controllers/
│   │   │   ├── authController.js     # register, login, forgotPassword, getMe
│   │   │   ├── userController.js     # getProfile, updateProfile
│   │   │   └── wardrobeController.js # Phase 04: analyze, create, list, get, update, delete, favorite, wear
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT Bearer token protection
│   │   │   ├── uploadMiddleware.js   # Multer multipart memory storage middleware
│   │   │   └── errorHandler.js       # Centralized error handler
│   │   ├── models/
│   │   │   ├── User.js         # Mongoose User model with style profile & bcrypt
│   │   │   └── ClothingItem.js # Phase 04: Mongoose ClothingItem model with wear & favorite fields
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   └── wardrobeRoutes.js # Phase 04: Wardrobe REST routes
│   │   └── services/
│   │       └── geminiService.js# Phase 04: Gemini 2.5 Flash clothing vision analysis
│   └── tests/
│       ├── authTest.js         # Automated auth integration test suite (9 test cases)
│       └── wardrobeTest.js     # Phase 04: Automated wardrobe integration test suite (12 test cases)
│
├── .env.example                # Mobile environment template
├── app.json                    # Expo configuration
├── package.json                # Project dependencies and scripts
└── tsconfig.json               # TypeScript strict configuration
```

---

## Backend API Specification

### Authentication & User Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create new account with full name, email & password |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token |
| `POST` | `/api/auth/forgot-password` | Public | Request password recovery instructions |
| `GET` | `/api/auth/me` | Protected | Fetch current authenticated user session |
| `PUT` | `/api/users/profile` | Protected | Update personalized fashion style profile |
| `GET` | `/api/users/profile` | Protected | Fetch personalized style profile |
| `GET` | `/api/health` | Public | API health check |

### Digital Wardrobe Endpoints (Phase 04)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/wardrobe/analyze` | Protected | Upload clothing image & analyze with Gemini AI |
| `POST` | `/api/wardrobe` | Protected | Add new clothing piece to digital wardrobe |
| `GET` | `/api/wardrobe` | Protected | List wardrobe pieces with search, category & favorite filters |
| `GET` | `/api/wardrobe/:id` | Protected | Get single clothing piece details |
| `PUT` | `/api/wardrobe/:id` | Protected | Update piece name, category, colors, occasions, style tags |
| `DELETE` | `/api/wardrobe/:id` | Protected | Remove piece from digital wardrobe & storage |
| `PATCH` | `/api/wardrobe/:id/favorite` | Protected | Toggle favorite status |
| `PATCH` | `/api/wardrobe/:id/wear` | Protected | Record wear event (+1 count & lastWornAt timestamp) |

### Running the Backend

```bash
cd backend
npm install

# Run all backend integration tests (21 test cases: 9 Auth + 12 Wardrobe)
npm test

# Run wardrobe tests only
npm run test:wardrobe

# Start the server (runs on port 5000 by default)
npm start
```

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/rewear_ai
JWT_SECRET=your_jwt_secret_key_minimum_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=*

# Cloudinary Configuration (Optional - falls back to local /uploads if omitted)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Google Gemini AI Vision (Optional - falls back to intelligent heuristics if omitted)
GEMINI_API_KEY=your_gemini_api_key
```

### Mobile App (`.env`)

```env
# Point to backend: use 10.0.2.2 for Android Emulator, localhost for iOS simulator, or your LAN IP for physical device
EXPO_PUBLIC_API_URL=http://localhost:5000/api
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

# Export Android bundle
npx expo export --platform android --no-bytecode

# Export Web bundle
npx expo export --platform web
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
- [x] **Phase 04: Digital Wardrobe & AI Clothing Recognition**
  - [x] Digital Wardrobe Dashboard (`app/(tabs)/index.tsx`) with search, category filtering & favorite toggle
  - [x] Responsive 2-column virtualized list with luxury `ClothingCard` component
  - [x] Add Clothing flow (`app/add-clothing.tsx`) with camera capture & gallery picking (`expo-image-picker`)
  - [x] Google Gemini 2.5 Flash image understanding (`POST /api/wardrobe/analyze`) with structured JSON schema
  - [x] Cloudinary backend image upload flow with automatic local `/uploads` static file fallback
  - [x] `ClothingItem` Mongoose model with ownership scoping, indexes, wear counts & timestamps
  - [x] Full REST wardrobe API (`POST`, `GET`, `GET :id`, `PUT :id`, `DELETE :id`, `PATCH :id/favorite`, `PATCH :id/wear`)
  - [x] Clothing Detail screen (`app/clothing/[id].tsx`) with hero image, wear rotation metrics, color swatches, edit modal, and delete confirmation
  - [x] 21/21 backend integration tests passing (9 Auth + 12 Wardrobe)
  - [x] Zero TypeScript errors and successful Android & Web bundle export
- [ ] **Phase 05: AI Outfit Generation & Capsule Recommendations** (Upcoming)
