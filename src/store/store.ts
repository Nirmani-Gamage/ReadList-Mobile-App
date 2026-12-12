import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';

import { authApi } from '../features/auth/authApi';
import authReducer from '../features/auth/authSlice';
import { booksApi } from '../features/books/booksApi';
import favouritesReducer from '../features/favourites/favouritesSlice';
import { listenerMiddleware } from './listeners';

export const store = configureStore({
  // Later phases add theme here.
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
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
