import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "./authApi";

type AuthState = { user: User | null; ready: boolean };

const initialState: AuthState = { user: null, ready: false };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.ready = true;
    },
    markReady: (state) => { state.ready = true; },
    clearCredentials: (state) => {
      state.user = null;
      state.ready = true;
    },
  },
});

export const { setUser, clearCredentials, markReady } = authSlice.actions;
export default authSlice.reducer;
