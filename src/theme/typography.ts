/**
 * ReWear AI - Typography System
 * Cormorant Garamond for high-fashion editorial serif headings.
 * DM Sans for clean, modern, readable sans-serif body and UI elements.
 */

export const fonts = {
  // Cormorant Garamond - Luxury Serif
  serif: {
    regular: 'CormorantGaramond_400Regular',
    italic: 'CormorantGaramond_400Regular_Italic',
    medium: 'CormorantGaramond_500Medium',
    mediumItalic: 'CormorantGaramond_500Medium_Italic',
    semiBold: 'CormorantGaramond_600SemiBold',
    semiBoldItalic: 'CormorantGaramond_600SemiBold_Italic',
    bold: 'CormorantGaramond_700Bold',
    boldItalic: 'CormorantGaramond_700Bold_Italic',
  },
  // DM Sans - Contemporary Geometric Humanist Sans
  sans: {
    regular: 'DMSans_400Regular',
    italic: 'DMSans_400Regular_Italic',
    medium: 'DMSans_500Medium',
    mediumItalic: 'DMSans_500Medium_Italic',
    bold: 'DMSans_700Bold',
    boldItalic: 'DMSans_700Bold_Italic',
  },
} as const;

export const fontSizes = {
  hero: 52,
  display: 40,
  h1: 32,
  h2: 26,
  h3: 20,
  h4: 17,
  bodyLarge: 16,
  body: 14,
  bodySmall: 13,
  caption: 11,
  overline: 10,
} as const;

export const lineHeights = {
  hero: 58,
  display: 48,
  h1: 40,
  h2: 34,
  h3: 28,
  h4: 24,
  bodyLarge: 26,
  body: 22,
  bodySmall: 19,
  caption: 16,
  overline: 14,
} as const;

export const letterSpacing = {
  tight: -0.4,
  normal: 0,
  wide: 0.6,
  wider: 1.5,
  editorial: 2.8,
  wordmark: 4.5,
} as const;

/**
 * Editorial Presets combining family, size, line-height, letter-spacing, and text-transform
 */
export const typography = {
  fonts,
  sizes: fontSizes,
  lineHeights,
  letterSpacing,

  presets: {
    hero: {
      fontFamily: fonts.serif.medium,
      fontSize: fontSizes.hero,
      lineHeight: lineHeights.hero,
      letterSpacing: letterSpacing.tight,
    },
    display: {
      fontFamily: fonts.serif.medium,
      fontSize: fontSizes.display,
      lineHeight: lineHeights.display,
      letterSpacing: letterSpacing.normal,
    },
    h1: {
      fontFamily: fonts.serif.semiBold,
      fontSize: fontSizes.h1,
      lineHeight: lineHeights.h1,
      letterSpacing: letterSpacing.tight,
    },
    h2: {
      fontFamily: fonts.serif.medium,
      fontSize: fontSizes.h2,
      lineHeight: lineHeights.h2,
      letterSpacing: letterSpacing.normal,
    },
    h3: {
      fontFamily: fonts.serif.semiBold,
      fontSize: fontSizes.h3,
      lineHeight: lineHeights.h3,
      letterSpacing: letterSpacing.normal,
    },
    h4: {
      fontFamily: fonts.sans.medium,
      fontSize: fontSizes.h4,
      lineHeight: lineHeights.h4,
      letterSpacing: letterSpacing.normal,
    },
    bodyLarge: {
      fontFamily: fonts.sans.regular,
      fontSize: fontSizes.bodyLarge,
      lineHeight: lineHeights.bodyLarge,
      letterSpacing: letterSpacing.normal,
    },
    body: {
      fontFamily: fonts.sans.regular,
      fontSize: fontSizes.body,
      lineHeight: lineHeights.body,
      letterSpacing: letterSpacing.normal,
    },
    bodyMedium: {
      fontFamily: fonts.sans.medium,
      fontSize: fontSizes.body,
      lineHeight: lineHeights.body,
      letterSpacing: letterSpacing.normal,
    },
    bodySmall: {
      fontFamily: fonts.sans.regular,
      fontSize: fontSizes.bodySmall,
      lineHeight: lineHeights.bodySmall,
      letterSpacing: letterSpacing.normal,
    },
    caption: {
      fontFamily: fonts.sans.regular,
      fontSize: fontSizes.caption,
      lineHeight: lineHeights.caption,
      letterSpacing: letterSpacing.wide,
    },
    overline: {
      fontFamily: fonts.sans.medium,
      fontSize: fontSizes.overline,
      lineHeight: lineHeights.overline,
      letterSpacing: letterSpacing.editorial,
      textTransform: 'uppercase' as const,
    },
    button: {
      fontFamily: fonts.sans.bold,
      fontSize: fontSizes.bodySmall,
      lineHeight: lineHeights.bodySmall,
      letterSpacing: letterSpacing.wider,
      textTransform: 'uppercase' as const,
    },
    wordmark: {
      fontFamily: fonts.serif.regular,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: letterSpacing.wordmark,
      textTransform: 'uppercase' as const,
    },
  },
} as const;

export type Typography = typeof typography;
