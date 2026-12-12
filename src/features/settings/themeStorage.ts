import AsyncStorage from '@react-native-async-storage/async-storage';

import { isThemePreference, type ThemePreference } from './themeSlice';

const STORAGE_KEY = 'readlist.theme.v1';

export async function saveThemePreference(preference: ThemePreference): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, preference);
}

/** Never throws: a missing or invalid value, or a storage error, gives 'system'. */
export async function loadThemePreference(): Promise<ThemePreference> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return isThemePreference(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}
