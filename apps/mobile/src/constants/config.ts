import { Platform } from 'react-native';

// On Android emulator, localhost = 10.0.2.2 (host machine)
// On iOS simulator, localhost works directly
// On physical device, replace with your machine's actual LAN IP e.g. 192.168.1.x
const LOCAL_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const API_URL = __DEV__
  ? `http://${LOCAL_HOST}:3001/api/v1`
  : 'https://api.loadbuddy.co.zw/api/v1';
