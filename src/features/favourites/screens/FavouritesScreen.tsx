import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, type ListRenderItem } from 'react-native';

import { PrimaryButton } from '../../../components/PrimaryButton';
import { EmptyState } from '../../../components/ScreenState';
import { useListColumns } from '../../../hooks/useListColumns';
import type { FavouritesScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import type { BookId, BookSummary } from '../../books/types';
import { FavouriteBookCard } from '../components/FavouriteBookCard';
import { selectFavouriteList } from '../favouritesSlice';

export function FavouritesScreen({ navigation }: FavouritesScreenProps<'FavouriteList'>) {
  const theme = useAppTheme();
  const favourites = useAppSelector(selectFavouriteList);
  const { numColumns, contentContainerStyle, columnWrapperStyle, itemStyle } = useListColumns();

  const styles = useMemo(
    () => StyleSheet.create({ list: { flex: 1, backgroundColor: theme.colors.background } }),
    [theme],
  );

  // Stays inside the Favourites stack, so back returns here.
  const openBook = useCallback((id: BookId) => navigation.navigate('BookDetails', { id }), [navigation]);

  const browseBooks = useCallback(() => navigation.navigate('HomeTab', { screen: 'BookList' }), [navigation]);

  // The heart on each card toggles, which removes the book from this list.
  const renderItem = useCallback<ListRenderItem<BookSummary>>(
    ({ item }) => <FavouriteBookCard book={item} onOpen={openBook} style={itemStyle} />,
    [openBook, itemStyle],
  );

  return (
    <FlatList
      key={numColumns}
      style={styles.list}
      data={favourites}
      numColumns={numColumns}
      keyExtractor={(book) => book.id}
      renderItem={renderItem}
      contentContainerStyle={contentContainerStyle}
      columnWrapperStyle={columnWrapperStyle}
      ListEmptyComponent={
        <EmptyState
          large
          icon="heart"
          title="No favourites yet"
          message="Tap the heart on any book to save it here."
          action={<PrimaryButton title="Browse books" icon="book-open" onPress={browseBooks} testID="browse-books" />}
        />
      }
      testID="favourites-list"
    />
  );
}
