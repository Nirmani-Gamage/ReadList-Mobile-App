import { type ReactNode, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

/** Row of header buttons with token spacing, so they don't crowd each other. */
export function HeaderActions({ children }: { children: ReactNode }) {
  const theme = useAppTheme();
  const styles = useMemo(
    () => StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm } }),
    [theme],
  );
  return <View style={styles.row}>{children}</View>;
}
