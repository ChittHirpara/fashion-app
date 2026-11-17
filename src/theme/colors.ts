/**
 * ReWear AI - Color Palette
 * Design Direction: Luxury fashion editorial meets modern AI technology.
 */

export const colors = {
  // Brand Foundation
  background: '#F7F4EE', // Warm Ivory / Calico Canvas
  secondaryBackground: '#E8E0D4', // Muted Alabaster / Oatmeal
  accent: '#B49A7A', // Champagne Bronze / Warm Sand
  primaryText: '#292722', // Deep Charcoal Espresso
  secondaryText: '#888176', // Mineral Taupe
  white: '#FFFFFF', // Pure Crisp White
  border: '#E7E0D6', // Subtle Warm Border

  // Extended Editorial Shades
  accentLight: '#D8C7B5', // Soft Taupe Wash
  accentDark: '#8A7153', // Deep Tuscan Bronze
  accentSubtle: 'rgba(180, 154, 122, 0.12)', // Delicate Gold Tint

  backgroundElevated: '#FCFAF7', // Brightened Warm Ivory for elevated cards
  backgroundDeep: '#EDE5D8', // Slightly deeper oatmeal for contrast sections
  cardBackground: '#FFFFFF', // Default crisp card surface

  tertiaryText: '#A8A196', // Light Stone Grey for captions and disabled states
  inverseText: '#F7F4EE', // Ivory on dark surfaces
  primaryTextDark: '#171513', // Near black for high contrast elements

  // Structural Borders
  borderSubtle: '#F0ECE4', // Hairline separation
  borderStrong: '#D6CFC4', // Active / focused borders

  // Feedback & Semantic Colors (Sophisticated, muted tones)
  success: '#4A6953', // Sage Pine
  successSubtle: 'rgba(74, 105, 83, 0.12)',
  error: '#9E4338', // Muted Terracotta Red
  errorSubtle: 'rgba(158, 67, 56, 0.12)',
  warning: '#B37D36', // Warm Amber
  warningSubtle: 'rgba(179, 125, 54, 0.12)',
  info: '#5B7288', // Slate Blue
  infoSubtle: 'rgba(91, 114, 136, 0.12)',

  // Overlays
  overlay: 'rgba(41, 39, 34, 0.45)',
  overlayLight: 'rgba(247, 244, 238, 0.85)',

  // Shopping Design System Palette (Zara-inspired Editorial Luxury)
  shopBackground: '#FFFFFF',
  shopSecondaryBackground: '#F7F4EE',
  shopPrimaryText: '#171717',
  shopSecondaryText: '#777777',
  shopBorder: '#EAEAEA',
  shopAccent: '#B49A7A',
  shopCardBackground: '#FFFFFF',
} as const;

export type Colors = typeof colors;
