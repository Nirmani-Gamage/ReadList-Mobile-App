import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

const WIDE_BREAKPOINT = 600;

/**
 * Shared responsive grid rule for book lists: 1 column on phones, 2 from 600 wide.
 * Styles are memoised so list items keep stable props and memoised cards don't re-render.
 */
export function useListColumns() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const numColumns = width >= WIDE_BREAKPOINT ? 2 : 1;
  const gap = theme.spacing.md;
  // Caps each card at its column width so an odd last card doesn't stretch across the row.
  const columnMaxWidth = Math.floor((width - gap * 2 - gap * (numColumns - 1)) / numColumns);

  return useMemo(() => {
    const styles = StyleSheet.create({
      content: { flexGrow: 1, gap, padding: gap },
      columnWrapper: { gap },
      item: { maxWidth: columnMaxWidth },
    });
    return {
      numColumns,
      contentContainerStyle: styles.content,
      columnWrapperStyle: numColumns > 1 ? styles.columnWrapper : undefined,
      itemStyle: numColumns > 1 ? styles.item : undefined,
    };
  }, [numColumns, gap, columnMaxWidth]);
}
