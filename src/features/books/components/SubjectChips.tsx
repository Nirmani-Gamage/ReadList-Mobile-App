import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { AppTheme } from '../../../theme/tokens';
import { useAppTheme } from '../../../theme/useAppTheme';

export const SUBJECTS = [
  { slug: 'fiction', label: 'Fiction' },
  { slug: 'fantasy', label: 'Fantasy' },
  { slug: 'science_fiction', label: 'Science Fiction' },
  { slug: 'mystery', label: 'Mystery' },
  { slug: 'romance', label: 'Romance' },
  { slug: 'history', label: 'History' },
  { slug: 'science', label: 'Science' },
] as const;

export type SubjectSlug = (typeof SUBJECTS)[number]['slug'];

type SubjectChipsProps = {
  selected: SubjectSlug;
  onSelect: (subject: SubjectSlug) => void;
};

function makeStyles(theme: AppTheme) {
  return StyleSheet.create({
    scroll: { flexGrow: 0 },
    content: { gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm },
    chip: {
      minHeight: theme.touchTarget,
      paddingHorizontal: theme.spacing.md,
      justifyContent: 'center',
      borderRadius: theme.radius.pill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    chipSelected: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
    label: { ...theme.typography.body, color: theme.colors.text },
    labelSelected: { color: theme.colors.onPrimary, fontWeight: theme.typography.heading.fontWeight },
  });
}

export function SubjectChips({ selected, onSelect }: SubjectChipsProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {SUBJECTS.map(({ slug, label }) => {
        const isSelected = slug === selected;
        return (
          <Pressable
            key={slug}
            onPress={() => onSelect(slug)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={[styles.chip, isSelected && styles.chipSelected]}
            testID={`subject-chip-${slug}`}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
