import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { AuthStack } from './AuthStack';
import { ShipperTabs } from './ShipperTabs';
import { TransporterTabs } from './TransporterTabs';
import { Colors } from '../constants/colors';

export function RootNavigator() {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();

  if (!_hasHydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.brand[700] }}>
        <ActivityIndicator color={Colors.white} size="large" />
      </View>
    );
  }

  if (!isAuthenticated || !user) {
    return <AuthStack />;
  }

  switch (user.role) {
    case 'SHIPPER':     return <ShipperTabs />;
    case 'TRANSPORTER': return <TransporterTabs />;
    case 'ADMIN':       return <ShipperTabs />; // Admin uses shipper view for now
    default:            return <AuthStack />;
  }
}
