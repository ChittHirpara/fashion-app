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
- **Routing**: [Expo Router v58](https://docs.expo.dev/router/introduction/) (File-based tabs and stacks)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict mode)
- **Image Picker & Camera**: `expo-image-picker`
- **Secure Token Storage**: `expo-secure-store` (Hardware-backed encrypted storage for JWT)
- **State Persistence**: `@react-native-async-storage/async-storage`
- **HTTP Client**: `axios` with automatic Bearer token interceptor and multipart upload support
- **Animation**: [React Native Reanimated v4](https://docs.swmansion.com/react-native-reanimated/)
- **Notifications**: `expo-notifications` (Local scheduling & reminders without remote push server dependency)
- **Geolocation**: `expo-location` (GPS coordinate detection with manual city search fallback)
- **Gradients**: `expo-linear-gradient` (Editorial photography scrims)
- **Typography Packages**: `@expo-google-fonts/cormorant-garamond` & `@expo-google-fonts/dm-sans`
- **Iconography**: [Lucide React Native](https://lucide.dev/) + `react-native-svg`
- **Device & Layout**: `react-native-safe-area-context` + `react-native-screens`

### Backend API (`backend/`)
- **Runtime**: Node.js
- **Web Framework**: Express.js
- **Database**: MongoDB (Atlas or Local via Mongoose ODM)
- **Image Storage**: Cloudinary with seamless local filesystem fallback (`/uploads`)
- **AI Vision / Clothing Recognition**: Google Gen AI SDK (`@google/genai`, `gemini-2.5-flash`)
- **AI Outfit Styling Engine**: Gemini 2.5 Flash + Resilient Algorithmic Capsule Harmonizer
- **AI Personal Stylist Chat Engine**: Context-aware Gemini 2.5 Flash + Rule-based Conversational Fallback
- **Live Weather & Geocoding Service**: Open-Meteo Forecast & Geocoding Live APIs with 15-minute in-memory caching
- **Weather Styling Rules Engine**: Temperature tiering, rain risk mitigation, and wind resilience algorithms
- **File Uploads**: `multer` memory storage (10MB limit with strict MIME validation)
- **Authentication**: JWT (`jsonwebtoken`) + `bcryptjs` password hashing
- **Security**: CORS, cross-user garment ID verification, user-isolated chat sessions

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
│   ├── outfit/                 # Phase 05: Outfit detail route group
│   │   └── [id].tsx            # Phase 05: Detailed look view with wear logging & constituent pieces
│   ├── weather-style.tsx       # Phase 08: Live meteorological styling dashboard & 7-day outlook
│   ├── insights.tsx            # Phase 09: Wardrobe Insights & Capsule Analytics dashboard
│   ├── profile.tsx             # Phase 09: Personal profile & fashion style preference manager
│   ├── settings.tsx            # Phase 09: Account actions, password change, legal & preferences
│   ├── (auth)/                 # Authentication route group
│   │   ├── _layout.tsx
│   │   ├── sign-in.tsx         # Login screen
│   │   ├── sign-up.tsx         # Signup screen
│   │   └── forgot-password.tsx # Password recovery screen
│   └── (tabs)/                 # Main application tab group
│       ├── _layout.tsx         # Luxury bottom navigation tabs (Wardrobe, Curate, Planner, Stylist, Saved)
│       ├── index.tsx           # Digital Wardrobe dashboard (2-col grid, search, filter)
│       ├── outfits.tsx         # Phase 05: AI Outfit Generator & recommendations
│       ├── planner.tsx         # Phase 07: Smart Outfit Calendar, Weekly Agenda & Wear Diary
│       ├── chat.tsx            # Phase 06: AI Personal Stylist Chat interface
│       └── saved-outfits.tsx   # Phase 05: Saved Looks collection with wear & favorite actions
│
├── src/                        # Modular application source
│   ├── components/
│   │   ├── common/             # Reusable UI primitives (Buttons, Containers, Inputs)
│   │   ├── cards/              # ClothingCard, PremiumCard, SmartOutfitChatCard
│   │   └── navigation/         # Navigation components
│   │
│   ├── constants/              # Application, brand, and API constants
│   │   ├── brand.ts
│   │   ├── api.ts              # Configurable API base URL & endpoint paths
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
│   │   ├── wardrobeService.ts  # Wardrobe CRUD, AI analyze & wear tracking
│   │   ├── outfitService.ts    # Outfit generation, save, favorite, wear logging
│   │   ├── stylistService.ts   # Phase 06: Stylist chat, history & conversation management
│   │   ├── tokenStorage.ts     # Expo SecureStore encrypted JWT storage
│   │   ├── onboardingStorage.ts# AsyncStorage onboarding persistence
│   │   └── index.ts
│   │
│   ├── theme/                  # Global design tokens (colors, typography, spacing, shadows)
│   └── types/                  # Shared TypeScript declarations
│       ├── theme.ts
│       ├── navigation.ts
│       ├── auth.ts
│       ├── wardrobe.ts
│       ├── outfit.ts
│       ├── stylist.ts          # Phase 06: StylistMessage, StylistConversation, StylistOutfit
│       └── index.ts
│
├── backend/                    # Node.js Express & MongoDB API
│   ├── .env.example
│   ├── package.json
│   ├── server.js               # Entry point
│   ├── src/
│   │   ├── app.js              # Express app setup, CORS, static /uploads, route mounting
│   │   ├── config/
│   │   │   ├── db.js           # Mongoose MongoDB connection
│   │   │   └── cloudinary.js   # Cloudinary storage config with local filesystem fallback
│   │   ├── controllers/
│   │   │   ├── authController.js     # register, login, forgotPassword, getMe
│   │   │   ├── userController.js     # getProfile, updateProfile
│   │   │   ├── wardrobeController.js # analyze, create, list, get, update, delete, favorite, wear
│   │   │   ├── outfitController.js   # generate, save, list, get, favorite, delete, wear
│   │   │   └── stylistController.js  # Phase 06: chat, list conversations, get conversation, delete
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT Bearer token protection
│   │   │   ├── uploadMiddleware.js   # Multer multipart memory storage middleware
│   │   │   └── errorHandler.js       # Centralized error handler
│   │   ├── models/
│   │   │   ├── User.js                 # Mongoose User model with style profile & bcrypt
│   │   │   ├── ClothingItem.js         # Mongoose ClothingItem model
│   │   │   ├── Outfit.js               # Mongoose Outfit model
│   │   │   └── StylistConversation.js  # Phase 06: Mongoose StylistConversation model
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   ├── wardrobeRoutes.js
│   │   │   ├── outfitRoutes.js
│   │   │   └── stylistRoutes.js        # Phase 06: Stylist Chat REST routes
│   │   └── services/
│   │       ├── geminiService.js        # Gemini 2.5 Flash vision, outfit curation, and chat
│   │       ├── outfitEngine.js         # Wardrobe sufficiency, AI validation, styling engine
│   │       └── stylistEngine.js        # Phase 06: Context-aware wardrobe stylist engine
│   └── tests/
│       ├── authTest.js         # Automated auth integration test suite (9 test cases)
│       ├── wardrobeTest.js     # Automated wardrobe integration test suite (12 test cases)
│       ├── outfitTest.js       # Automated outfit integration test suite (10 test cases)
│       └── stylistTest.js      # Phase 06: Automated stylist chat integration test suite (10 test cases)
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

### Digital Wardrobe Endpoints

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

### Outfit Generation & Saved Looks Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/outfits/generate` | Protected | Curate 3 outfit combinations using authentic wardrobe items via Gemini AI |
| `POST` | `/api/outfits` | Protected | Save an outfit recommendation to MongoDB (with cross-user ID protection) |
| `GET` | `/api/outfits` | Protected | List saved outfits for authenticated user (supports `?favorite=true`, `?occasion=...`) |
| `GET` | `/api/outfits/:id` | Protected | Get single saved outfit with populated clothing details |
| `POST` | `/api/outfits/:id/favorite` | Protected | Toggle favorite status of saved outfit (also accepts `PATCH`) |
| `DELETE` | `/api/outfits/:id` | Protected | Remove saved outfit from curated looks |
| `POST` | `/api/outfits/:id/wear` | Protected | Confirm look was worn today (+1 wearCount & lastWornAt on all constituent garments) |

### AI Personal Stylist Chat Endpoints (Phase 06)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/stylist/chat` | Protected | Send message to AI Stylist; returns conversational reply and optional structured outfit card |
| `GET` | `/api/stylist/conversations` | Protected | List all conversation sessions for the authenticated user |
| `GET` | `/api/stylist/conversations/:id` | Protected | Retrieve full conversation with populated garment photographs and outfit metadata |
| `DELETE` | `/api/stylist/conversations/:id` | Protected | Delete conversation session from MongoDB |

### Smart Outfit Planner & Wear Diary Endpoints (Phase 07)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/planner` | Protected | Schedule an outfit to the calendar (with duplicate scheduling check) |
| `GET` | `/api/planner` | Protected | Retrieve scheduled outfits (filters: `startDate`, `endDate`, `month`, `year`, `status`) |
| `GET` | `/api/planner/:id` | Protected | Get single scheduled outfit with populated outfit & garment details |
| `PUT` | `/api/planner/:id` | Protected | Update scheduled date, occasion, event name, notes, or reminder settings |
| `DELETE` | `/api/planner/:id` | Protected | Remove scheduled outfit from calendar |
| `PATCH` | `/api/planner/:id/status` | Protected | Update status (`planned`, `worn`, `skipped`); confirms wear & increments garment wearCount |
| `GET` | `/api/planner/history` | Protected | Get wear chronology & frequently worn outfit rankings (supports `?occasion=...`) |

### Weather & Meteorological Styling Endpoints (Phase 08)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/weather/current` | Public | Live current weather & normalized metrics from Open-Meteo with caching |
| `GET` | `/api/weather/forecast` | Public | 7-day weather forecast (highs, lows, rain probability, WMO condition) |
| `GET` | `/api/weather/search` | Public | Global city geocoding search for manual location selection (`?q=...`) |
| `POST` | `/api/outfits/weather-recommendations` | Protected | Curate weather-calibrated looks from authentic wardrobe pieces |
| `POST` | `/api/weather/suitability-check` | Protected | Evaluate meteorological suitability of a scheduled outfit against a forecast date |

---

## Running the Backend & Tests

```bash
cd backend
npm install

# Run all 64 backend integration tests (9 Auth + 12 Wardrobe + 10 Outfit + 10 Stylist + 11 Planner + 12 Weather)
npm test

# Run individual test suites
npm run test:auth
npm run test:wardrobe
npm run test:outfit
npm run test:stylist
npm run test:planner
npm run test:weather

# Start backend server (port 5000)
npm start
```

---

## Getting Started (Mobile App)

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Expo Go app on iOS/Android or an emulator/simulator

### Installation & Execution

```bash
# Clone the repository
git clone https://github.com/ChittHirpara/fashion-app.git
cd fashion-app

# Install dependencies
npm install

# Start Metro bundler with Expo interactive CLI
npm start

# Run directly on Android
npm run android

# Run on Web
npm run web

# TypeScript typecheck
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
  - [x] 21/21 backend integration tests passing
- [x] **Phase 05: AI Outfit Generation Engine & Saved Looks**
  - [x] AI Outfit Generator UI (`app/(tabs)/outfits.tsx`) with occasion, style, mood, weather, color, and accessory preference controls
  - [x] Mongoose `Outfit` model with constituent garment references, styling tips, color harmony, and match score
  - [x] Gemini 2.5 Flash outfit generation prompting with strict candidate ID validation and category compatibility rules
  - [x] Resilient Algorithmic Capsule Styling fallback when AI is unavailable or produces malformed combinations
  - [x] Strict cross-user garment ID protection (403 Forbidden on hijacked items)
  - [x] Saved Looks screen (`app/(tabs)/saved-outfits.tsx`) with filtering, favorite toggling, and wear action
  - [x] Detailed Outfit screen (`app/outfit/[id].tsx`) showcasing actual clothing photos, role overlays, and link to garment details
  - [x] Garment wear rotation logging (`POST /api/outfits/:id/wear`) that increments wearCount only upon confirmed wear
  - [x] 31/31 automated backend integration tests passed
- [x] **Phase 06: AI Personal Stylist Chat**
  - [x] Premium AI Stylist Chat UI (`app/(tabs)/chat.tsx`) with auto-scrolling message stream, suggested prompts, and keyboard-aware layout
  - [x] Mongoose `StylistConversation` model storing multi-turn messages, referenced outfits, and populated garment IDs
  - [x] Gemini 2.5 Flash context-aware stylist engine with user wardrobe grounding, style profile guidance, and structured output
  - [x] Inline `SmartOutfitChatCard` component rendering authentic wardrobe pieces with Cloudinary photos, names, roles, and save action
  - [x] Conversation management: create new consultation, restore past conversations, view message counts, and delete sessions
  - [x] 41/41 automated backend integration tests passed (9 Auth + 12 Wardrobe + 10 Outfit + 10 Stylist)
  - [x] Zero TypeScript errors and successful Android & Web bundle export
- [x] **Phase 07: Smart Outfit Planner & Wear History**
  - [x] Editorial Outfit Planner UI (`app/(tabs)/planner.tsx`) with Monthly grid, Weekly view, and Wear Diary
  - [x] Seven-day week layout, monthly date grid, today and selected date highlights, and status indicator dots
  - [x] Weekly outfit planning view with 7-day cards, occasion labels, garment thumbnails, and empty-day quick plan action
  - [x] Add Outfit to Calendar flow with saved look picker, occasion selection, event name, notes, and morning reminder options
  - [x] Backend Mongoose `OutfitSchedule` model with user scoping, compound index, and duplicate scheduling protection
  - [x] Complete REST Planner API (`POST`, `GET`, `GET :id`, `PUT :id`, `DELETE :id`, `PATCH :id/status`, `GET /history`)
  - [x] Atomic wear history integration: status `worn` increments `wearCount` and updates `lastWornAt` on all constituent pieces with duplicate wear protection
  - [x] Frequently worn outfits ranking and chronological wear timeline with occasion filtering
  - [x] Local notification reminders via `expo-notifications` with graceful permissions handling
  - [x] 52/52 automated backend integration tests passed (9 Auth + 12 Wardrobe + 10 Outfit + 10 Stylist + 11 Planner)
  - [x] Zero TypeScript errors and verified Android and Web production exports
- [x] **Phase 08: Weather-Based Smart Styling & Meteorological Dashboard**
  - [x] Premium Weather & Style Screen (`app/weather-style.tsx`) with real-time temperature, condition badge, feels-like, highs/lows, rain risk, wind, humidity, sunrise/sunset
  - [x] Live Open-Meteo API integration (Forecast & Geocoding) with 15-minute in-memory caching and input coordinate validation
  - [x] Current location detection via `expo-location` with graceful permission denial fallback to global fashion capitals
  - [x] Interactive global city search modal with geocoding autocomplete
  - [x] Modular backend weather service (`GET /api/weather/current`, `GET /api/weather/forecast`, `GET /api/weather/search`)
  - [x] Intelligent weather-fashion rules engine (Hot, Warm, Cool, Cold tiers, rain mitigation, wind anchoring)
  - [x] Weather-based outfit curation (`POST /api/outfits/weather-recommendations`) using authentic user-owned wardrobe pieces only (zero hallucinated items)
  - [x] Weather-aware outfit planner integration with live forecast badges on calendar dates, rain/cold weather warnings, and direct links
  - [x] 64/64 automated backend integration tests passed (9 Auth + 12 Wardrobe + 10 Outfit + 10 Stylist + 11 Planner + 12 Weather)
  - [x] Zero TypeScript errors and verified Android and Web production exports
- [x] **Phase 09: Wardrobe Analytics, Personal Profile & Account Settings**
  - [x] Premium Wardrobe Insights Screen (`app/insights.tsx`) with utilization progress ring, rotation tiers, category distribution bars, and 6-month wear histogram
  - [x] Most Worn & Least Worn Piece Rankings: capsule hero pieces and least-worn items for intelligent rediscovery with direct styling shortcuts
  - [x] Factual Editorial Insights: Signature color discovery, category rotation leaders, and factual advice generated directly from MongoDB records
  - [x] Personal Profile Screen (`app/profile.tsx`): Avatar management with `expo-image-picker`, full name editing, member since date, and interactive chip selectors for aesthetic styles, signature colors, occasions, and fashion departments
  - [x] Settings Screen (`app/settings.tsx`): Account management, Change Password modal with current password verification, Delete Account modal with cascade cleanup, styling notification toggles, About ReWear AI, Privacy Policy, Terms of Service, and Version badge (1.0.0)
  - [x] Backend Analytics Endpoints (`/api/analytics`):
    - `GET /api/analytics/overview` (Total items, saved looks, confirmed wears, utilization %, unworn items, factual editorial narrative insights)
    - `GET /api/analytics/categories` (Category distribution counts, percentages, and confirmed wears)
    - `GET /api/analytics/most-worn` (Garments ranked by confirmed wear counts)
    - `GET /api/analytics/least-worn` (Unworn or least-worn pieces for capsule rediscovery)
    - `GET /api/analytics/monthly-activity` (6-month confirmed wear timeline histogram)
  - [x] Account Security & Cascade Cleanup Endpoints (`/api/auth`):
    - `PUT /api/auth/profile` (Update name and profile avatar)
    - `PUT /api/auth/change-password` (Verify current password and hash update new password)
    - `DELETE /api/auth/account` (Permanently purges `ClothingItem`, `Outfit`, `OutfitSchedule`, and `StylistConversation` documents before deleting `User`)
  - [x] Seamless Navigation Integration: Wardrobe top member bar with profile avatar clickability, header action icons for Wardrobe Insights and Settings, and cross-screen routing
  - [x] 76/76 automated backend integration tests passed (9 Auth + 12 Wardrobe + 10 Outfit + 10 Stylist + 11 Planner + 12 Weather + 12 Analytics)
  - [x] Zero TypeScript errors and verified Android and Web production exports
- [x] **Phase 10: Final Production Release & Android APK Preparation**
  - [x] Complete codebase & security audit: Zero TypeScript errors, zero dead code paths
  - [x] Backend Production Hardening:
    - [x] `helmet` secure HTTP headers (Cross-Origin Resource Policy configured for image assets)
    - [x] `express-rate-limit` (60 attempts / 15m on `/api/auth`, 600 requests / 15m across `/api/`)
    - [x] Request payload size limits (10MB body & urlencoded)
    - [x] Multer upload size limits and MIME filtering (10MB, JPEG/PNG/WEBP/HEIC)
    - [x] Graceful shutdown handling (`SIGTERM`, `SIGINT`) closing HTTP server and MongoDB connections cleanly
    - [x] Token payload isolation (`select('-passwordHash')` on authenticated sessions)
  - [x] Render Deployment Automation (`render.yaml` blueprint with health check `GET /api/health`)
  - [x] Android Production Configuration (`app.json`):
    - [x] App Name: `ReWear AI`
    - [x] Package ID: `ai.rewear.app`
    - [x] Version: `1.0.0` (Version code: `1`)
    - [x] Adaptive icon & Splash screens with `#F7F4EE` warm ivory background
    - [x] Scoped Android permissions (`CAMERA`, `READ_EXTERNAL_STORAGE`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`)
  - [x] Standalone APK Build Configuration (`eas.json` with `preview` APK profile)
  - [x] 76/76 integration tests verified passing under hardened production configuration
  - [x] Successful Android and Web Metro production exports
