import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { FeatherIconName } from '../../components/icons';
import type { BookId, BookSummary } from '../books/types';

/** Reading shelves, in display order. Every favourite is on exactly one shelf. */
export const SHELVES = [
  { id: 'want', label: 'Want to read', icon: 'bookmark' },
  { id: 'reading', label: 'Reading', icon: 'book-open' },
  { id: 'finished', label: 'Finished', icon: 'check-circle' },
] as const satisfies readonly { id: string; label: string; icon: FeatherIconName }[];

export type Shelf = (typeof SHELVES)[number]['id'];
export type ShelfInfo = (typeof SHELVES)[number];
export type ShelfFilter = Shelf | 'all';

/** Shelf of a new favourite, and of favourites saved before shelves existed. */
export const DEFAULT_SHELF: Shelf = 'want';

export function isShelf(value: unknown): value is Shelf {
  return SHELVES.some((shelf) => shelf.id === value);
}

export function getShelfInfo(shelf: Shelf): ShelfInfo {
  return SHELVES.find((info) => info.id === shelf) ?? SHELVES[0];
}

/**
 * byId gives O(1) "is favourite" checks; order keeps newest first; shelfById has an
 * entry for every favourite and none for anything else.
 * Favourites are stored per device, not per account, so logout keeps them.
 */
export type FavouritesState = {
  byId: Record<BookId, BookSummary>;
  order: BookId[];
  shelfById: Record<BookId, Shelf>;
};

/** Selectors only need the favourites branch, which keeps them easy to unit-test. */
type StateWithFavourites = { favourites: FavouritesState };

export const emptyFavouritesState: FavouritesState = { byId: {}, order: [], shelfById: {} };

function addFavourite(state: FavouritesState, book: BookSummary, shelf: Shelf) {
  state.byId[book.id] = book;
  state.order = [book.id, ...state.order.filter((id) => id !== book.id)];
  state.shelfById[book.id] = shelf;
}

function deleteFavourite(state: FavouritesState, id: BookId) {
  delete state.byId[id];
  delete state.shelfById[id];
  state.order = state.order.filter((orderId) => orderId !== id);
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: emptyFavouritesState,
  reducers: {
    toggleFavourite(state, action: PayloadAction<BookSummary>) {
      const book = action.payload;
      if (state.byId[book.id]) {
        deleteFavourite(state, book.id);
      } else {
        addFavourite(state, book, DEFAULT_SHELF);
      }
    },
    removeFavourite(state, action: PayloadAction<BookId>) {
      deleteFavourite(state, action.payload);
    },
    /** Moves a favourite to a shelf; a book that isn't a favourite yet is added (newest first). */
    setShelf(state, action: PayloadAction<{ book: BookSummary; shelf: Shelf }>) {
      const { book, shelf } = action.payload;
      if (state.byId[book.id]) {
        state.shelfById[book.id] = shelf;
      } else {
        addFavourite(state, book, shelf);
      }
    },
    hydrateFavourites(_state, action: PayloadAction<FavouritesState>) {
      return action.payload;
    },
  },
});

export const { toggleFavourite, removeFavourite, setShelf, hydrateFavourites } = favouritesSlice.actions;
export default favouritesSlice.reducer;

const selectById = (state: StateWithFavourites) => state.favourites.byId;
const selectOrder = (state: StateWithFavourites) => state.favourites.order;
const selectShelfById = (state: StateWithFavourites) => state.favourites.shelfById;

export const selectFavouriteList = createSelector([selectById, selectOrder], (byId, order) =>
  order.map((id) => byId[id]).filter((book): book is BookSummary => book !== undefined),
);

export const selectIsFavourite = (state: StateWithFavourites, id: BookId): boolean =>
  state.favourites.byId[id] !== undefined;

export const selectFavouriteCount = (state: StateWithFavourites): number => state.favourites.order.length;

/** The book's shelf, or undefined if it isn't a favourite. */
export const selectShelf = (state: StateWithFavourites, id: BookId): Shelf | undefined =>
  state.favourites.byId[id] ? (state.favourites.shelfById[id] ?? DEFAULT_SHELF) : undefined;

/** Favourites on one shelf (or all), newest first. Memoised per filter. */
export const selectFavouritesByShelf = createSelector(
  [selectFavouriteList, selectShelfById, (_state: StateWithFavourites, filter: ShelfFilter) => filter],
  (list, shelfById, filter) =>
    filter === 'all' ? list : list.filter((book) => (shelfById[book.id] ?? DEFAULT_SHELF) === filter),
);

export type ShelfCounts = Record<ShelfFilter, number>;

export const selectShelfCounts = createSelector([selectOrder, selectShelfById], (order, shelfById): ShelfCounts => {
  const counts: ShelfCounts = { all: order.length, want: 0, reading: 0, finished: 0 };
  for (const id of order) {
    counts[shelfById[id] ?? DEFAULT_SHELF] += 1;
  }
  return counts;
});
