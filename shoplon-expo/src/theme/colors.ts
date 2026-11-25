// Shoplon Design System - Colors (Preserved from Flutter constants.dart)

export const RAW_COLORS = {
  // Brand Primary & Swatches
  primary: '#7B61FF',
  primaryMaterial: '#9581FF',
  primarySwatch: {
    50: '#EFECFF',
    100: '#D7D0FF',
    200: '#BDB0FF',
    300: '#A390FF',
    400: '#8F79FF',
    500: '#7B61FF',
    600: '#7359FF',
    700: '#684FFF',
    800: '#5E45FF',
    900: '#6C56DD',
  },

  // Black Ramp (Neutral Dark)
  black: '#16161E',
  black80: '#45454B',
  black60: '#737378',
  black40: '#A2A2A5',
  black20: '#D0D0D2',
  black10: '#E8E8E9',
  black5: '#F3F3F4',

  // White Ramp (Neutral Light)
  white: '#FFFFFF',
  white80: '#CCCCCC',
  white60: '#999999',
  white40: '#666666',
  white20: '#333333',
  white10: '#191919',
  white5: '#0D0D0D',

  // Greys
  grey: '#B8B5C3',
  lightGrey: '#F8F8F9',
  darkGrey: '#1C1C25',

  // Semantic & Feedback
  success: '#2ED573', // Mint Green
  warning: '#FFBE21', // Amber
  error: '#EA5B5B',   // Coral Red

  // Product Discount Price (from Flutter product_card.dart)
  priceCyan: '#31B0D8',

  // Zara / Atelier Editorial Luxury Accents
  champagne: '#C5A880',
  champagneDark: '#9E8158',
  obsidian: '#111116',
  alabaster: '#F8F7F4',
  crimsonSale: '#D9434E',
} as const;

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  background: string;
  card: string;
  surface: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderLight: string;
  inputBackground: string;
  inputPlaceholder: string;
  icon: string;
  success: string;
  warning: string;
  error: string;
  priceDiscount: string;
  priceRegular: string;
}

export const lightColors: ThemeColors = {
  primary: RAW_COLORS.primary,
  primaryLight: RAW_COLORS.primarySwatch[50],
  background: RAW_COLORS.white,
  card: RAW_COLORS.white,
  surface: RAW_COLORS.lightGrey,
  text: RAW_COLORS.black,
  textSecondary: RAW_COLORS.black60,
  textMuted: RAW_COLORS.black40,
  border: RAW_COLORS.black10,
  borderLight: RAW_COLORS.black5,
  inputBackground: RAW_COLORS.lightGrey,
  inputPlaceholder: RAW_COLORS.grey,
  icon: RAW_COLORS.black,
  success: RAW_COLORS.success,
  warning: RAW_COLORS.warning,
  error: RAW_COLORS.error,
  priceDiscount: RAW_COLORS.priceCyan,
  priceRegular: RAW_COLORS.black40,
};

export const darkColors: ThemeColors = {
  primary: RAW_COLORS.primary,
  primaryLight: RAW_COLORS.primarySwatch[800],
  background: RAW_COLORS.black,
  card: RAW_COLORS.darkGrey,
  surface: RAW_COLORS.darkGrey,
  text: RAW_COLORS.white,
  textSecondary: RAW_COLORS.white80,
  textMuted: RAW_COLORS.white40,
  border: RAW_COLORS.white10,
  borderLight: RAW_COLORS.white5,
  inputBackground: RAW_COLORS.darkGrey,
  inputPlaceholder: RAW_COLORS.white40,
  icon: RAW_COLORS.white,
  success: RAW_COLORS.success,
  warning: RAW_COLORS.warning,
  error: RAW_COLORS.error,
  priceDiscount: RAW_COLORS.priceCyan,
  priceRegular: RAW_COLORS.white40,
};
