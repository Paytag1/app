import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, PayTagUser, MerchantConfig } from '../../types/auth.types';

const initialState: AuthState = {
  user: null,
  merchantConfig: null,
  isWalletCreated: false,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setUser: (state, action: PayloadAction<PayTagUser>) => {
      state.user = action.payload;
      state.error = null;
    },
    setMerchantConfig: (state, action: PayloadAction<MerchantConfig>) => {
      state.merchantConfig = action.payload;
    },
    setWalletCreated: (state, action: PayloadAction<boolean>) => {
      state.isWalletCreated = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.merchantConfig = null;
      state.isWalletCreated = false;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    updateUser: (state, action: PayloadAction<Partial<PayTagUser>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
});

export const { setLoading, setUser, setMerchantConfig, setWalletCreated, logout, setError, updateUser } = authSlice.actions;
export default authSlice.reducer;
