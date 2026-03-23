import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TokenSymbol } from '../../types/blockchain.types';

interface SettingsState {
  theme: 'light' | 'dark' | 'system';
  biometricsEnabled: boolean;
  currency: 'USD';
  language: string;
  notificationsEnabled: boolean;
  hasOnboarded: boolean;
  // Merchant-specific settings (also stored in authSlice.merchantConfig)
  desiredToken: TokenSymbol;
  slippageBps: number;
  invoiceExpirySeconds: number;
}

const initialState: SettingsState = {
  theme: 'system',
  biometricsEnabled: false,
  currency: 'USD',
  language: 'en',
  notificationsEnabled: true,
  hasOnboarded: false,
  desiredToken: 'USDC',
  slippageBps: 100,          // 1%
  invoiceExpirySeconds: 60,  // 1 minute
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'system'>) => {
      state.theme = action.payload;
    },
    setBiometricsEnabled: (state, action: PayloadAction<boolean>) => {
      state.biometricsEnabled = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },
    setNotificationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.notificationsEnabled = action.payload;
    },
    setOnboarded: (state) => {
      state.hasOnboarded = true;
    },
    setDesiredToken: (state, action: PayloadAction<TokenSymbol>) => {
      state.desiredToken = action.payload;
    },
    setSlippageBps: (state, action: PayloadAction<number>) => {
      state.slippageBps = action.payload;
    },
    setInvoiceExpirySeconds: (state, action: PayloadAction<number>) => {
      state.invoiceExpirySeconds = action.payload;
    },
  },
});

export const {
  setTheme, setBiometricsEnabled, setLanguage,
  setNotificationsEnabled, setOnboarded,
  setDesiredToken, setSlippageBps, setInvoiceExpirySeconds,
} = settingsSlice.actions;

export default settingsSlice.reducer;
