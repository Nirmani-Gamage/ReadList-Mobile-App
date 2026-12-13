import { useMemo } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import type { FeatherIconName } from '../../../components/icons';
import { SelectablePill } from '../../../components/SelectablePill';
import { useAppTheme } from '../../../theme/useAppTheme';

const SUBJECTS = [
  { slug: 'fiction', label: 'Fiction', icon: 'book' },
  { slug: 'fantasy', label: 'Fantasy', icon: 'star' },
  { slug: 'science_fiction', label: 'Science Fiction', icon: 'cpu' },
  { slug: 'mystery', label: 'Mystery', icon: 'search' },
  { slug: 'romance', label: 'Romance', icon: 'heart' },
  { slug: 'history', label: 'History', icon: 'clock' },
  { slug: 'science', label: 'Science', icon: 'activity' },
] as const satisfies readonly { slug: string; label: string; icon: FeatherIconName }[];

export type SubjectSlug = (typeof SUBJECTS)[number]['slug'];

/** Display name of a subject, e.g. 'science_fiction' → 'Science Fiction'. */
export function getSubjectLabel(slug: SubjectSlug): string {
  return SUBJECTS.find((subject) => subject.slug === slug)?.label ?? slug;
}

type SubjectChipsProps = {
  selected: SubjectSlug;
  onSelect: (subject: SubjectSlug) => void;
  style?: StyleProp<ViewStyle>;
};

export function SubjectChips({ selected, onSelect, style }: SubjectChipsProps) {
  const theme = useAppTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { flexGrow: 0 },
        content: { gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs },
      }),
    [theme],
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.scroll, style]}
      contentContainerStyle={styles.content}
    >
      {SUBJECTS.map(({ slug, label, icon }) => (
        <SelectablePill
          key={slug}
          label={label}
          icon={icon}
          selected={slug === selected}
          onPress={() => onSelect(slug)}
          testID={`subject-chip-${slug}`}
        />
      ))}
    </ScrollView>
  );
}
