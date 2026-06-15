/**
 * @file colors.ts
 * @description Paleta de cores oficial do SmartProposia.
 * Extraída dos prints de referência da interface do app.
 */

export const COLORS = {
  // ─── Primárias ───
  /** Azul escuro corporativo — títulos, textos principais, header */
  blueDark: '#1B3A5C',
  /** Azul médio — bordas ativas, ícones, links */
  blueMedium: '#2E6CA4',
  /** Azul claro pastel — fundo de cards informativos, badges */
  blueLight: '#E8F1FA',
  /** Azul de seleção — cards selecionados/ativos */
  blueSelect: '#D0E4F5',

  // ─── Secundárias (Ação) ───
  /** Laranja vibrante — botões de ação principal, CTAs */
  orange: '#F28C38',
  /** Laranja hover/pressed */
  orangeDark: '#D97520',
  /** Laranja claro pastel — tags, badges de destaque, inputs focus */
  orangeLight: '#FFF0E0',
  /** Laranja borda */
  orangeBorder: '#F5C6A0',

  // ─── Neutras ───
  /** Fundo predominante */
  white: '#FFFFFF',
  /** Fundo de seção/background sutil */
  background: '#F8FAFB',
  /** Cinza texto secundário */
  grayText: '#7A8A9E',
  /** Cinza texto terciário / placeholder */
  grayPlaceholder: '#A8B5C5',
  /** Cinza divisor / borda */
  grayDivider: '#E9EDF2',
  /** Cinza fundo de input */
  grayInput: '#F4F6F8',

  // ─── Feedback ───
  /** Verde sucesso */
  green: '#2ECC71',
  greenLight: '#EAFAF1',
  /** Vermelho erro */
  red: '#E74C3C',
  redLight: '#FDEDEC',

  // ─── Tab Bar ───
  tabInactive: '#A8B5C5',
  tabActive: '#2E6CA4',
} as const;
