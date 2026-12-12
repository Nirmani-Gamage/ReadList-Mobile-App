import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { authApi, toAuthUser, type AuthUser } from './authApi';
import { clearToken, loadToken } from './secureToken';

export type AuthState = {
  token: string | null;
  user: AuthUser | null;
  restoring: boolean;
};

type Session = { token: string; user: AuthUser };

const initialState: AuthState = {
  token: null,
  user: null,
  restoring: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    tokenRestored(state, action: PayloadAction<string>) {
      state.token = action.payload;
    },
    sessionCleared(state) {
      state.token = null;
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.token = action.payload?.token ?? null;
        state.user = action.payload?.user ?? null;
        state.restoring = false;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.token = null;
        state.user = null;
        state.restoring = false;
      })
      .addMatcher(authApi.endpoints.login.matchFulfilled, (state, action) => {
        // The refresh token is deliberately not kept in state.
        state.token = action.payload.accessToken;
        state.user = toAuthUser(action.payload);
      });
  },
});

const { tokenRestored, sessionCleared } = authSlice.actions;

/** Runs on app launch: reads the token from SecureStore and validates it with /auth/me. */
export const restoreSession = createAsyncThunk<Session | null, void>(
  'auth/restoreSession',
  async (_, { dispatch }) => {
    const token = await loadToken();
    if (!token) {
      return null;
    }

    // Put the token in state first so prepareHeaders sends it to /auth/me.
    dispatch(tokenRestored(token));
    try {
      const user = await dispatch(
        authApi.endpoints.me.initiate(undefined, { forceRefetch: true, subscribe: false }),
      ).unwrap();
      return { token, user };
    } catch {
      await clearToken();
      return null;
    }
  },
);

// Logout clears only the session. Favourites are deliberately kept: they are
// stored per device (AsyncStorage), not per account, because DummyJSON has no
// server-side favourites to sync with.
export const logout = createAsyncThunk<void, void>('auth/logout', async (_, { dispatch }) => {
  try {
    await clearToken();
  } finally {
    dispatch(sessionCleared());
    dispatch(authApi.util.resetApiState());
  }
});

export default authSlice.reducer;
