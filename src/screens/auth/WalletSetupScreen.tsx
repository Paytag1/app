import React, { useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch } from 'react-redux';
import { AuthStackParamList } from '../../navigation/types';
import { setUser, setWalletCreated } from '../../store/slices/authSlice';
import { setWallet } from '../../store/slices/walletSlice';
import { HDWalletService } from '../../services/wallet/hdWallet.service';
import { HederaService } from '../../services/blockchain/hedera.service';
import { SecureStorageService, SECURE_KEYS } from '../../services/wallet/secureStorage.service';
import Button from '../../components/ui/Button';

const WalletSetupScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'WalletSetup'>>();
  const { role } = route.params;

  const [isCreating, setIsCreating] = useState(false);
  const [mnemonic, setMnemonic] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createWallet = async () => {
    setIsCreating(true);
    setError(null);

    try {
      // 1. Generate or retrieve mnemonic
      let existingMnemonic = await HDWalletService.getMnemonic();
      if (!existingMnemonic) {
        existingMnemonic = HDWalletService.generateMnemonic();
        await HDWalletService.saveMnemonic(existingMnemonic);
      }
      setMnemonic(existingMnemonic);

      // 2. Derive Hedera ECDSA key
      const { evmAddress, privateKey, publicKey } = await HDWalletService.deriveHederaKey(0);

      // 3. Check if account already exists
      let hederaAccountId = await SecureStorageService.getItem(SECURE_KEYS.HEDERA_ACCOUNT_ID);

      if (!hederaAccountId) {
        // 4. Create sponsored account on testnet
        hederaAccountId = await HederaService.createAccountWithKey();
      }

      setAccountId(hederaAccountId);

      // 5. Store wallet info in Redux
      dispatch(setWallet({
        accountId: hederaAccountId,
        evmAddress,
        publicKey,
      }));

      // 6. Set user
      dispatch(setUser({
        role,
        hederaAccountId,
        publicKey,
        displayName: role === 'merchant' ? undefined : 'PayTag User',
        createdAt: new Date().toISOString(),
      }));

      dispatch(setWalletCreated(true));

      // 7. Navigate based on role
      if (role === 'merchant') {
        navigation.navigate('MerchantSetup');
      }
      // For customer, the RootNavigator will auto-redirect to CustomerApp

    } catch (err: any) {
      console.error('Wallet setup error:', err);
      setError(err.message || 'Failed to create wallet. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <ScrollView className="flex-1 px-6 py-8">
        <View className="mb-12">
          <Text className="text-3xl font-bold text-slate-900 mb-2">Secure Your Wallet</Text>
          <Text className="text-lg text-slate-500">
            PayTag creates a non-custodial Hedera wallet on your device. You own your keys.
          </Text>
        </View>

        {!accountId ? (
          <>
            <TouchableOpacity
              className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-4"
              onPress={createWallet}
              disabled={isCreating}
            >
              {isCreating ? (
                <View className="items-center py-2">
                  <ActivityIndicator size="large" color="#3B82F6" />
                  <Text className="text-primary mt-3 font-bold">Creating Hedera account...</Text>
                  <Text className="text-slate-500 text-sm mt-1">This may take a few seconds</Text>
                </View>
              ) : (
                <>
                  <Text className="text-xl font-bold text-primary mb-1">Create New Wallet</Text>
                  <Text className="text-slate-600">
                    Generate a 24-word recovery phrase and create a Hedera testnet account.
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {error && (
              <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
                <Text className="text-red-600 text-sm">{error}</Text>
              </View>
            )}
          </>
        ) : (
          <View>
            <View className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <Text className="text-green-700 font-bold text-lg mb-1">Account Created</Text>
              <Text className="text-green-600 font-mono text-sm">{accountId}</Text>
            </View>

            {mnemonic && (
              <View className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6">
                <Text className="text-slate-900 font-bold mb-3">Recovery Phrase (write it down)</Text>
                <View className="flex-row flex-wrap">
                  {mnemonic.split(' ').map((word, i) => (
                    <View key={i} className="w-1/3 p-1">
                      <Text className="text-slate-600 text-xs">
                        <Text className="text-slate-400">{i + 1}. </Text>
                        {word}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <Button
              label={role === 'merchant' ? 'Set Up Business' : 'Start Using PayTag'}
              onPress={() => {
                if (role === 'merchant') {
                  navigation.navigate('MerchantSetup');
                }
                // Customer auto-redirected by RootNavigator
              }}
              size="lg"
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default WalletSetupScreen;
