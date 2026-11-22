// Shoplon Design System - Typography

import { TextStyle } from 'react-native';

export const FONTS = {
  // Primary Font: Plus Jakarta Display (Open Font License)
  primary: {
    regular: 'PlusJakartaDisplay-Regular',
    medium: 'PlusJakartaDisplay-Medium',
    bold: 'PlusJakartaDisplay-Bold',
  },
  // Accent Font: Grandis Extended (Geometric Wide Display)
  display: {
    thin: 'GrandisExtended-Thin',
    regular: 'GrandisExtended-Regular',
    medium: 'GrandisExtended-Medium',
    bold: 'GrandisExtended-Bold',
    black: 'GrandisExtended-Black',
  },
} as const;

export const TYPOGRAPHY: Record<string, TextStyle> = {
  // Display Headings (Hero promos, large discounts)
  displayLarge: {
    fontFamily: FONTS.display.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  displayMedium: {
    fontFamily: FONTS.display.bold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
  },

  // Page Headings (AppBar titles, screen headers)
  pageTitle: {
    fontFamily: FONTS.primary.bold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  pageSubtitle: {
    fontFamily: FONTS.primary.regular,
    fontSize: 14,
    lineHeight: 20,
  },

  // Section Headings (Category rows, 'Popular Products' title)
  sectionHeading: {
    fontFamily: FONTS.primary.bold,
    fontSize: 18,
    lineHeight: 24,
  },

  // Body Text
  bodyLarge: {
    fontFamily: FONTS.primary.regular,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMedium: {
    fontFamily: FONTS.primary.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  bodySmall: {
    fontFamily: FONTS.primary.regular,
    fontSize: 12,
    lineHeight: 16,
  },

  // Captions & Metadata (Product brand names in uppercase)
  caption: {
    fontFamily: FONTS.primary.medium,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  // Buttons
  button: {
    fontFamily: FONTS.primary.bold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  buttonSmall: {
    fontFamily: FONTS.primary.bold,
    fontSize: 12,
    lineHeight: 16,
  },

  // Input Labels & Form Fields
  inputLabel: {
    fontFamily: FONTS.primary.medium,
    fontSize: 12,
    lineHeight: 16,
  },
  inputText: {
    fontFamily: FONTS.primary.regular,
    fontSize: 14,
    lineHeight: 20,
  },

  // Prices
  priceRegular: {
    fontFamily: FONTS.primary.medium,
    fontSize: 14,
    lineHeight: 18,
    textDecorationLine: 'line-through',
  },
  priceDiscounted: {
    fontFamily: FONTS.primary.bold,
    fontSize: 14,
    lineHeight: 18,
  },
  priceLarge: {
    fontFamily: FONTS.primary.bold,
    fontSize: 22,
    lineHeight: 28,
  },
};
