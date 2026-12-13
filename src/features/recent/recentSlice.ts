import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { BookId, BookSummary } from '../books/types';

export const MAX_RECENT = 10;

/** Recently opened books, newest first. Stored per device, so logout keeps them. */
export type RecentState = { books: BookSummary[] };

type StateWithRecent = { recent: RecentState };

export const emptyRecentState: RecentState = { books: [] };

const recentSlice = createSlice({
  name: 'recent',
  initialState: emptyRecentState,
  reducers: {
    /** Moves the book to the front (with its latest summary), without duplicates, capped at MAX_RECENT. */
    recordView(state, action: PayloadAction<BookSummary>) {
      const book = action.payload;
      state.books = [book, ...state.books.filter((recent) => recent.id !== book.id)].slice(0, MAX_RECENT);
    },
    clearRecent(state) {
      state.books = [];
    },
    hydrateRecent(state, action: PayloadAction<BookSummary[]>) {
      state.books = action.payload;
    },
  },
});

export const { recordView, clearRecent, hydrateRecent } = recentSlice.actions;
export default recentSlice.reducer;

export const selectRecentBooks = (state: StateWithRecent): BookSummary[] => state.recent.books;

export const selectRecentIds = createSelector(
  [selectRecentBooks],
  (books): ReadonlySet<BookId> => new Set(books.map((book) => book.id)),
);
