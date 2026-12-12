import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '../../../theme/useAppTheme';

/** Non-interactive subject chips that wrap onto multiple lines. */
export function SubjectTags({ subjects }: { subjects: string[] }) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
        tag: {
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xs,
          borderRadius: theme.radius.pill,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        },
        label: { ...theme.typography.caption, color: theme.colors.textMuted },
      }),
    [theme],
  );

  if (subjects.length === 0) {
    return null;
  }

  return (
    <View style={styles.row} accessibilityLabel={`Subjects: ${subjects.join(', ')}`} accessible>
      {subjects.map((subject) => (
        <View key={subject} style={styles.tag}>
          <Text style={styles.label}>{subject}</Text>
        </View>
      ))}
    </View>
  );
}
