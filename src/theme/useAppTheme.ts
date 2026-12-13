import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { resolveIsDark, selectThemePreference } from '../features/settings/themeSlice';
import { useAppSelector } from '../store/hooks';
import { areAppFontsLoaded } from './fonts';
import { buildTheme, type AppTheme } from './tokens';

/**
 * The current theme: the saved preference, or the phone's setting when it is 'system'.
 * Typography uses the custom fonts once loaded, and the system font if they failed.
 */
export function useAppTheme(): AppTheme {
  const preference = useAppSelector(selectThemePreference);
  const systemScheme = useColorScheme();
  const dark = resolveIsDark(preference, systemScheme === 'dark');
  const customFonts = areAppFontsLoaded();
  return useMemo(() => buildTheme(dark, customFonts), [dark, customFonts]);
}
