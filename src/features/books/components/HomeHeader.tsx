import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '../../../theme/useAppTheme';

type HomeHeaderProps = {
  firstName?: string;
  /** Slot on the right of the greeting, for a small action button. */
  action?: ReactNode;
  /** Slot under the greeting, for a search bar. */
  children?: ReactNode;
};

/** In-screen Home header: greeting with the user's name and a muted subtitle. */
export function HomeHeader({ firstName, action, children }: HomeHeaderProps) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { gap: theme.spacing.md },
        row: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.md },
        text: { flex: 1, gap: theme.spacing.xs },
        greeting: { ...theme.typography.display, color: theme.colors.text },
        subtitle: { ...theme.typography.body, color: theme.colors.textMuted },
      }),
    [theme],
  );

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.text}>
          <Text style={styles.greeting} accessibilityRole="header" numberOfLines={2} testID="home-greeting">
            {firstName ? `Hi, ${firstName}` : 'Hi there'}
          </Text>
          <Text style={styles.subtitle}>What will you read next?</Text>
        </View>
        {action}
      </View>
      {children}
    </View>
  );
}
