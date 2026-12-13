import { memo, useCallback, useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { BookCard } from '../../books/components/BookCard';
import type { BookId, BookSummary } from '../../books/types';
import { selectIsFavourite, selectShelf, toggleFavourite } from '../favouritesSlice';
import { ShelfBadge } from './ShelfBadge';

type FavouriteBookCardProps = {
  book: BookSummary;
  onOpen: (id: BookId) => void;
  /** Shows the shelf badge under the author (Favourites tab only). */
  showShelf?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * BookCard connected to the favourites slice. Each card subscribes to its own
 * "is favourite" flag, so toggling one heart re-renders only that card.
 */
function FavouriteBookCardComponent({ book, onOpen, showShelf = false, style }: FavouriteBookCardProps) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector((state) => selectIsFavourite(state, book.id));
  const shelf = useAppSelector((state) => (showShelf ? selectShelf(state, book.id) : undefined));
  const footer = useMemo(
    () => (shelf ? <ShelfBadge shelf={shelf} testID={`shelf-badge-${book.id}`} /> : undefined),
    [shelf, book.id],
  );

  const onPress = useCallback(() => onOpen(book.id), [onOpen, book.id]);
  const onToggleFavourite = useCallback(() => {
    dispatch(toggleFavourite(book));
  }, [dispatch, book]);

  return (
    <BookCard
      book={book}
      onPress={onPress}
      isFavourite={isFavourite}
      onToggleFavourite={onToggleFavourite}
      footer={footer}
      style={style}
    />
  );
}

export const FavouriteBookCard = memo(FavouriteBookCardComponent);
