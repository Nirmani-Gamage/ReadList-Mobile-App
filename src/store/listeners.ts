import { createListenerMiddleware } from '@reduxjs/toolkit';

import { authApi } from '../features/auth/authApi';
import { saveToken } from '../features/auth/secureToken';

// Side effects (persistence) live here, never in reducers.
// Later phases add favourites and theme persistence to this file.
export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  matcher: authApi.endpoints.login.matchFulfilled,
  effect: async (action) => {
    await saveToken(action.payload.accessToken);
  },
});
