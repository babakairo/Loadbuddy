import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors } from '../constants/colors';
import { TransporterDashboardScreen } from '../screens/transporter/DashboardScreen';
import { BrowseLoadsScreen } from '../screens/transporter/BrowseLoadsScreen';
import { MyBidsScreen } from '../screens/transporter/MyBidsScreen';

export type BrowseStackParamList = {
  Browse: undefined;
  LoadDetail: { loadId: string };
};

const BrowseStack = createNativeStackNavigator<BrowseStackParamList>();
const Tab = createBottomTabNavigator();

function BrowseStackNavigator() {
  return (
    <BrowseStack.Navigator>
      <BrowseStack.Screen
        name="Browse"
        component={BrowseLoadsScreen}
        options={{ title: 'Browse Loads' }}
      />
    </BrowseStack.Navigator>
  );
}

export function TransporterTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.brand[700],
        tabBarInactiveTintColor: Colors.gray[400],
        tabBarStyle: { backgroundColor: Colors.white },
      }}
    >
      <Tab.Screen name="Dashboard" component={TransporterDashboardScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Browse" component={BrowseStackNavigator} options={{ title: 'Find Loads' }} />
      <Tab.Screen name="MyBids" component={MyBidsScreen} options={{ title: 'My Bids' }} />
    </Tab.Navigator>
  );
}
