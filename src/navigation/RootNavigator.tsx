import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { RootStackParamList, AuthStackParamList } from './types';

// Auth screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import RoleSelectScreen from '../screens/auth/RoleSelectScreen';
import WalletSetupScreen from '../screens/auth/WalletSetupScreen';
import MerchantSetupScreen from '../screens/auth/MerchantSetupScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';

// App navigators
import MerchantNavigator from './MerchantNavigator';
import CustomerNavigator from './CustomerNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
    <AuthStack.Screen name="RoleSelect" component={RoleSelectScreen} />
    <AuthStack.Screen name="WalletSetup" component={WalletSetupScreen} />
    <AuthStack.Screen name="MerchantSetup" component={MerchantSetupScreen} />
  </AuthStack.Navigator>
);

const RootNavigator = () => {
  const { user, isWalletCreated } = useSelector((state: RootState) => state.auth);
  const { hasOnboarded } = useSelector((state: RootState) => state.settings);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!hasOnboarded ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : !user || !isWalletCreated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : user.role === 'customer' ? (
          <Stack.Screen name="CustomerApp" component={CustomerNavigator} />
        ) : (
          <Stack.Screen name="MerchantApp" component={MerchantNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
