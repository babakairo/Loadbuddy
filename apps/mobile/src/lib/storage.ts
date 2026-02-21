import * as SecureStore from 'expo-secure-store';

const KEYS = {
  ACCESS_TOKEN:  'lb_access_token',
  REFRESH_TOKEN: 'lb_refresh_token',
  AUTH_STATE:    'lb_auth_state',
} as const;

export const storage = {
  getAccessToken:  () => SecureStore.getItemAsync(KEYS.ACCESS_TOKEN),
  getRefreshToken: () => SecureStore.getItemAsync(KEYS.REFRESH_TOKEN),

  setTokens: async (access: string, refresh: string) => {
    await Promise.all([
      SecureStore.setItemAsync(KEYS.ACCESS_TOKEN, access),
      SecureStore.setItemAsync(KEYS.REFRESH_TOKEN, refresh),
    ]);
  },

  clearTokens: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(KEYS.ACCESS_TOKEN),
      SecureStore.deleteItemAsync(KEYS.REFRESH_TOKEN),
    ]);
  },

  // Zustand persist adapter (SecureStore is async, values must be strings)
  zustandStorage: {
    getItem: async (name: string) => {
      const value = await SecureStore.getItemAsync(name);
      return value ?? null;
    },
    setItem: (name: string, value: string) => SecureStore.setItemAsync(name, value),
    removeItem: (name: string) => SecureStore.deleteItemAsync(name),
  },
};
