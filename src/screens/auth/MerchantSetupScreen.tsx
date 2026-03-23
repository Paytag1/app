import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { setMerchantConfig, updateUser } from '../../store/slices/authSlice';
import { setDesiredToken } from '../../store/slices/settingsSlice';
import { HCSService } from '../../services/blockchain/hcs.service';
import { TokenSymbol } from '../../types/blockchain.types';
import { MerchantConfig } from '../../types/auth.types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const TOKEN_OPTIONS: { symbol: TokenSymbol; label: string }[] = [
  { symbol: 'HBAR', label: 'HBAR' },
  { symbol: 'USDC', label: 'USDC' },
  { symbol: 'USDT', label: 'USDT' },
  { symbol: 'SAUCE', label: 'SAUCE' },
];

const CATEGORIES = [
  'Food & Beverage',
  'Retail',
  'Services',
  'Entertainment',
  'Technology',
  'Other',
];

const MerchantSetupScreen = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('');
  const [selectedToken, setSelectedToken] = useState<TokenSymbol>('USDC');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!businessName.trim()) {
      setError('Please enter a business name');
      return;
    }
    if (!category) {
      setError('Please select a category');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Create HCS topic for this merchant
      const hcsTopicId = await HCSService.createTopic(`PayTag: ${businessName}`);

      const config: MerchantConfig = {
        businessName: businessName.trim(),
        category,
        desiredToken: selectedToken,
        slippageBps: 100, // 1%
        invoiceExpirySeconds: 600, // 10 min
        hcsTopicId,
      };

      // Publish merchant config to HCS
      await HCSService.publishMerchantConfig(hcsTopicId, config);

      // Save to Redux
      dispatch(setMerchantConfig(config));
      dispatch(setDesiredToken(selectedToken));
      dispatch(updateUser({ displayName: businessName.trim() }));

      // RootNavigator will auto-redirect to MerchantApp since user.role === 'merchant'
    } catch (err: any) {
      console.error('Merchant setup error:', err);
      setError(err.message || 'Failed to set up business. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <ScrollView className="flex-1 px-6 py-8">
        <View className="mb-8">
          <Text className="text-3xl font-bold text-slate-900 mb-2">Set Up Your Business</Text>
          <Text className="text-lg text-slate-500">
            Configure your merchant profile and settlement preferences.
          </Text>
        </View>

        {/* Business Name */}
        <View className="mb-6">
          <Input
            label="Business Name"
            placeholder="e.g. Joe's Coffee"
            value={businessName}
            onChangeText={setBusinessName}
          />
        </View>

        {/* Category */}
        <View className="mb-6">
          <Text className="text-sm font-bold text-slate-700 mb-2">Category</Text>
          <View className="flex-row flex-wrap">
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                className={`mr-2 mb-2 px-4 py-2 rounded-full border ${
                  category === cat
                    ? 'bg-primary border-primary'
                    : 'bg-white border-slate-200'
                }`}
                onPress={() => setCategory(cat)}
              >
                <Text className={category === cat ? 'text-white font-bold' : 'text-slate-600'}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Settlement Token */}
        <View className="mb-6">
          <Text className="text-sm font-bold text-slate-700 mb-2">Settlement Token</Text>
          <Text className="text-xs text-slate-400 mb-3">
            The token you want to receive when customers pay.
          </Text>
          <View className="flex-row">
            {TOKEN_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.symbol}
                className={`flex-1 mr-2 py-3 rounded-xl border items-center ${
                  selectedToken === opt.symbol
                    ? 'bg-primary border-primary'
                    : 'bg-white border-slate-200'
                }`}
                onPress={() => setSelectedToken(opt.symbol)}
              >
                <Text
                  className={`font-bold ${
                    selectedToken === opt.symbol ? 'text-white' : 'text-slate-600'
                  }`}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {error && (
          <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
            <Text className="text-red-600 text-sm">{error}</Text>
          </View>
        )}

        <Button
          label={isSubmitting ? 'Setting Up...' : 'Complete Setup'}
          onPress={handleSubmit}
          size="lg"
          loading={isSubmitting}
          disabled={isSubmitting || !businessName.trim() || !category}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default MerchantSetupScreen;
