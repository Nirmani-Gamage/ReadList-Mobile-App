import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View, type ListRenderItem } from 'react-native';

import { EmptyState, ErrorState, LoadingState } from '../../../components/ScreenState';
import { useListColumns } from '../../../hooks/useListColumns';
import type { HomeScreenProps } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/useAppTheme';
import { FavouriteBookCard } from '../../favourites/components/FavouriteBookCard';
import { useGetBooksBySubjectQuery } from '../booksApi';
import { SubjectChips, type SubjectSlug } from '../components/SubjectChips';
import type { BookId, BookSummary } from '../types';

export function BookListScreen({ navigation }: HomeScreenProps<'BookList'>) {
  const theme = useAppTheme();
  const { numColumns, contentContainerStyle, columnWrapperStyle, itemStyle } = useListColumns();
  const [subject, setSubject] = useState<SubjectSlug>('fiction');

  // currentData is only set for the *current* subject, so a new chip never shows the old list.
  const { currentData, isFetching, isLoading, isError, refetch } = useGetBooksBySubjectQuery(subject);

  const styles = useMemo(
    () => StyleSheet.create({ screen: { flex: 1, backgroundColor: theme.colors.background } }),
    [theme],
  );

  const openBook = useCallback((id: BookId) => navigation.navigate('BookDetails', { id }), [navigation]);

  // Stable: favourite state is read inside each FavouriteBookCard, so toggling a heart
  // neither recreates renderItem nor re-renders the other cards.
  const renderItem = useCallback<ListRenderItem<BookSummary>>(
    ({ item }) => <FavouriteBookCard book={item} onOpen={openBook} style={itemStyle} />,
    [openBook, itemStyle],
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
        contentContainerStyle={contentContainerStyle}
        columnWrapperStyle={columnWrapperStyle}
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
