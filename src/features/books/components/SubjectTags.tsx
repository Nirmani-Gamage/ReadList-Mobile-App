import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '../../../theme/useAppTheme';

/** Non-interactive subject pills that wrap onto multiple lines. */
export function SubjectTags({ subjects }: { subjects: string[] }) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
        // Soft tinted pills, no border: they are labels, not buttons.
        tag: {
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.xs + theme.spacing.xs / 2,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.primarySoft,
        },
        label: { ...theme.typography.caption, color: theme.colors.primary },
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
