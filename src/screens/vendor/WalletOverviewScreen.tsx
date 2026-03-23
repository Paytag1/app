import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { Card } from '../../components/ui/Card';
import { setBalances } from '../../store/slices/walletSlice';
import { HederaService } from '../../services/blockchain/hedera.service';
import { TokenSymbol } from '../../types/blockchain.types';
import { TOKENS } from '../../config/tokens.config';
import { useToast } from '../../components/ui/Toast';
import { usePriceConversion } from '../../hooks/usePriceConversion';

const TOKEN_ICONS: Record<TokenSymbol, string> = {
    HBAR: '⟠',
    USDC: '💵',
    USDT: '💲',
    SAUCE: '🍝',
};

const WalletOverviewScreen = () => {
    const dispatch = useDispatch();
    const { accountId, balances, isLoading } = useSelector((state: RootState) => state.wallet);
    const { showToast } = useToast();
    const { prices } = usePriceConversion();
    const [refreshing, setRefreshing] = useState(false);

    const fetchBalances = async () => {
        if (!accountId) return;
        try {
            const newBalances = await HederaService.getAccountBalance(accountId);
            dispatch(setBalances(newBalances));
        } catch (error) {
            console.error('Balance fetch error:', error);
            showToast('Failed to refresh balances', 'error');
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchBalances();
        setRefreshing(false);
    };

    useEffect(() => {
        fetchBalances();
    }, [accountId]);

    const totalUsdValue = (Object.keys(balances) as TokenSymbol[]).reduce((total, token) => {
        const bal = parseFloat(balances[token]) || 0;
        return total + bal * (prices[token] || 0);
    }, 0);

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <View className="px-6 py-4 bg-white border-b border-slate-100 flex-row justify-between items-center">
                <View>
                    <Text className="text-2xl font-bold text-slate-900">Wallet</Text>
                    <Text className="text-slate-500 text-sm">Non-custodial Hedera wallet</Text>
                </View>
                <View className="bg-primary/10 px-4 py-2 rounded-full">
                    <Text className="text-primary font-bold">Testnet</Text>
                </View>
            </View>

            <ScrollView
                className="flex-1 px-6 pt-6"
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Account ID Card */}
                <View className="mb-6 p-5 bg-primary rounded-2xl shadow-sm">
                    <Text className="text-white/70 text-xs font-bold uppercase tracking-wider mb-1">Account ID</Text>
                    <Text className="text-white text-xl font-bold">{accountId || 'Not connected'}</Text>
                    <Text className="text-white/60 text-sm mt-2">Total: ${totalUsdValue.toFixed(2)} USD</Text>
                </View>

                {/* Token Balances */}
                {(Object.keys(TOKENS) as TokenSymbol[]).map((symbol) => {
                    const token = TOKENS[symbol];
                    const balance = parseFloat(balances[symbol]) || 0;
                    const usdValue = balance * (prices[symbol] || 0);

                    return (
                        <Card key={symbol} variant="elevated" className="mb-4 p-5 bg-white">
                            <View className="flex-row justify-between items-center">
                                <View className="flex-row items-center">
                                    <View className="w-10 h-10 bg-slate-100 rounded-full items-center justify-center mr-3">
                                        <Text className="text-xl">{TOKEN_ICONS[symbol]}</Text>
                                    </View>
                                    <View>
                                        <View className="flex-row items-center">
                                            <Text className="font-bold text-slate-900 text-lg mr-2">{token.name}</Text>
                                        </View>
                                        <Text className="text-slate-500 text-sm">{symbol}</Text>
                                    </View>
                                </View>
                                <View className="items-end">
                                    <Text className="text-xl font-bold text-slate-900">
                                        {balance > 1000 ? balance.toFixed(2) : balance.toFixed(4)}
                                    </Text>
                                    <Text className="text-slate-400 text-xs">≈ ${usdValue.toFixed(2)}</Text>
                                </View>
                            </View>
                        </Card>
                    );
                })}
            </ScrollView>
        </SafeAreaView>
    );
};

export default WalletOverviewScreen;
