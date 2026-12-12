import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';
import { useMemo } from 'react';

import { useAppTheme } from '../theme/useAppTheme';

/** React Navigation theme built from our tokens, so headers and the tab bar follow the app palette. */
export function useNavigationTheme(): Theme {
  const theme = useAppTheme();

  return useMemo(() => {
    const base = theme.dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: theme.dark,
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
