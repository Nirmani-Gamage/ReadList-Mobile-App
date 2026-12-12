import { useMemo } from 'react';

import { buildTheme, type AppTheme } from './tokens';

export function useAppTheme(): AppTheme {
  // Phase 8: read the mode from the Redux theme slice
  const dark = false;
  return useMemo(() => buildTheme(dark), [dark]);
}
