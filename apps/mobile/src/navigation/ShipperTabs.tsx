import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors } from '../constants/colors';
import { ShipperDashboardScreen } from '../screens/shipper/DashboardScreen';
import { MyLoadsScreen } from '../screens/shipper/MyLoadsScreen';
import { PostLoadScreen } from '../screens/shipper/PostLoadScreen';
import { LoadDetailScreen } from '../screens/shipper/LoadDetailScreen';

export type ShipperLoadsStackParamList = {
  MyLoads: undefined;
  LoadDetail: { loadId: string };
  PostLoad: undefined;
};

const LoadsStack = createNativeStackNavigator<ShipperLoadsStackParamList>();
const Tab = createBottomTabNavigator();

function ShipperLoadsStackNavigator() {
  return (
    <LoadsStack.Navigator>
      <LoadsStack.Screen
        name="MyLoads"
        component={MyLoadsScreen}
        options={{ title: 'My Loads' }}
      />
      <LoadsStack.Screen
        name="LoadDetail"
        component={LoadDetailScreen}
        options={{ title: 'Load Details' }}
      />
      <LoadsStack.Screen
        name="PostLoad"
        component={PostLoadScreen}
        options={{ title: 'Post a Load' }}
      />
    </LoadsStack.Navigator>
  );
}

export function ShipperTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.brand[700],
        tabBarInactiveTintColor: Colors.gray[400],
        tabBarStyle: { backgroundColor: Colors.white },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={ShipperDashboardScreen}
        options={{ title: 'Home', tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Loads"
        component={ShipperLoadsStackNavigator}
        options={{ title: 'My Loads', tabBarLabel: 'Loads' }}
      />
    </Tab.Navigator>
  );
}
