import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Text, View, type ListRenderItem } from 'react-native';

import { TextLink } from '../../../components/TextLink';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { FeaturedBookCard } from '../../books/components/FeaturedBookCard';
import type { BookId, BookSummary } from '../../books/types';
import { clearRecent, selectRecentBooks } from '../recentSlice';

type RecentlyViewedProps = {
  onOpen: (id: BookId) => void;
  /** Horizontal page padding, so the row can run edge to edge and still line up. */
  pagePadding: number;
};

/** "Recently viewed" row with a Clear link. Renders nothing when there is no history. */
export function RecentlyViewed({ onOpen, pagePadding }: RecentlyViewedProps) {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const books = useAppSelector(selectRecentBooks);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: { gap: theme.spacing.sm },
        headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
        title: { ...theme.typography.heading, color: theme.colors.text },
        row: { marginHorizontal: -pagePadding },
        rowContent: { gap: theme.spacing.md, paddingHorizontal: pagePadding, paddingBottom: theme.spacing.sm },
      }),
    [theme, pagePadding],
  );

  const onClear = useCallback(() => {
    dispatch(clearRecent());
  }, [dispatch]);

  const renderItem = useCallback<ListRenderItem<BookSummary>>(
    ({ item }) => (
      <FeaturedBookCard book={item} onOpen={onOpen} width={theme.sizes.coverCompact} testID={`recent-${item.id}`} />
    ),
    [onOpen, theme.sizes.coverCompact],
  );

  if (books.length === 0) {
    return null;
  }

  return (
    <View style={styles.section} testID="recently-viewed">
      <View style={styles.headingRow}>
        <Text style={styles.title} accessibilityRole="header">
          Recently viewed
        </Text>
        <TextLink
          title="Clear"
          onPress={onClear}
          accessibilityLabel="Clear recently viewed"
          testID="clear-recent"
        />
      </View>
      <FlatList
        horizontal
        data={books}
        keyExtractor={(book) => book.id}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        style={styles.row}
        contentContainerStyle={styles.rowContent}
        testID="recent-list"
      />
    </View>
  );
}
