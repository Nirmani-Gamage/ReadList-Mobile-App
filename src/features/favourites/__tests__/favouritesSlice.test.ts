import type { BookSummary } from '../../books/types';
import reducer, {
  emptyFavouritesState,
  hydrateFavourites,
  removeFavourite,
  selectFavouriteCount,
  selectFavouriteList,
  selectIsFavourite,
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
    expect(reducer(undefined, { type: 'unknown' })).toEqual({ byId: {}, order: [] });
  });

  it('adds a book on the first toggle and removes it on the second', () => {
    const added = apply(toggleFavourite(fox));
    expect(added.byId[fox.id]).toEqual(fox);
    expect(added.order).toEqual([fox.id]);

    const removed = reducer(added, toggleFavourite(fox));
    expect(removed).toEqual({ byId: {}, order: [] });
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
    const stored: FavouritesState = { byId: { [pride.id]: pride, [dune.id]: dune }, order: [dune.id, pride.id] };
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
