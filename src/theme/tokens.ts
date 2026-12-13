import type { TextStyle, ViewStyle } from 'react-native';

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

type TypographyName = 'display' | 'title' | 'heading' | 'subheading' | 'body' | 'bodyItalic' | 'label' | 'caption';
export type Typography = Record<TypographyName, TypographyStyle>;

/** Serif (Fraunces) for display, title and heading; sans (Inter) for everything else. */
export const typography: Typography = {
  display: { fontSize: 30, lineHeight: 36, fontFamily: fontFamilies.serifBold },
  title: { fontSize: 24, lineHeight: 32, fontFamily: fontFamilies.serifBold },
  heading: { fontSize: 18, lineHeight: 24, fontFamily: fontFamilies.serifSemiBold },
  subheading: { fontSize: 15, lineHeight: 20, fontFamily: fontFamilies.serifSemiBold },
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
  subheading: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodyItalic: { fontSize: 15, lineHeight: 22, fontWeight: '400', fontStyle: 'italic' },
  label: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
};

/** Minimum hit area for every button and icon (44pt iOS / 48dp Android). */
export const touchTarget = 48;

/** Fixed component sizes. Covers keep a 2:3 aspect ratio, so only the width is set. */
export const sizes = {
  coverSm: 72,
  coverFeatured: 130,
  /** Compact cover cards, e.g. "More by this author". */
  coverCompact: 110,
  /** Details hero: cover width and the blurred backdrop height on phones. */
  coverHero: 150,
  heroBackdrop: 280,
  /** Max width of text content on wide screens, so lines stay readable in landscape. */
  readableWidth: 720,
  /** Max width of the login / register card. */
  formWidth: 480,
  /** App mark on the auth screens, and the soft circle around it. */
  brandMark: 72,
  brandCircle: 112,
  /** Soft circle behind a large empty-state icon. */
  emptyCircle: 96,
  /** Profile avatar ring: line width and the gap between ring and picture. */
  avatarRing: 3,
  avatarRingGap: 3,
  /** Tab bar height above the bottom safe-area inset. */
  tabBar: 64,
} as const;

/** Blur strength for the Details backdrop (React Native Image blurRadius). */
export const backdropBlur = 24;

/** '#RRGGBB' + alpha (0–1) → '#RRGGBBAA', for gradients that fade a token colour. */
export function withAlpha(hex: string, alpha: number): string {
  const byte = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
  return `${hex.slice(0, 7)}${byte.toString(16).padStart(2, '0').toUpperCase()}`;
}

/** Animation settings for React Native's Animated. */
export const motion = {
  /** Cards scale to this while pressed. */
  pressScale: 0.97,
  /** One half of the skeleton pulse (fade out, then the same back in). */
  pulseMs: 800,
  /** Lowest skeleton opacity in the pulse. */
  pulseMinOpacity: 0.4,
  /** Subject chip selection cross-fade. */
  chipFadeMs: 180,
  /** Heart "pop" when a book is favourited: scale up quickly, then spring back (~250 ms). */
  popScale: 1.25,
  popUpMs: 100,
} as const;

export type ColorTokens = {
  background: string;
  surface: string;
  /** Cards. In dark mode a step lighter than surface, so cards separate without strong shadows. */
  surfaceRaised: string;
  /** Shadow colour (iOS shadowColor, Android 28+ elevation tint). */
  shadow: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  /** Soft primary tint for non-interactive pills (about 12% primary on background). */
  primarySoft: string;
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
  surfaceRaised: '#FFFDF8',
  shadow: '#2B2118',
  text: '#2B2118',
  textMuted: '#6B5A4A',
  primary: '#7A4A2A',
  onPrimary: '#FFFFFF',
  primarySoft: '#EBE1D6',
  border: '#E3D9C8',
  borderStrong: '#8A7966',
  danger: '#B3261E',
  favourite: '#B4441C',
};

// Contrast (WCAG): text/background 15.9:1, onPrimary/primary 8.3:1, borderStrong/background 3.7:1.
export const darkColors: ColorTokens = {
  background: '#15120F',
  surface: '#211C18',
  // text 13.1:1, textMuted 6.6:1, primary 7.8:1, favourite 7.2:1 on surfaceRaised.
  surfaceRaised: '#2A241F',
  shadow: '#000000',
  text: '#F3ECE2',
  textMuted: '#B8A894',
  primary: '#D2B48C',
  onPrimary: '#2B1D10',
  primarySoft: '#2C251E',
  border: '#3A322B',
  borderStrong: '#7A6D60',
  danger: '#F2B8B5',
  favourite: '#F0A04B',
};

type ShadowStyle = Pick<ViewStyle, 'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'>;
export type ShadowTokens = { sm: ShadowStyle; md: ShadowStyle };

/**
 * iOS uses shadowColor/Offset/Opacity/Radius; Android uses elevation. A view with a shadow
 * needs a backgroundColor, and must not clip (overflow: 'hidden') or iOS hides the shadow.
 * Dark mode uses a subtler shadow; surfaceRaised does most of the separating there.
 */
function buildShadows(colors: ColorTokens, dark: boolean): ShadowTokens {
  return {
    sm: {
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: dark ? 0.25 : 0.08,
      shadowRadius: 6,
      elevation: dark ? 1 : 2,
    },
    md: {
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: dark ? 0.35 : 0.14,
      shadowRadius: 12,
      elevation: dark ? 3 : 6,
    },
  };
}

export type AppTheme = {
  dark: boolean;
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: Typography;
  touchTarget: number;
  backdropBlur: number;
  shadow: ShadowTokens;
  sizes: typeof sizes;
  motion: typeof motion;
};

export function buildTheme(dark: boolean, customFonts = true): AppTheme {
  const colors = dark ? darkColors : lightColors;
  return {
    dark,
    colors,
    spacing,
    radius,
    typography: customFonts ? typography : systemTypography,
    touchTarget,
    backdropBlur,
    shadow: buildShadows(colors, dark),
    sizes,
    motion,
  };
}
