import AsyncStorage from '@react-native-async-storage/async-storage';

import type { BookSummary } from '../../books/types';
import { MAX_RECENT } from '../recentSlice';
import { loadRecent, saveRecent } from '../recentStorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const STORAGE_KEY = 'readlist.recent.v1';

const books: BookSummary[] = [
  { id: 'OL893414W', title: 'Dune', author: 'Frank Herbert', coverId: 11481354, firstPublishYear: 1965 },
  { id: 'OL66554W', title: 'Pride and Prejudice', author: 'Jane Austen' },
];

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('recentStorage', () => {
  it('round-trips through save and load under the versioned key', async () => {
    await saveRecent(books);
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(books));
    await expect(loadRecent()).resolves.toEqual(books);
  });

  it('returns [] when nothing is stored', async () => {
    await expect(loadRecent()).resolves.toEqual([]);
  });

  it('returns [] for invalid JSON', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '[{oops');
    await expect(loadRecent()).resolves.toEqual([]);
  });

  it.each([
    ['an object', { books }],
    ['a string', 'OL1W'],
    ['a number', 7],
    ['null', null],
  ])('returns [] for the wrong shape (%s)', async (_label, value) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    await expect(loadRecent()).resolves.toEqual([]);
  });

  it('drops invalid items but keeps the valid ones', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([books[0], { id: 'OL1W', author: 'No title' }, 'OL2W', { id: '', title: 'x', author: 'y' }, books[1]]),
    );
    await expect(loadRecent()).resolves.toEqual(books);
  });

  it('removes duplicates, keeping the first (newest)', async () => {
    const older = { ...books[0], title: 'Dune (older entry)' };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([books[0], books[1], older]));
    await expect(loadRecent()).resolves.toEqual(books);
  });

  it(`caps the list at ${MAX_RECENT}`, async () => {
    const many = Array.from({ length: MAX_RECENT + 5 }, (_, index) => ({
      id: `OL${index + 1}W`,
      title: `Book ${index + 1}`,
      author: 'A',
    }));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(many));
    const loaded = await loadRecent();
    expect(loaded).toHaveLength(MAX_RECENT);
    expect(loaded[0].id).toBe('OL1W');
  });

  it('returns [] if AsyncStorage throws', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk error'));
    await expect(loadRecent()).resolves.toEqual([]);
  });
});
