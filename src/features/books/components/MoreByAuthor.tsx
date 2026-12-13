import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Text, View, type ListRenderItem } from 'react-native';

import { Skeleton } from '../../../components/Skeleton';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useGetAuthorWorksQuery } from '../booksApi';
import { selectMoreByAuthor } from '../mappers';
import type { BookId, BookSummary } from '../types';
import { FeaturedBookCard } from './FeaturedBookCard';

const COVER_ASPECT = 3 / 2;
const SKELETON_COUNT = 3;

type MoreByAuthorProps = {
  /** Undefined until the details are loaded; the request is skipped until then. */
  authorId?: string;
  authorName: string;
  /** The book being viewed: route id and loaded id (they differ after a redirect). */
  currentIds: readonly BookId[];
  onOpen: (id: BookId) => void;
};

/**
 * Horizontal row of the author's other books. Optional content: on an error, or when
 * nothing is left after filtering, the whole section is hidden.
 */
export function MoreByAuthor({ authorId, authorName, currentIds, onOpen }: MoreByAuthorProps) {
  const theme = useAppTheme();
  const { currentData, isError, isFetching } = useGetAuthorWorksQuery(authorId ?? skipToken);
  const [routeId, loadedId] = currentIds;

  const books = useMemo(
    () => (currentData ? selectMoreByAuthor(currentData, authorName, [routeId, loadedId].filter(Boolean)) : []),
    [currentData, authorName, routeId, loadedId],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: { gap: theme.spacing.md },
        title: { ...theme.typography.heading, color: theme.colors.text },
        // Edge to edge inside the page padding; the content restores it.
        row: { marginHorizontal: -theme.spacing.lg },
        rowContent: { gap: theme.spacing.md, paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.sm },
        skeletonRow: { flexDirection: 'row' },
        skeletonItem: { width: theme.sizes.coverCompact, gap: theme.spacing.sm },
      }),
    [theme],
  );

  const renderItem = useCallback<ListRenderItem<BookSummary>>(
    ({ item }) => (
      <FeaturedBookCard
        book={item}
        onOpen={onOpen}
        width={theme.sizes.coverCompact}
        testID={`more-by-author-${item.id}`}
      />
    ),
    [onOpen, theme.sizes.coverCompact],
  );

  const loading = authorId !== undefined && !currentData && isFetching;
  if (!authorId || (isError && !isFetching) || (!loading && books.length === 0)) {
    return null;
  }

  return (
    <View style={styles.section} testID="more-by-author">
      <Text style={styles.title} accessibilityRole="header">
        More by {authorName}
      </Text>
      {loading ? (
        <View
          style={[styles.row, styles.rowContent, styles.skeletonRow]}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Loading more books by ${authorName}`}
        >
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <View key={index} style={styles.skeletonItem}>
              <Skeleton
                width={theme.sizes.coverCompact}
                height={theme.sizes.coverCompact * COVER_ASPECT}
                radius={theme.radius.md}
              />
              <Skeleton width="80%" height={theme.typography.subheading.fontSize} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          horizontal
          data={books}
          keyExtractor={(book) => book.id}
          renderItem={renderItem}
          showsHorizontalScrollIndicator={false}
          style={styles.row}
          contentContainerStyle={styles.rowContent}
          testID="more-by-author-list"
        />
      )}
    </View>
  );
}
