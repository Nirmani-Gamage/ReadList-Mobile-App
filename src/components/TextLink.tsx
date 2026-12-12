import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type TextLinkProps = {
  title: string;
  onPress: () => void;
  testID?: string;
};

export function TextLink({ title, onPress, testID }: TextLinkProps) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        link: { minHeight: theme.touchTarget, alignItems: 'center', justifyContent: 'center' },
        text: { ...theme.typography.body, color: theme.colors.primary, fontWeight: theme.typography.heading.fontWeight },
      }),
    [theme],
  );

  return (
    <Pressable testID={testID} onPress={onPress} accessibilityRole="link" style={styles.link}>
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}
