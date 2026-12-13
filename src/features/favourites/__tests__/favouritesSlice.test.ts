import type { BookSummary } from '../../books/types';
import reducer, {
  emptyFavouritesState,
  hydrateFavourites,
  removeFavourite,
  getShelfInfo,
  isShelf,
  selectFavouriteCount,
  selectFavouriteList,
  selectFavouritesByShelf,
  selectIsFavourite,
  selectShelf,
  selectShelfCounts,
  setShelf,
  SHELVES,
  toggleFavourite,
  type FavouritesState,
} from '../favouritesSlice';

const fox: BookSummary = { id: 'OL45804W', title: 'Fantastic Mr Fox', author: 'Roald Dahl', coverId: 6498519 };
const pride: BookSummary = { id: 'OL66554W', title: 'Pride and Prejudice', author: 'Jane Austen', firstPublishYear: 1813 };
const dune: BookSummary = { id: 'OL893415W', title: 'Dune', author: 'Frank Herbert' };

function root(favourites: FavouritesState) {
  return { favourites };
}

function apply(...actions: Parameters<typeof reducer>[1][]): FavouritesState {
  return actions.reduce(reducer, emptyFavouritesState);
}

describe('favouritesSlice reducer', () => {
  it('starts empty', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual({ byId: {}, order: [], shelfById: {} });
  });

  it('adds a book on the first toggle and removes it on the second', () => {
    const added = apply(toggleFavourite(fox));
    expect(added.byId[fox.id]).toEqual(fox);
    expect(added.order).toEqual([fox.id]);

    const removed = reducer(added, toggleFavourite(fox));
    expect(removed).toEqual({ byId: {}, order: [], shelfById: {} });
  });

  it('puts the newest favourite first', () => {
    const state = apply(toggleFavourite(fox), toggleFavourite(pride), toggleFavourite(dune));
    expect(state.order).toEqual([dune.id, pride.id, fox.id]);
  });

  it('never creates duplicates', () => {
    const state = apply(toggleFavourite(fox), toggleFavourite(pride), toggleFavourite(fox), toggleFavourite(fox));
    expect(state.order).toEqual([fox.id, pride.id]);
    expect(new Set(state.order).size).toBe(state.order.length);
    expect(Object.keys(state.byId).sort()).toEqual([fox.id, pride.id].sort());
  });

  it('removes a favourite by id', () => {
    const state = apply(toggleFavourite(fox), toggleFavourite(pride), removeFavourite(fox.id));
    expect(state.order).toEqual([pride.id]);
    expect(state.byId[fox.id]).toBeUndefined();
  });

  it('ignores removing an id that is not a favourite', () => {
    const before = apply(toggleFavourite(fox));
    expect(reducer(before, removeFavourite('OL1W'))).toEqual(before);
  });

  it('replaces the whole state on hydrate', () => {
    const current = apply(toggleFavourite(fox));
    const stored: FavouritesState = {
      byId: { [pride.id]: pride, [dune.id]: dune },
      order: [dune.id, pride.id],
      shelfById: { [pride.id]: 'finished', [dune.id]: 'reading' },
    };
    expect(reducer(current, hydrateFavourites(stored))).toEqual(stored);
  });
});

describe('favourites selectors', () => {
  const state = root(apply(toggleFavourite(fox), toggleFavourite(pride)));

  it('selectIsFavourite reports membership', () => {
    expect(selectIsFavourite(state, fox.id)).toBe(true);
    expect(selectIsFavourite(state, dune.id)).toBe(false);
  });

  it('selectFavouriteList returns books newest first', () => {
    expect(selectFavouriteList(state)).toEqual([pride, fox]);
  });

  it('selectFavouriteList is memoised', () => {
    expect(selectFavouriteList(state)).toBe(selectFavouriteList(state));
  });

  it('selectFavouriteCount counts favourites', () => {
    expect(selectFavouriteCount(state)).toBe(2);
    expect(selectFavouriteCount(root(emptyFavouritesState))).toBe(0);
  });
});

describe('reading shelves', () => {
  it('lists the three shelves with labels and icons', () => {
    expect(SHELVES.map(({ id, label, icon }) => [id, label, icon])).toEqual([
      ['want', 'Want to read', 'bookmark'],
      ['reading', 'Reading', 'book-open'],
      ['finished', 'Finished', 'check-circle'],
    ]);
    expect(getShelfInfo('reading').label).toBe('Reading');
    expect(isShelf('finished')).toBe(true);
    expect(isShelf('read')).toBe(false);
    expect(isShelf(undefined)).toBe(false);
  });

  it('puts a new favourite on "want"', () => {
    expect(apply(toggleFavourite(fox)).shelfById).toEqual({ [fox.id]: 'want' });
  });

  it('setShelf moves a favourite without changing its position', () => {
    const state = apply(toggleFavourite(fox), toggleFavourite(pride), setShelf({ book: fox, shelf: 'reading' }));
    expect(state.shelfById[fox.id]).toBe('reading');
    expect(state.order).toEqual([pride.id, fox.id]);
  });

  it('setShelf on a book that is not a favourite adds it, newest first', () => {
    const state = apply(toggleFavourite(fox), setShelf({ book: dune, shelf: 'finished' }));
    expect(state.byId[dune.id]).toEqual(dune);
    expect(state.order).toEqual([dune.id, fox.id]);
    expect(state.shelfById[dune.id]).toBe('finished');
  });

  it('unfavouriting clears the shelf, and favouriting again starts on "want"', () => {
    const removed = apply(setShelf({ book: fox, shelf: 'finished' }), toggleFavourite(fox));
    expect(removed.shelfById).toEqual({});
    expect(reducer(removed, toggleFavourite(fox)).shelfById[fox.id]).toBe('want');
  });

  it('removeFavourite clears the shelf', () => {
    const state = apply(setShelf({ book: fox, shelf: 'reading' }), removeFavourite(fox.id));
    expect(state.shelfById).toEqual({});
  });

  describe('selectors', () => {
    const state = root(
      apply(
        toggleFavourite(fox),
        setShelf({ book: pride, shelf: 'reading' }),
        toggleFavourite(dune),
        setShelf({ book: fox, shelf: 'reading' }),
      ),
    );

    it('selectShelf returns the shelf, or undefined for a non-favourite', () => {
      expect(selectShelf(state, fox.id)).toBe('reading');
      expect(selectShelf(state, dune.id)).toBe('want');
      expect(selectShelf(state, 'OL1W')).toBeUndefined();
    });

    it('selectFavouritesByShelf filters and keeps newest-first order', () => {
      expect(selectFavouritesByShelf(state, 'all')).toEqual([dune, pride, fox]);
      expect(selectFavouritesByShelf(state, 'reading')).toEqual([pride, fox]);
      expect(selectFavouritesByShelf(state, 'want')).toEqual([dune]);
      expect(selectFavouritesByShelf(state, 'finished')).toEqual([]);
    });

    it('selectFavouritesByShelf is memoised per filter', () => {
      expect(selectFavouritesByShelf(state, 'reading')).toBe(selectFavouritesByShelf(state, 'reading'));
    });

    it('selectShelfCounts counts every shelf and the total', () => {
      expect(selectShelfCounts(state)).toEqual({ all: 3, want: 1, reading: 2, finished: 0 });
      expect(selectShelfCounts(state)).toBe(selectShelfCounts(state));
      expect(selectShelfCounts(root(emptyFavouritesState))).toEqual({ all: 0, want: 0, reading: 0, finished: 0 });
    });
  });
});
