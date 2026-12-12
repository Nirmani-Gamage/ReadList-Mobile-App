import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { resolveIsDark, selectThemePreference } from '../features/settings/themeSlice';
import { useAppSelector } from '../store/hooks';
import { buildTheme, type AppTheme } from './tokens';

/** The current theme: the saved preference, or the phone's setting when it is 'system'. */
export function useAppTheme(): AppTheme {
  const preference = useAppSelector(selectThemePreference);
  const systemScheme = useColorScheme();
  const dark = resolveIsDark(preference, systemScheme === 'dark');
  return useMemo(() => buildTheme(dark), [dark]);
}
