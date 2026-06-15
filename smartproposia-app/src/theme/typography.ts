/**
 * @file typography.ts
 * @description Constantes tipográficas do SmartProposia.
 */

export const FONTS = {
  // ─── Tamanhos ───
  size: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    hero: 32,
  },

  // ─── Pesos ───
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },

  // ─── Line Heights ───
  lineHeight: {
    tight: 18,
    normal: 22,
    relaxed: 28,
    loose: 36,
  },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;
