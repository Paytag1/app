import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MerchantStackParamList, MerchantTabParamList } from './types';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/vendor/HomeScreen';
import ChargeScreen from '../screens/vendor/ChargeScreen';
import QRDisplayScreen from '../screens/vendor/QRDisplayScreen';
import DashboardScreen from '../screens/vendor/DashboardScreen';
import TransactionsScreen from '../screens/vendor/TransactionsScreen';
import SettingsScreen from '../screens/vendor/SettingsScreen';
import NotificationScreen from '../screens/vendor/NotificationScreen';
import WalletOverviewScreen from '../screens/vendor/WalletOverviewScreen';
import BackupWalletScreen from '../screens/vendor/BackupWalletScreen';
import TransactionDetailsScreen from '../screens/vendor/TransactionDetailsScreen';
import NotificationDetailsScreen from '../screens/vendor/NotificationDetailsScreen';

const Stack = createNativeStackNavigator<MerchantStackParamList>();
const Tab = createBottomTabNavigator<MerchantTabParamList>();

const MerchantTabNavigator = () => (
  <Tab.Navigator 
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof Ionicons.glyphMap = 'home';
        
        if (route.name === 'Home') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Dashboard') {
          iconName = focused ? 'stats-chart' : 'stats-chart-outline';
        } else if (route.name === 'Wallet') {
          iconName = focused ? 'wallet' : 'wallet-outline';
        } else if (route.name === 'Transactions') {
          iconName = focused ? 'list' : 'list-outline';
        } else if (route.name === 'Settings') {
          iconName = focused ? 'settings' : 'settings-outline';
        }
        
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#3B82F6',
      tabBarInactiveTintColor: '#94A3B8',
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Wallet" component={WalletOverviewScreen} />
    <Tab.Screen name="Transactions" component={TransactionsScreen} />
    <Tab.Screen name="Settings" component={SettingsScreen} />
  </Tab.Navigator>
);

const MerchantNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MerchantTabs" component={MerchantTabNavigator} />
      <Stack.Screen name="CreateInvoice" component={ChargeScreen} />
      <Stack.Screen name="QRDisplay" component={QRDisplayScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="BackupWallet" component={BackupWalletScreen} />
      <Stack.Screen name="TransactionDetails" component={TransactionDetailsScreen} />
      <Stack.Screen name="NotificationDetails" component={NotificationDetailsScreen} />
    </Stack.Navigator>
  );
};

export default MerchantNavigator;
