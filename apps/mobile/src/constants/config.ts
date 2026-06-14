import Constants from 'expo-constants';

// Dynamically resolve the Metro bundler host — this is the PC's LAN IP when
// running on a physical device (e.g. 192.168.0.114), or localhost on a simulator.
// Falls back to 10.0.2.2 for Android emulator if hostUri is not available.
const getDevHost = (): string => {
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.manifest2?.extra?.expoClient?.hostUri;
  if (hostUri) {
    // hostUri is like "192.168.0.114:8081" — strip the port
    return hostUri.split(':')[0];
  }
  // Fallback: Android emulator uses 10.0.2.2 to reach host machine
  return '10.0.2.2';
};

export const API_URL = __DEV__
  ? `http://${getDevHost()}:3001/api/v1`
  : 'https://api.loadbuddy.co.zw/api/v1';
