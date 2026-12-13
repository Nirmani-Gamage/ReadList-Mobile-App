import { type ReactNode, useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type CardProps = {
  children: ReactNode;
  /** Inner padding; false for edge-to-edge rows (e.g. settings). Defaults to theme.spacing.lg. */
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Rounded raised surface with a small shadow, for forms and grouped settings. */
export function Card({ children, padded = true, style, testID }: CardProps) {
  const theme = useAppTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          borderRadius: theme.radius.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surfaceRaised,
          ...theme.shadow.sm,
        },
        padded: { padding: theme.spacing.lg },
      }),
    [theme],
  );

  return (
    <View style={[styles.card, padded && styles.padded, style]} testID={testID}>
      {children}
    </View>
  );
}
