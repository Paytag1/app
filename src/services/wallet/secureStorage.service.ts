import * as SecureStore from 'expo-secure-store';

export const SECURE_KEYS = {
  MNEMONIC: 'paytag_mnemonic',
  HEDERA_ACCOUNT_ID: 'paytag_hedera_account_id',
  USER_PIN: 'paytag_user_pin',
};

const saveItem = async (key: string, value: string) => {
  try {
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
    });
  } catch (error) {
    console.error(`Error saving ${key} to SecureStore:`, error);
  }
};

const getItem = async (key: string) => {
  try {
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.error(`Error getting ${key} from SecureStore:`, error);
    return null;
  }
};

const removeItem = async (key: string) => {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error(`Error removing ${key} from SecureStore:`, error);
  }
};

export const SecureStorageService = {
  saveItem,
  getItem,
  removeItem,
};
