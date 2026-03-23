import './polyfills';
import React from 'react';
import "./src/styles/global.css";
import { StatusBar } from 'expo-status-bar';

import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './src/store';
import RootNavigator from './src/navigation/RootNavigator';

import { ToastProvider } from './src/components/ui/Toast';

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ToastProvider>
          <RootNavigator />
          <StatusBar style="auto" />
        </ToastProvider>
      </PersistGate>
    </Provider>
  );
}
