import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';

import { PrimaryButton } from '../../../components/PrimaryButton';
import { EmptyState } from '../../../components/ScreenState';
import { useListColumns } from '../../../hooks/useListColumns';
import type { FavouritesScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import type { BookId, BookSummary } from '../../books/types';
import { FavouriteBookCard } from '../components/FavouriteBookCard';
import { ShelfFilterBar } from '../components/ShelfFilterBar';
import { getShelfInfo, selectFavouriteCount, selectFavouritesByShelf, type ShelfFilter } from '../favouritesSlice';

export function FavouritesScreen({ navigation }: FavouritesScreenProps<'FavouriteList'>) {
  const theme = useAppTheme();
  const [filter, setFilter] = useState<ShelfFilter>('all');
  const favourites = useAppSelector((state) => selectFavouritesByShelf(state, filter));
  const totalCount = useAppSelector(selectFavouriteCount);
  const { numColumns, contentContainerStyle, columnWrapperStyle, itemStyle } = useListColumns();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        screen: { flex: 1, backgroundColor: theme.colors.background },
        list: { flex: 1 },
      }),
    [theme],
  );

  // Stays inside the Favourites stack, so back returns here.
  const openBook = useCallback((id: BookId) => navigation.navigate('BookDetails', { id }), [navigation]);

  const browseBooks = useCallback(() => navigation.navigate('HomeTab', { screen: 'BookList' }), [navigation]);

  // The heart on each card toggles, which removes the book from this list.
  const renderItem = useCallback<ListRenderItem<BookSummary>>(
    ({ item }) => <FavouriteBookCard book={item} onOpen={openBook} showShelf style={itemStyle} />,
    [openBook, itemStyle],
  );

  let empty;
  if (totalCount === 0) {
    empty = (
      <EmptyState
        large
        icon="heart"
        title="No favourites yet"
        message="Tap the heart on any book to save it here."
        action={<PrimaryButton title="Browse books" icon="book-open" onPress={browseBooks} testID="browse-books" />}
      />
    );
  } else if (filter !== 'all') {
    const { label, icon } = getShelfInfo(filter);
    empty = (
      <EmptyState icon={icon} title={`Nothing in ${label} yet`} message="Choose a shelf on a book's page to add it here." />
    );
  }

  return (
    <View style={styles.screen}>
      {/* The filters only make sense once there is something to filter. */}
      {totalCount > 0 ? <ShelfFilterBar selected={filter} onSelect={setFilter} /> : null}
      <FlatList
        key={numColumns}
        style={styles.list}
        data={favourites}
        numColumns={numColumns}
        keyExtractor={(book) => book.id}
        renderItem={renderItem}
        contentContainerStyle={contentContainerStyle}
        columnWrapperStyle={columnWrapperStyle}
        ListEmptyComponent={empty}
        testID="favourites-list"
      />
    </View>
  );
}
