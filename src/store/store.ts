import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';

import appReducer from './appSlice';

export const store = configureStore({
  // Later phases add auth, favourites, theme and the RTK Query API reducers here.
  reducer: {
    app: appReducer,
  },
});

// Enables RTK Query refetchOnFocus / refetchOnReconnect behaviour.
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
