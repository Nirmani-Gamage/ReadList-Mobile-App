import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

/** 'system' follows the phone's light/dark setting until the user picks one. */
export type ThemeState = {
  preference: ThemePreference;
};

type StateWithTheme = { theme: ThemeState };

const initialState: ThemeState = { preference: 'system' };

/** Single source of truth for "is dark shown?", used by the reducer and useAppTheme. */
export function resolveIsDark(preference: ThemePreference, systemIsDark: boolean): boolean {
  return preference === 'dark' || (preference === 'system' && systemIsDark);
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && (THEME_PREFERENCES as readonly string[]).includes(value);
}

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemePreference(state, action: PayloadAction<ThemePreference>) {
      state.preference = action.payload;
    },
    /** Switches to the opposite of what is shown now. The system scheme comes in the payload so this stays pure. */
    toggleDarkMode(state, action: PayloadAction<{ systemIsDark: boolean }>) {
      state.preference = resolveIsDark(state.preference, action.payload.systemIsDark) ? 'light' : 'dark';
    },
    hydrateTheme(state, action: PayloadAction<ThemePreference>) {
      state.preference = action.payload;
    },
  },
});

export const { setThemePreference, toggleDarkMode, hydrateTheme } = themeSlice.actions;
export default themeSlice.reducer;

export const selectThemePreference = (state: StateWithTheme): ThemePreference => state.theme.preference;
