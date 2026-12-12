import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadThemePreference, saveThemePreference } from '../themeStorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const STORAGE_KEY = 'readlist.theme.v1';

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('themeStorage', () => {
  it.each(['dark', 'light', 'system'] as const)('round-trips %p', async (preference) => {
    await saveThemePreference(preference);
    await expect(loadThemePreference()).resolves.toBe(preference);
  });

  it('writes under the versioned key', async () => {
    await saveThemePreference('dark');
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBe('dark');
  });

  it("returns 'system' when nothing is stored", async () => {
    await expect(loadThemePreference()).resolves.toBe('system');
  });

  it.each(['purple', '', '"dark"', 'DARK'])("returns 'system' for the invalid value %p", async (value) => {
    await AsyncStorage.setItem(STORAGE_KEY, value);
    await expect(loadThemePreference()).resolves.toBe('system');
  });

  it("returns 'system' if AsyncStorage throws", async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk error'));
    await expect(loadThemePreference()).resolves.toBe('system');
  });
});
