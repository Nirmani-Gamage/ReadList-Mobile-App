import AsyncStorage from '@react-native-async-storage/async-storage';

import { hydrateTheme, setThemePreference, toggleDarkMode } from '../../features/settings/themeSlice';
import { store } from '../store';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const THEME_KEY = 'readlist.theme.v1';

/** Listener effects are async; let them finish before asserting. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(async () => {
  store.dispatch(hydrateTheme('system'));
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
