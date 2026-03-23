import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, Share, Linking } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CustomerStackParamList } from '../../navigation/types';
import { HEDERA_CONFIG } from '../../config/hedera.config';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const ClientPaymentSuccessScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
    const route = useRoute<RouteProp<CustomerStackParamList, 'CustomerPaymentSuccess'>>();

    const { transactionId, route: paymentRoute } = route.params;

    // Format the transaction ID for HashScan URL
    const hashScanUrl = `${HEDERA_CONFIG.explorerUrl}/transaction/${transactionId}`;

    const onViewExplorer = () => {
        Linking.openURL(hashScanUrl).catch((err) =>
            console.error('Failed to open explorer:', err),
        );
    };

    const onShare = async () => {
        try {
            await Share.share({
                message: `I just paid with PayTag on Hedera! Transaction: ${hashScanUrl}`,
            });
        } catch (error) {
            console.error(error);
        }
    };

    // Truncate transaction ID for display
    const displayTxId = transactionId.length > 20
        ? `${transactionId.substring(0, 18)}...`
        : transactionId;

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <View className="flex-1 px-6 py-12 items-center justify-center">
                <View className="w-24 h-24 bg-success rounded-full items-center justify-center mb-8">
                    <Text className="text-white text-4xl font-bold">✓</Text>
                </View>

                <Text className="text-3xl font-bold text-slate-900 mb-2">Payment Sent!</Text>
                <Text className="text-lg text-slate-500 text-center mb-12">
                    Your transaction has been confirmed on Hedera.
                </Text>

                <Card variant="outline" className="w-full mb-12 p-6">
                    <View className="flex-row justify-between mb-4">
                        <Text className="text-slate-500 font-medium">Status</Text>
                        <Text className="text-success font-bold">Confirmed</Text>
                    </View>
                    <View className="flex-row justify-between mb-4">
                        <Text className="text-slate-500 font-medium">Route</Text>
                        <Text className="text-slate-900 font-bold">
                            {paymentRoute === 'SWAP' ? 'SaucerSwap' : 'Direct'}
                        </Text>
                    </View>
                    <View className="flex-row justify-between items-center">
                        <Text className="text-slate-500 font-medium">Transaction ID</Text>
                        <Text className="text-slate-900 font-bold">{displayTxId}</Text>
                    </View>
                    <TouchableOpacity className="mt-4 self-center" onPress={onViewExplorer}>
                        <Text className="text-primary font-bold">View on HashScan</Text>
                    </TouchableOpacity>
                </Card>

                <View className="w-full space-y-4">
                    <Button
                        label="Share Receipt"
                        variant="secondary"
                        onPress={onShare}
                        className="mb-4"
                    />
                    <Button
                        label="Back to Home"
                        onPress={() => navigation.navigate('CustomerTabs')}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
};

export default ClientPaymentSuccessScreen;
