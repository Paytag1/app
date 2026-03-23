import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CustomerStackParamList } from './types';
import { Ionicons } from '@expo/vector-icons';

import CustomerHomeScreen from '../screens/client/CustomerHomeScreen';
import ScanScreen from '../screens/client/ScanScreen';
import PaymentReviewScreen from '../screens/client/PaymentReviewScreen';
import ClientPaymentSuccessScreen from '../screens/client/ClientPaymentSuccessScreen';
import CustomerSettingsScreen from '../screens/client/CustomerSettingsScreen';
import CustomerNotificationsScreen from '../screens/client/CustomerNotificationsScreen';
import CustomerTransactionsScreen from '../screens/client/CustomerTransactionsScreen';

const Stack = createNativeStackNavigator<CustomerStackParamList>();
const Tab = createBottomTabNavigator();

const CustomerTabNavigator = () => (
  <Tab.Navigator 
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof Ionicons.glyphMap = 'home';
        
        if (route.name === 'Home') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Scan') {
          iconName = focused ? 'qr-code' : 'qr-code-outline';
        } else if (route.name === 'Transactions') {
          iconName = focused ? 'receipt' : 'receipt-outline';
        } else if (route.name === 'Settings') {
          iconName = focused ? 'settings' : 'settings-outline';
        }
        
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#3B82F6',
      tabBarInactiveTintColor: '#94A3B8',
    })}
  >
    <Tab.Screen name="Home" component={CustomerHomeScreen} />
    <Tab.Screen name="Scan" component={ScanScreen} />
    <Tab.Screen name="Transactions" component={CustomerTransactionsScreen} options={{ title: 'History' }} />
    <Tab.Screen name="Settings" component={CustomerSettingsScreen} />
  </Tab.Navigator>
);

const CustomerNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CustomerTabs" component={CustomerTabNavigator} />
      <Stack.Screen name="Scan" component={ScanScreen} />
      <Stack.Screen name="PaymentReview" component={PaymentReviewScreen} />
      <Stack.Screen name="CustomerPaymentSuccess" component={ClientPaymentSuccessScreen} />
      <Stack.Screen name="CustomerNotifications" component={CustomerNotificationsScreen} />
      <Stack.Screen name="CustomerTransactions" component={CustomerTransactionsScreen} />
      <Stack.Screen name="CustomerSettings" component={CustomerSettingsScreen} />
    </Stack.Navigator>
  );
};

export default CustomerNavigator;
