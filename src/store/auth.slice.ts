import {
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  AuthUser,
  LoginResponse,
} from "../types/auth.types";

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
  isInitialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<LoginResponse>,
    ) {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
      state.isInitialized = true;
    },
    clearCredentials(state) {
      state.accessToken = null;
      state.user = null;
      state.isInitialized = true;
    },
    setAuthInitialized(state) {
      state.isInitialized = true;
    },
    setRestoredSession(
      state,
      action: PayloadAction<LoginResponse>,
    ) {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
      state.isInitialized = true;
    },
    setAccessToken(
  state,
  action: PayloadAction<string>,
) {
  state.accessToken = action.payload;
},
  },
});

export const {
  clearCredentials,
  setAccessToken,
  setAuthInitialized,
  setCredentials,
  setRestoredSession,
} = authSlice.actions;

export default authSlice.reducer;