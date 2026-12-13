import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '../../../theme/useAppTheme';

/** Small info pill with the demo login. */
export function DemoHint() {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        pill: {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'center',
          gap: theme.spacing.sm,
          marginTop: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.primarySoft,
        },
        text: { ...theme.typography.caption, color: theme.colors.text },
      }),
    [theme],
  );

  return (
    <View style={styles.pill} testID="demo-hint">
      <Feather name="info" size={theme.typography.body.fontSize} color={theme.colors.primary} />
      <Text style={styles.text}>Demo account: emilys / emilyspass</Text>
    </View>
  );
}
