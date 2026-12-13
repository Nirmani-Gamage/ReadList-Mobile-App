import AsyncStorage from '@react-native-async-storage/async-storage';

import type { BookSummary } from '../../features/books/types';
import { emptyFavouritesState, hydrateFavourites, setShelf } from '../../features/favourites/favouritesSlice';
import { clearRecent, hydrateRecent, recordView } from '../../features/recent/recentSlice';
import { hydrateTheme, setThemePreference, toggleDarkMode } from '../../features/settings/themeSlice';
import { store } from '../store';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const THEME_KEY = 'readlist.theme.v1';
const FAVOURITES_KEY = 'readlist.favourites.v1';
const RECENT_KEY = 'readlist.recent.v1';

/** Listener effects are async; let them finish before asserting. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(async () => {
  store.dispatch(hydrateTheme('system'));
  store.dispatch(hydrateFavourites(emptyFavouritesState));
  store.dispatch(hydrateRecent([]));
  await flush();
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe('theme persistence listener', () => {
  it('does not save when hydrating from disk', async () => {
    store.dispatch(hydrateTheme('dark'));
    await flush();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it('saves the chosen preference', async () => {
    store.dispatch(setThemePreference('light'));
    await flush();
    expect(await AsyncStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('saves the resolved preference after a toggle', async () => {
    store.dispatch(toggleDarkMode({ systemIsDark: false }));
    await flush();
    expect(store.getState().theme.preference).toBe('dark');
    expect(await AsyncStorage.getItem(THEME_KEY)).toBe('dark');
  });
});

describe('favourites persistence listener', () => {
  const dune: BookSummary = { id: 'OL893414W', title: 'Dune', author: 'Frank Herbert' };

  it('does not save when hydrating from disk', async () => {
    store.dispatch(hydrateFavourites({ byId: { [dune.id]: dune }, order: [dune.id], shelfById: { [dune.id]: 'want' } }));
    await flush();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it('saves after setShelf, including the shelf', async () => {
    store.dispatch(setShelf({ book: dune, shelf: 'reading' }));
    await flush();
    const saved: unknown = JSON.parse((await AsyncStorage.getItem(FAVOURITES_KEY)) ?? 'null');
    expect(saved).toEqual({ byId: { [dune.id]: dune }, order: [dune.id], shelfById: { [dune.id]: 'reading' } });
  });
});

describe('recently viewed persistence listener', () => {
  const dune: BookSummary = { id: 'OL893414W', title: 'Dune', author: 'Frank Herbert' };
  const emma: BookSummary = { id: 'OL66562W', title: 'Emma', author: 'Jane Austen' };

  it('does not save when hydrating from disk', async () => {
    store.dispatch(hydrateRecent([dune]));
    await flush();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it('saves after recordView, newest first', async () => {
    store.dispatch(recordView(dune));
    store.dispatch(recordView(emma));
    await flush();
    expect(JSON.parse((await AsyncStorage.getItem(RECENT_KEY)) ?? 'null')).toEqual([emma, dune]);
  });

  it('saves an empty list after clearRecent', async () => {
    store.dispatch(recordView(dune));
    store.dispatch(clearRecent());
    await flush();
    expect(await AsyncStorage.getItem(RECENT_KEY)).toBe('[]');
  });
});
