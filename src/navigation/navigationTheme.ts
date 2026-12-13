import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';
import { useMemo } from 'react';

import { fontFamilies } from '../theme/tokens';
import { useAppTheme } from '../theme/useAppTheme';

/**
 * React Navigation theme built from our tokens, so headers and the tab bar follow the app
 * palette and fonts (serif header titles, sans tab labels). Keeps the default system fonts
 * if the custom fonts failed to load.
 */
export function useNavigationTheme(): Theme {
  const theme = useAppTheme();

  return useMemo(() => {
    const base = theme.dark ? DarkTheme : DefaultTheme;
    const customFonts = theme.typography.body.fontFamily !== undefined;
    // fontWeight stays '400': each family name is already a single weight (see tokens.ts).
    const fonts: Theme['fonts'] = customFonts
      ? {
          regular: { fontFamily: fontFamilies.sans, fontWeight: '400' },
          medium: { fontFamily: fontFamilies.sansSemiBold, fontWeight: '400' },
          bold: { fontFamily: fontFamilies.serifBold, fontWeight: '400' },
          heavy: { fontFamily: fontFamilies.serifBold, fontWeight: '400' },
        }
      : base.fonts;
    return {
      ...base,
      dark: theme.dark,
      fonts,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
      },
    };
  }, [theme]);
}
