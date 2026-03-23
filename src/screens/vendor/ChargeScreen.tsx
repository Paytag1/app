import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { MerchantStackParamList } from '../../navigation/types';
import AmountInput from '../../components/payment/AmountInput';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { TokenSymbol } from '../../types/blockchain.types';
import { PayTagInvoice } from '../../types/payment.types';
import { RootState } from '../../store';
import { setInvoice, createInvoiceStart } from '../../store/slices/paymentSlice';
import { HCSService } from '../../services/blockchain/hcs.service';

const ChargeScreen = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation<NativeStackNavigationProp<MerchantStackParamList>>();
    const { merchantConfig, user } = useSelector((state: RootState) => state.auth);
    const { accountId } = useSelector((state: RootState) => state.wallet);
    const { invoiceExpirySeconds } = useSelector((state: RootState) => state.settings);

    const desiredToken: TokenSymbol = merchantConfig?.desiredToken || 'USDC';

    const [fiatAmount, setFiatAmount] = useState(0);
    const [cryptoAmount, setCryptoAmount] = useState('0');
    const [note, setNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const onGenerateQR = async () => {
        if (fiatAmount <= 0 || !accountId) return;

        setIsSubmitting(true);
        setError(null);
        dispatch(createInvoiceStart());

        try {
            const invoiceId = Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
            const expiresAt = new Date(Date.now() + invoiceExpirySeconds * 1000).toISOString();

            const invoice: PayTagInvoice = {
                id: invoiceId,
                merchantAccountId: accountId,
                merchantName: merchantConfig?.businessName || user?.displayName || 'Merchant',
                desiredToken,
                fiatAmount,
                fiatCurrency: 'USD',
                cryptoAmount,
                expiresAt,
                createdAt: new Date().toISOString(),
                status: 'pending',
                note: note.trim() || undefined,
            };

            // Publish invoice to HCS if topic exists
            if (merchantConfig?.hcsTopicId) {
                try {
                    const sequenceNumber = await HCSService.publishInvoice(merchantConfig.hcsTopicId, invoice);
                    invoice.hcsSequenceNumber = sequenceNumber;
                } catch (hcsErr) {
                    console.warn('HCS publish failed, continuing without HCS:', hcsErr);
                }
            }

            dispatch(setInvoice(invoice));
            navigation.navigate('QRDisplay', { invoiceId });
        } catch (err: any) {
            console.error('Invoice creation error:', err);
            setError(err.message || 'Failed to create invoice');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-surface">
            {/* Header */}
            <View className="flex-row items-center px-6 py-4 bg-white border-b border-slate-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900">Create Invoice</Text>
            </View>

            <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }} className="px-6 py-4">
                <View className="mb-6">
                    <Text className="text-slate-500">Enter the amount to receive in {desiredToken}.</Text>
                </View>

                <AmountInput
                    fiatCurrency="USD"
                    tokenSymbol={desiredToken}
                    onAmountChange={(fiat, crypto) => {
                        setFiatAmount(fiat);
                        setCryptoAmount(crypto);
                    }}
                />

                <View className="space-y-4 mt-4">
                    <Card variant="outline" className="flex-row justify-between items-center h-16">
                        <View>
                            <Text className="text-slate-500 text-xs uppercase font-bold tracking-wider">Network</Text>
                            <Text className="text-slate-900 font-bold">Hedera</Text>
                        </View>
                        <View className="bg-slate-100 px-3 py-1.5 rounded-lg">
                            <Text className="text-primary font-bold">Testnet</Text>
                        </View>
                    </Card>

                    <Card variant="outline" className="flex-row justify-between items-center h-16">
                        <View>
                            <Text className="text-slate-500 text-xs uppercase font-bold tracking-wider">Settlement Token</Text>
                            <Text className="text-slate-900 font-bold">{desiredToken}</Text>
                        </View>
                        <View className="bg-slate-100 px-3 py-1.5 rounded-lg">
                            <Text className="text-primary font-bold">{merchantConfig?.businessName || 'Default'}</Text>
                        </View>
                    </Card>
                </View>

                {/* Optional Note */}
                <View className="mt-4">
                    <Text className="text-slate-700 font-bold ml-1 mb-2">Note (optional)</Text>
                    <Card variant="outline" className="p-0">
                        <TextInput
                            className="px-4 py-3 text-slate-900"
                            placeholder="e.g. Coffee order #42"
                            placeholderTextColor="#94a3b8"
                            value={note}
                            onChangeText={setNote}
                        />
                    </Card>
                </View>

                {error && (
                    <View className="bg-red-50 border border-red-200 rounded-xl p-4 mt-4">
                        <Text className="text-red-600 text-sm">{error}</Text>
                    </View>
                )}

                <View className="mt-auto pt-8">
                    <Button
                        label={isSubmitting ? 'Creating Invoice...' : 'Generate QR Code'}
                        onPress={onGenerateQR}
                        size="lg"
                        disabled={fiatAmount <= 0 || isSubmitting}
                        loading={isSubmitting}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ChargeScreen;
