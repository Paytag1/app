import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WalletState, TokenSymbol } from '../../types/blockchain.types';

const initialState: WalletState = {
  accountId: null,
  evmAddress: null,
  publicKey: null,
  balances: { HBAR: '0', USDC: '0', USDT: '0', SAUCE: '0' },
  associatedTokens: ['HBAR'],  // HBAR is always "associated"
  isLoading: false,
  error: null,
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setWallet: (state, action: PayloadAction<{
      accountId: string;
      evmAddress: string;
      publicKey: string;
    }>) => {
      state.accountId = action.payload.accountId;
      state.evmAddress = action.payload.evmAddress;
      state.publicKey = action.payload.publicKey;
      state.error = null;
    },
    setBalances: (state, action: PayloadAction<Record<TokenSymbol, string>>) => {
      state.balances = action.payload;
    },
    updateBalance: (state, action: PayloadAction<{ token: TokenSymbol; balance: string }>) => {
      state.balances[action.payload.token] = action.payload.balance;
    },
    setAssociatedTokens: (state, action: PayloadAction<TokenSymbol[]>) => {
      state.associatedTokens = action.payload;
    },
    addAssociatedToken: (state, action: PayloadAction<TokenSymbol>) => {
      if (!state.associatedTokens.includes(action.payload)) {
        state.associatedTokens.push(action.payload);
      }
    },
    clearWallet: (state) => {
      state.accountId = null;
      state.evmAddress = null;
      state.publicKey = null;
      state.balances = { HBAR: '0', USDC: '0', USDT: '0', SAUCE: '0' };
      state.associatedTokens = ['HBAR'];
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setLoading, setWallet, setBalances, updateBalance,
  setAssociatedTokens, addAssociatedToken, clearWallet, setError,
} = walletSlice.actions;
export default walletSlice.reducer;
