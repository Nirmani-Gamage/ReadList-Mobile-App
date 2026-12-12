import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import { authApi } from '../features/auth/authApi';
import { saveToken } from '../features/auth/secureToken';
import { removeFavourite, toggleFavourite } from '../features/favourites/favouritesSlice';
import { saveFavourites } from '../features/favourites/favouritesStorage';
import type { AppDispatch, RootState } from './store';

// Side effects (persistence) live here, never in reducers.
// Later phases add theme persistence to this file.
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
  matcher: isAnyOf(toggleFavourite, removeFavourite),
  effect: async (_action, listenerApi) => {
    await saveFavourites(listenerApi.getState().favourites);
  },
});
