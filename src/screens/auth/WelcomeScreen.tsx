import React from 'react';
import { View, Text, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import Button from '../../components/ui/Button';

const WelcomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <View className="flex-1 justify-center items-center px-6">
        <View className="items-center mb-12">
          <View className="w-20 h-20 bg-primary/10 rounded-2xl items-center justify-center mb-6">
            <View className="w-12 h-12 bg-primary rounded-xl" />
          </View>
          <Text className="text-4xl font-bold text-slate-900 mb-2">PayTag</Text>
          <Text className="text-lg text-slate-500 text-center">
            Tap-to-pay on Hedera. Accept any token, settle in your preferred currency.
          </Text>
        </View>

        <View className="w-full space-y-4">
          <Button
            label="Get Started"
            onPress={() => navigation.navigate('RoleSelect')}
            variant="primary"
            size="lg"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default WelcomeScreen;
