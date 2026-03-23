import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../navigation/types';

const RoleSelectScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  return (
    <SafeAreaView className="flex-1 bg-surface">
      {/* Header with Back Button */}
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900">Choose Your Role</Text>
      </View>

      <View className="flex-1 px-6 py-8">
        <View className="mb-12">
          <Text className="text-3xl font-bold text-slate-900 mb-2">How will you use PayTag?</Text>
          <Text className="text-lg text-slate-500">
            Choose your role to get started.
          </Text>
        </View>

        <TouchableOpacity
          className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-4"
          onPress={() => navigation.navigate('WalletSetup', { role: 'merchant' })}
        >
          <Text className="text-xl font-bold text-primary mb-1">I'm a Merchant</Text>
          <Text className="text-slate-600">
            Accept payments in any Hedera token. Settle in HBAR, USDC, USDT, or SAUCE.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-slate-50 border border-slate-200 rounded-2xl p-6"
          onPress={() => navigation.navigate('WalletSetup', { role: 'customer' })}
        >
          <Text className="text-xl font-bold text-slate-900 mb-1">I'm a Customer</Text>
          <Text className="text-slate-600">
            Pay merchants with any token you hold. Tap NFC or scan QR to pay instantly.
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default RoleSelectScreen;
