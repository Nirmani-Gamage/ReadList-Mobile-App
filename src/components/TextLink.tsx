import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type TextLinkProps = {
  title: string;
  onPress: () => void;
  /** Defaults to the visible title; use when the title alone is ambiguous (e.g. "Clear"). */
  accessibilityLabel?: string;
  testID?: string;
};

export function TextLink({ title, onPress, accessibilityLabel, testID }: TextLinkProps) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        link: { minHeight: theme.touchTarget, minWidth: theme.touchTarget, alignItems: 'center', justifyContent: 'center' },
        text: { ...theme.typography.label, color: theme.colors.primary },
      }),
    [theme],
  );

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel ?? title}
      style={styles.link}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}
