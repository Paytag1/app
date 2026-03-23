import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import authReducer from './slices/authSlice';
import walletReducer from './slices/walletSlice';
import paymentReducer from './slices/paymentSlice';
import settingsReducer from './slices/settingsSlice';
import networkReducer from './slices/networkSlice';
import notificationReducer from './slices/notificationSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  wallet: walletReducer,
  payment: paymentReducer,
  settings: settingsReducer,
  network: networkReducer,
  notifications: notificationReducer,
});

const persistConfig = {
  key: 'paytag_root',
  storage: AsyncStorage,
  whitelist: ['auth', 'wallet', 'settings', 'notifications'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
