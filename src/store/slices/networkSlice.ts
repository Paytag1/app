import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NetworkState {
  mode: 'testnet';
  hederaStatus: 'healthy' | 'unhealthy' | 'checking';
  lastChecked: string | null;
}

const initialState: NetworkState = {
  mode: 'testnet',
  hederaStatus: 'healthy',
  lastChecked: null,
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setHederaStatus: (state, action: PayloadAction<'healthy' | 'unhealthy' | 'checking'>) => {
      state.hederaStatus = action.payload;
      state.lastChecked = new Date().toISOString();
    },
  },
});

export const { setHederaStatus } = networkSlice.actions;
export default networkSlice.reducer;
