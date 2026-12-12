import { type ReactNode, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type ScreenContainerProps = {
  children: ReactNode;
  centered?: boolean;
};

/** Themed, padded screen body for screens that sit under a navigator header. */
export function ScreenContainer({ children, centered = false }: ScreenContainerProps) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          gap: theme.spacing.md,
          padding: theme.spacing.lg,
          backgroundColor: theme.colors.background,
        },
        centered: { alignItems: 'center', justifyContent: 'center' },
      }),
    [theme],
  );

  return <View style={[styles.container, centered && styles.centered]}>{children}</View>;
}
