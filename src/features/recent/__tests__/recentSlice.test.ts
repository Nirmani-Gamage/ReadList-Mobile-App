import type { BookSummary } from '../../books/types';
import reducer, {
  clearRecent,
  emptyRecentState,
  hydrateRecent,
  MAX_RECENT,
  recordView,
  selectRecentBooks,
  selectRecentIds,
  type RecentState,
} from '../recentSlice';

const book = (n: number, extra: Partial<BookSummary> = {}): BookSummary => ({
  id: `OL${n}W`,
  title: `Book ${n}`,
  author: 'Author',
  ...extra,
});

function apply(...actions: Parameters<typeof reducer>[1][]): RecentState {
  return actions.reduce(reducer, emptyRecentState);
}

const ids = (state: RecentState) => state.books.map((b) => b.id);

describe('recentSlice', () => {
  it('starts empty', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual({ books: [] });
  });

  it('adds views newest first', () => {
    expect(ids(apply(recordView(book(1)), recordView(book(2)), recordView(book(3))))).toEqual(['OL3W', 'OL2W', 'OL1W']);
  });

  it('moves a re-viewed book to the front without duplicating it, and updates its summary', () => {
    const state = apply(
      recordView(book(1)),
      recordView(book(2)),
      recordView(book(1, { author: 'Real Author', coverId: 42 })),
    );
    expect(ids(state)).toEqual(['OL1W', 'OL2W']);
    expect(state.books[0]).toEqual(book(1, { author: 'Real Author', coverId: 42 }));
  });

  it(`keeps at most ${MAX_RECENT}, dropping the oldest`, () => {
    const actions = Array.from({ length: MAX_RECENT + 3 }, (_, index) => recordView(book(index + 1)));
    const state = apply(...actions);
    expect(state.books).toHaveLength(MAX_RECENT);
    expect(state.books[0].id).toBe(`OL${MAX_RECENT + 3}W`);
    expect(ids(state)).not.toContain('OL1W');
    expect(ids(state)).not.toContain('OL3W');
  });

  it('clears everything', () => {
    expect(apply(recordView(book(1)), recordView(book(2)), clearRecent())).toEqual({ books: [] });
  });

  it('replaces the list on hydrate', () => {
    const stored = [book(7), book(8)];
    expect(reducer(apply(recordView(book(1))), hydrateRecent(stored))).toEqual({ books: stored });
  });

  it('selects the books, and a memoised set of ids', () => {
    const state = { recent: apply(recordView(book(1)), recordView(book(2))) };
    expect(selectRecentBooks(state)).toEqual([book(2), book(1)]);
    expect([...selectRecentIds(state)]).toEqual(['OL2W', 'OL1W']);
    expect(selectRecentIds(state)).toBe(selectRecentIds(state));
  });
});
