import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';

import { authApi } from '../features/auth/authApi';
import authReducer from '../features/auth/authSlice';
import { booksApi } from '../features/books/booksApi';
import favouritesReducer from '../features/favourites/favouritesSlice';
import recentReducer from '../features/recent/recentSlice';
import themeReducer from '../features/settings/themeSlice';
import { listenerMiddleware } from './listeners';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    recent: recentReducer,
    theme: themeReducer,
    [authApi.reducerPath]: authApi.reducer,
    [booksApi.reducerPath]: booksApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(listenerMiddleware.middleware)
      .concat(authApi.middleware, booksApi.middleware),
});

// Enables RTK Query refetchOnFocus / refetchOnReconnect behaviour.
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
