import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSelector, useDispatch } from 'react-redux';
import { CustomerStackParamList } from '../../navigation/types';
import { RootState } from '../../store';
import { setExecution } from '../../store/slices/paymentSlice';
import Button from '../../components/ui/Button';
import { Card, Badge } from '../../components/ui/Card';
import { TokenSymbol } from '../../types/blockchain.types';
import { PaymentRoute, SwapQuote } from '../../types/payment.types';
import { HederaService } from '../../services/blockchain/hedera.service';
import { SaucerSwapService } from '../../services/blockchain/saucerswap.service';
import { usePriceConversion } from '../../hooks/usePriceConversion';
import { usePaymentExecution } from '../../hooks/usePaymentExecution';

const ALL_TOKENS: TokenSymbol[] = ['HBAR', 'USDC', 'USDT', 'SAUCE'];

const PaymentReviewScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
    const route = useRoute<RouteProp<CustomerStackParamList, 'PaymentReview'>>();
    const dispatch = useDispatch();
    const { qrPayload } = route.params;

    const { accountId } = useSelector((state: RootState) => state.wallet);
    const walletBalances = useSelector((state: RootState) => state.wallet.balances);

    const { prices, convertFiatToCrypto } = usePriceConversion();
    const { executePayment, isExecuting, error: executionError } = usePaymentExecution();

    const [selectedToken, setSelectedToken] = useState<TokenSymbol>(qrPayload.desiredToken);
    const [paymentRoute, setPaymentRoute] = useState<PaymentRoute>('DIRECT');
    const [swapQuote, setSwapQuote] = useState<SwapQuote | null>(null);
    const [customerAmount, setCustomerAmount] = useState(qrPayload.amount);
    const [isLoadingQuote, setIsLoadingQuote] = useState(false);
    const [balances, setBalances] = useState(walletBalances);

    // Fetch real balances on mount
    useEffect(() => {
        if (!accountId) return;
        HederaService.getAccountBalance(accountId)
            .then(setBalances)
            .catch((err) => console.warn('Balance fetch failed, using cached:', err));
    }, [accountId]);

    // Determine route and get quote when token changes
    const updateRoute = useCallback(async () => {
        if (selectedToken === qrPayload.desiredToken) {
            setPaymentRoute('DIRECT');
            setCustomerAmount(qrPayload.amount);
            setSwapQuote(null);
            return;
        }

        // Need a swap
        setPaymentRoute('SWAP');
        setIsLoadingQuote(true);

        try {
            const quote = await SaucerSwapService.getQuote(
                selectedToken,
                qrPayload.desiredToken,
                qrPayload.amount,
                prices[selectedToken],
                prices[qrPayload.desiredToken],
            );
            setSwapQuote(quote);
            setCustomerAmount(quote.inputAmount);
        } catch (err) {
            console.error('Quote fetch failed:', err);
            // Fallback: calculate from prices
            const merchantTokenPrice = prices[qrPayload.desiredToken] || 1;
            const customerTokenPrice = prices[selectedToken] || 1;
            const merchantAmountUsd = parseFloat(qrPayload.amount) * merchantTokenPrice;
            const customerAmountCalc = customerTokenPrice > 0 ? merchantAmountUsd / customerTokenPrice : 0;
            setCustomerAmount((customerAmountCalc * 1.01).toFixed(6));
        } finally {
            setIsLoadingQuote(false);
        }
    }, [selectedToken, qrPayload, prices]);

    useEffect(() => {
        updateRoute();
    }, [updateRoute]);

    const isExpired = new Date(qrPayload.expiresAt).getTime() < Date.now();

    const onConfirmPayment = async () => {
        const execution = await executePayment({
            invoice: {
                id: qrPayload.invoiceId,
                merchantAccountId: qrPayload.merchantAccountId,
                merchantName: qrPayload.merchantName,
                desiredToken: qrPayload.desiredToken,
                fiatAmount: qrPayload.fiatAmount,
                fiatCurrency: 'USD',
                cryptoAmount: qrPayload.amount,
                expiresAt: qrPayload.expiresAt,
                createdAt: new Date().toISOString(),
                status: 'pending',
                note: qrPayload.note,
            },
            customerToken: selectedToken,
            route: paymentRoute,
            swapQuote: swapQuote || undefined,
            customerAmount,
        });

        if (execution) {
            dispatch(setExecution(execution));
            navigation.navigate('CustomerPaymentSuccess', {
                transactionId: execution.transactionId || '',
                route: execution.route,
            });
        }
    };

    const formatBalance = (token: TokenSymbol): string => {
        const bal = balances[token] || '0';
        const num = parseFloat(bal);
        if (isNaN(num)) return '0';
        return num > 1000 ? num.toFixed(2) : num.toFixed(4);
    };

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 40 }}>
                <View className="mb-8 items-center">
                    <View className="w-16 h-16 bg-primary/10 rounded-full items-center justify-center mb-4">
                        <Text className="text-primary text-2xl font-bold">{qrPayload.merchantName?.[0] || 'M'}</Text>
                    </View>
                    <Text className="text-2xl font-bold text-slate-900">{qrPayload.merchantName || 'Unknown Merchant'}</Text>
                    <Badge label="PayTag Invoice" variant="info" className="mt-2" />
                </View>

                <Card className="mb-6 items-center py-6 bg-slate-50 border border-slate-100">
                    <Text className="text-slate-500 font-bold uppercase tracking-wider mb-2">Amount Requested</Text>
                    <Text className="text-4xl font-bold text-slate-900">
                        {qrPayload.amount} {qrPayload.desiredToken}
                    </Text>
                    <Text className="text-lg text-slate-500 mt-1">≈ ${qrPayload.fiatAmount.toFixed(2)} USD</Text>
                </Card>

                {/* Token Selection */}
                <View className="mb-6">
                    <Text className="text-sm font-bold text-slate-700 mb-2">Pay With</Text>
                    <View className="flex-row">
                        {ALL_TOKENS.map((token) => (
                            <TouchableOpacity
                                key={token}
                                className={`flex-1 mr-2 py-3 rounded-xl border items-center ${
                                    selectedToken === token
                                        ? 'bg-primary border-primary'
                                        : 'bg-white border-slate-200'
                                }`}
                                onPress={() => setSelectedToken(token)}
                            >
                                <Text
                                    className={`font-bold text-sm ${
                                        selectedToken === token ? 'text-white' : 'text-slate-600'
                                    }`}
                                >
                                    {token}
                                </Text>
                                <Text
                                    className={`text-xs mt-1 ${
                                        selectedToken === token ? 'text-white/70' : 'text-slate-400'
                                    }`}
                                >
                                    {formatBalance(token)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Route Info */}
                <View className="space-y-4">
                    <View className="flex-row justify-between items-center px-2">
                        <Text className="text-slate-500 font-medium">Route</Text>
                        <Badge
                            label={paymentRoute === 'DIRECT' ? 'Direct Transfer' : 'Swap via SaucerSwap'}
                            variant={paymentRoute === 'DIRECT' ? 'success' : 'info'}
                        />
                    </View>

                    <View className="h-[1px] bg-slate-100 w-full" />

                    {isLoadingQuote ? (
                        <View className="items-center py-4">
                            <ActivityIndicator size="small" color="#6366f1" />
                            <Text className="text-slate-400 mt-2">Getting best price...</Text>
                        </View>
                    ) : (
                        <>
                            <View className="flex-row justify-between items-center px-2">
                                <Text className="text-slate-500 font-medium">You Pay</Text>
                                <Text className="text-slate-900 font-bold">
                                    {parseFloat(customerAmount).toFixed(6)} {selectedToken}
                                </Text>
                            </View>

                            <View className="h-[1px] bg-slate-100 w-full" />

                            <View className="flex-row justify-between items-center px-2">
                                <Text className="text-slate-500 font-medium">Merchant Receives</Text>
                                <Text className="text-slate-900 font-bold">
                                    {qrPayload.amount} {qrPayload.desiredToken}
                                </Text>
                            </View>

                            {swapQuote && (
                                <>
                                    <View className="h-[1px] bg-slate-100 w-full" />
                                    <View className="flex-row justify-between items-center px-2">
                                        <Text className="text-slate-500 font-medium">Price Impact</Text>
                                        <Text className="text-slate-900 font-bold">
                                            {swapQuote.priceImpact.toFixed(2)}%
                                        </Text>
                                    </View>
                                </>
                            )}

                            <View className="h-[1px] bg-slate-100 w-full" />

                            <View className="flex-row justify-between items-center px-2">
                                <Text className="text-slate-500 font-medium">Recipient</Text>
                                <Text className="text-slate-900 font-bold">
                                    {qrPayload.merchantAccountId}
                                </Text>
                            </View>
                        </>
                    )}

                    {qrPayload.note && (
                        <>
                            <View className="h-[1px] bg-slate-100 w-full" />
                            <View className="px-2">
                                <Text className="text-slate-500 font-medium mb-1">Note</Text>
                                <Text className="text-slate-900">{qrPayload.note}</Text>
                            </View>
                        </>
                    )}
                </View>

                {executionError && (
                    <View className="bg-red-50 border border-red-200 rounded-xl p-4 mt-4">
                        <Text className="text-red-600 text-sm">{executionError}</Text>
                    </View>
                )}

                {isExpired && (
                    <View className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-4">
                        <Text className="text-yellow-700 text-sm font-bold">This invoice has expired</Text>
                    </View>
                )}

                <View className="mt-12 space-y-4">
                    <Button
                        label={isExecuting ? 'Processing...' : 'Confirm Payment'}
                        onPress={onConfirmPayment}
                        size="lg"
                        disabled={isExpired || isExecuting || isLoadingQuote}
                        loading={isExecuting}
                    />
                    <Button label="Cancel" variant="ghost" onPress={() => navigation.popToTop()} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default PaymentReviewScreen;
