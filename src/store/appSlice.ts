import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type AppState = {
  ready: boolean;
};

const initialState: AppState = {
  ready: false,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setReady(state, action: PayloadAction<boolean>) {
      state.ready = action.payload;
    },
  },
});

export const { setReady } = appSlice.actions;
export default appSlice.reducer;
