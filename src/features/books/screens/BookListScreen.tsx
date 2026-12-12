import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View, useWindowDimensions, type ListRenderItem } from 'react-native';

import { EmptyState, ErrorState, LoadingState } from '../../../components/ScreenState';
import type { HomeScreenProps } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useGetBooksBySubjectQuery } from '../booksApi';
import { BookCard } from '../components/BookCard';
import { SubjectChips, type SubjectSlug } from '../components/SubjectChips';
import type { BookSummary } from '../types';

const WIDE_BREAKPOINT = 600;

export function BookListScreen({ navigation }: HomeScreenProps<'BookList'>) {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const [subject, setSubject] = useState<SubjectSlug>('fiction');

  // currentData is only set for the *current* subject, so a new chip never shows the old list.
  const { currentData, isFetching, isLoading, isError, refetch } = useGetBooksBySubjectQuery(subject);

  const numColumns = width >= WIDE_BREAKPOINT ? 2 : 1;
  const gap = theme.spacing.md;
  // Caps each card at half the row so an odd last card doesn't stretch across both columns.
  const columnMaxWidth = (width - gap * 2 - gap * (numColumns - 1)) / numColumns;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        screen: { flex: 1, backgroundColor: theme.colors.background },
        listContent: { flexGrow: 1, gap, padding: gap },
        columnWrapper: { gap },
      }),
    [theme, gap],
  );

  const renderItem = useCallback<ListRenderItem<BookSummary>>(
    ({ item }) => (
      <BookCard
        book={item}
        onPress={() => navigation.navigate('BookDetails', { id: item.id })}
        style={numColumns > 1 ? { maxWidth: columnMaxWidth } : undefined}
      />
    ),
    [navigation, numColumns, columnMaxWidth],
  );

  const onRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  let content;
  if (isError && !isFetching) {
    content = <ErrorState onRetry={onRetry} />;
  } else if (!currentData) {
    content = <LoadingState />;
  } else {
    content = (
      <FlatList
        key={numColumns}
        data={currentData}
        numColumns={numColumns}
        keyExtractor={(book) => book.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
        ListEmptyComponent={<EmptyState icon="search" message="No books found for this subject." />}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={onRetry}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        testID="book-list"
      />
    );
  }

  return (
    <View style={styles.screen}>
      <SubjectChips selected={subject} onSelect={setSubject} />
      {content}
    </View>
  );
}
