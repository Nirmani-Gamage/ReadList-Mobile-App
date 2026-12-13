import type { TextStyle } from 'react-native';

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 6, md: 12, lg: 20, pill: 999 } as const;

type TypographyStyle = {
  fontSize: number;
  lineHeight: number;
  fontWeight: NonNullable<TextStyle['fontWeight']>;
};

export const typography = {
  title: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const satisfies Record<string, TypographyStyle>;

/** Minimum hit area for every button and icon (44pt iOS / 48dp Android). */
export const touchTarget = 48;

export type ColorTokens = {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  border: string;
  /** Input outlines only: at least 3:1 against background and surface. */
  borderStrong: string;
  danger: string;
  favourite: string;
};

// Contrast (WCAG): text/background 14.6:1, onPrimary/primary 7.4:1, borderStrong/background 3.9:1.
export const lightColors: ColorTokens = {
  background: '#FAF6EE',
  surface: '#FFFDF8',
  text: '#2B2118',
  textMuted: '#6B5A4A',
  primary: '#7A4A2A',
  onPrimary: '#FFFFFF',
  border: '#E3D9C8',
  borderStrong: '#8A7966',
  danger: '#B3261E',
  favourite: '#B4441C',
};

// Contrast (WCAG): text/background 15.9:1, onPrimary/primary 8.3:1, borderStrong/background 3.7:1.
export const darkColors: ColorTokens = {
  background: '#15120F',
  surface: '#211C18',
  text: '#F3ECE2',
  textMuted: '#B8A894',
  primary: '#D2B48C',
  onPrimary: '#2B1D10',
  border: '#3A322B',
  borderStrong: '#7A6D60',
  danger: '#F2B8B5',
  favourite: '#F0A04B',
};

export type AppTheme = {
  dark: boolean;
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  touchTarget: number;
};

export function buildTheme(dark: boolean): AppTheme {
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    spacing,
    radius,
    typography,
    touchTarget,
  };
}
