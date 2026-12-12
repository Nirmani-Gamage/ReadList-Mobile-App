import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { BookId, BookSummary } from '../books/types';

/**
 * byId gives O(1) "is favourite" checks; order keeps newest first.
 * Favourites are stored per device, not per account, so logout keeps them.
 */
export type FavouritesState = {
  byId: Record<BookId, BookSummary>;
  order: BookId[];
};

/** Selectors only need the favourites branch, which keeps them easy to unit-test. */
type StateWithFavourites = { favourites: FavouritesState };

export const emptyFavouritesState: FavouritesState = { byId: {}, order: [] };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: emptyFavouritesState,
  reducers: {
    toggleFavourite(state, action: PayloadAction<BookSummary>) {
      const book = action.payload;
      const exists = Boolean(state.byId[book.id]);
      state.order = state.order.filter((id) => id !== book.id);
      if (exists) {
        delete state.byId[book.id];
      } else {
        state.byId[book.id] = book;
        state.order.unshift(book.id);
      }
    },
    removeFavourite(state, action: PayloadAction<BookId>) {
      delete state.byId[action.payload];
      state.order = state.order.filter((id) => id !== action.payload);
    },
    hydrateFavourites(_state, action: PayloadAction<FavouritesState>) {
      return action.payload;
    },
  },
});

export const { toggleFavourite, removeFavourite, hydrateFavourites } = favouritesSlice.actions;
export default favouritesSlice.reducer;

const selectById = (state: StateWithFavourites) => state.favourites.byId;
const selectOrder = (state: StateWithFavourites) => state.favourites.order;

export const selectFavouriteList = createSelector([selectById, selectOrder], (byId, order) =>
  order.map((id) => byId[id]).filter((book): book is BookSummary => book !== undefined),
);

export const selectIsFavourite = (state: StateWithFavourites, id: BookId): boolean =>
  state.favourites.byId[id] !== undefined;

export const selectFavouriteCount = (state: StateWithFavourites): number => state.favourites.order.length;
