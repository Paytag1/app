import 'react-native-gesture-handler/jestSetup';
import { NativeModules } from 'react-native';

// Standard native modules mock
NativeModules.RGNGestureHandler = NativeModules.RGNGestureHandler || {
  State: {},
  attachGestureHandler: jest.fn(),
  createGestureHandler: jest.fn(),
  dropGestureHandler: jest.fn(),
  updateGestureHandler: jest.fn(),
};

// Mock expo modules core to prevent native.tsx errors
jest.mock('expo-modules-core', () => {
    const originalModule = jest.requireActual('expo-modules-core');
    return {
        ...originalModule,
        NativeModulesProxy: {
            ExpoSecureStore: {
                setValueWithKeyAsync: jest.fn(),
                getValueWithKeyAsync: jest.fn(),
                deleteValueWithKeyAsync: jest.fn(),
            },
        },
    };
});

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
  WHEN_PASSCODE_SET_THIS_DEVICE_ONLY: 'WHEN_PASSCODE_SET_THIS_DEVICE_ONLY',
}));

jest.mock('expo-crypto', () => ({
  digestStringAsync: jest.fn(),
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  CryptoEncoding: { HEX: 'hex' },
}));

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Add any other global mocks here
