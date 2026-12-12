import AsyncStorage from '@react-native-async-storage/async-storage';

import type { FavouritesState } from '../favouritesSlice';
import { loadFavourites, saveFavourites } from '../favouritesStorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const STORAGE_KEY = 'readlist.favourites.v1';
const EMPTY: FavouritesState = { byId: {}, order: [] };

const stored: FavouritesState = {
  byId: {
    OL45804W: { id: 'OL45804W', title: 'Fantastic Mr Fox', author: 'Roald Dahl', coverId: 6498519 },
    OL66554W: { id: 'OL66554W', title: 'Pride and Prejudice', author: 'Jane Austen', firstPublishYear: 1813 },
  },
  order: ['OL66554W', 'OL45804W'],
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('favouritesStorage', () => {
  it('round-trips through save and load', async () => {
    await saveFavourites(stored);
    await expect(loadFavourites()).resolves.toEqual(stored);
  });

  it('writes under the versioned key', async () => {
    await saveFavourites(stored);
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(stored));
  });

  it('returns the empty state when nothing is stored', async () => {
    await expect(loadFavourites()).resolves.toEqual(EMPTY);
  });

  it('returns the empty state for invalid JSON', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{not json');
    await expect(loadFavourites()).resolves.toEqual(EMPTY);
  });

  it.each([
    ['a number', 42],
    ['an array', []],
    ['missing order', { byId: {} }],
    ['order not an array', { byId: {}, order: 'OL1W' }],
    ['a book without a title', { byId: { OL1W: { id: 'OL1W', author: 'X' } }, order: ['OL1W'] }],
  ])('returns the empty state for the wrong shape (%s)', async (_label, value) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    await expect(loadFavourites()).resolves.toEqual(EMPTY);
  });

  it('drops ids in order that are missing from byId', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, order: ['OL1W', ...stored.order] }));
    await expect(loadFavourites()).resolves.toEqual(stored);
  });

  it('drops duplicate ids and books that are not in order', async () => {
    const extraBook = { id: 'OL2W', title: 'Hidden', author: 'Nobody' };
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        byId: { ...stored.byId, OL2W: extraBook },
        order: ['OL66554W', 'OL66554W', 'OL45804W'],
      }),
    );
    await expect(loadFavourites()).resolves.toEqual(stored);
  });

  it('returns the empty state if AsyncStorage throws', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk error'));
    await expect(loadFavourites()).resolves.toEqual(EMPTY);
  });
});
