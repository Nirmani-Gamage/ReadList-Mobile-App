import type { TextStyle } from 'react-native';

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 6, md: 12, lg: 20, pill: 999 } as const;

/**
 * Font family names as registered with expo-font (see src/theme/fonts.ts).
 * Each weight is its own family: Android does not pick a different file from fontWeight,
 * so bold text must name the bold file instead of setting fontWeight.
 */
export const fontFamilies = {
  serifSemiBold: 'Fraunces_600SemiBold',
  serifBold: 'Fraunces_700Bold',
  sans: 'Inter_400Regular',
  sansItalic: 'Inter_400Regular_Italic',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

export type TypographyStyle = Pick<TextStyle, 'fontFamily' | 'fontWeight' | 'fontStyle'> & {
  fontSize: number;
  lineHeight: number;
};

type TypographyName = 'display' | 'title' | 'heading' | 'body' | 'bodyItalic' | 'label' | 'caption';
export type Typography = Record<TypographyName, TypographyStyle>;

/** Serif (Fraunces) for display, title and heading; sans (Inter) for everything else. */
export const typography: Typography = {
  display: { fontSize: 30, lineHeight: 36, fontFamily: fontFamilies.serifBold },
  title: { fontSize: 24, lineHeight: 32, fontFamily: fontFamilies.serifBold },
  heading: { fontSize: 18, lineHeight: 24, fontFamily: fontFamilies.serifSemiBold },
  body: { fontSize: 15, lineHeight: 22, fontFamily: fontFamilies.sans },
  bodyItalic: { fontSize: 15, lineHeight: 22, fontFamily: fontFamilies.sansItalic },
  label: { fontSize: 15, lineHeight: 22, fontFamily: fontFamilies.sansSemiBold },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: fontFamilies.sans },
};

/** Same sizes in the system font, used if the custom fonts fail to load. */
export const systemTypography: Typography = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '700' },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodyItalic: { fontSize: 15, lineHeight: 22, fontWeight: '400', fontStyle: 'italic' },
  label: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
};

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
  typography: Typography;
  touchTarget: number;
};

export function buildTheme(dark: boolean, customFonts = true): AppTheme {
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    spacing,
    radius,
    typography: customFonts ? typography : systemTypography,
    touchTarget,
  };
}
