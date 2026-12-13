import { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { SelectablePill } from '../../../components/SelectablePill';
import { useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { selectShelfCounts, SHELVES, type ShelfFilter } from '../favouritesSlice';

type ShelfFilterBarProps = {
  selected: ShelfFilter;
  onSelect: (filter: ShelfFilter) => void;
};

const FILTERS: readonly { id: ShelfFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...SHELVES.map(({ id, label }) => ({ id, label })),
];

/** Horizontal filter pills with counts: "All 5 · Want to read 3 · Reading 1 · Finished 1". */
export function ShelfFilterBar({ selected, onSelect }: ShelfFilterBarProps) {
  const theme = useAppTheme();
  const counts = useAppSelector(selectShelfCounts);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { flexGrow: 0 },
        content: { gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.md },
      }),
    [theme],
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      testID="shelf-filters"
    >
      {FILTERS.map(({ id, label }) => {
        const count = counts[id];
        return (
          <SelectablePill
            key={id}
            label={`${label} ${count}`}
            selected={id === selected}
            onPress={() => onSelect(id)}
            accessibilityLabel={`${label}, ${count} ${count === 1 ? 'book' : 'books'}`}
            testID={`shelf-filter-${id}`}
          />
        );
      })}
    </ScrollView>
  );
}
