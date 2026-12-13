import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import { authApi } from '../features/auth/authApi';
import { saveToken } from '../features/auth/secureToken';
import { removeFavourite, setShelf, toggleFavourite } from '../features/favourites/favouritesSlice';
import { saveFavourites } from '../features/favourites/favouritesStorage';
import { clearRecent, recordView } from '../features/recent/recentSlice';
import { saveRecent } from '../features/recent/recentStorage';
import { setThemePreference, toggleDarkMode } from '../features/settings/themeSlice';
import { saveThemePreference } from '../features/settings/themeStorage';
import type { AppDispatch, RootState } from './store';

// Side effects (persistence) live here, never in reducers.
export const listenerMiddleware = createListenerMiddleware();

const startAppListening = listenerMiddleware.startListening.withTypes<RootState, AppDispatch>();

startAppListening({
  matcher: authApi.endpoints.login.matchFulfilled,
  effect: async (action) => {
    await saveToken(action.payload.accessToken);
  },
});

// Persist favourites after every change. hydrateFavourites is deliberately not
// matched, so loading from disk never triggers a write back.
startAppListening({
  matcher: isAnyOf(toggleFavourite, removeFavourite, setShelf),
  effect: async (_action, listenerApi) => {
    await saveFavourites(listenerApi.getState().favourites);
  },
});

// Persist recently viewed books. hydrateRecent is deliberately not matched. Logout
// doesn't clear them: like favourites, they belong to the device.
startAppListening({
  matcher: isAnyOf(recordView, clearRecent),
  effect: async (_action, listenerApi) => {
    await saveRecent(listenerApi.getState().recent.books);
  },
});

// Persist the theme choice. Reads the state after the reducer ran, so toggleDarkMode
// saves the resolved 'light' / 'dark'. hydrateTheme is deliberately not matched.
startAppListening({
  matcher: isAnyOf(setThemePreference, toggleDarkMode),
  effect: async (_action, listenerApi) => {
    await saveThemePreference(listenerApi.getState().theme.preference);
  },
});
