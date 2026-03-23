import React, { useEffect, useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { CustomerStackParamList } from '../../navigation/types';
import { setBalances } from '../../store/slices/walletSlice';
import { HederaService } from '../../services/blockchain/hedera.service';
import { usePriceConversion } from '../../hooks/usePriceConversion';
import { TokenSymbol } from '../../types/blockchain.types';
import { TOKENS } from '../../config/tokens.config';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const TOKEN_ICONS: Record<TokenSymbol, string> = {
    HBAR: '⟠',
    USDC: '💵',
    USDT: '💲',
    SAUCE: '🍝',
};

const CustomerHomeScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
    const dispatch = useDispatch();
    const { user } = useSelector((state: RootState) => state.auth);
    const { accountId, balances } = useSelector((state: RootState) => state.wallet);
    const { items: notifications } = useSelector((state: RootState) => state.notifications);
    const { prices } = usePriceConversion();
    const [refreshing, setRefreshing] = useState(false);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const fetchBalances = async () => {
        if (!accountId) return;
        try {
            const newBalances = await HederaService.getAccountBalance(accountId);
            dispatch(setBalances(newBalances));
        } catch (error) {
            console.error('Balance fetch error:', error);
        }
    };

    useEffect(() => {
        fetchBalances();
    }, [accountId]);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchBalances();
        setRefreshing(false);
    };

    const totalUsdValue = (Object.keys(balances) as TokenSymbol[]).reduce((total, token) => {
        const bal = parseFloat(balances[token]) || 0;
        return total + bal * (prices[token] || 0);
    }, 0);

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <ScrollView
                className="flex-1"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View className="px-6 pt-10">
                    {/* Header */}
                    <View className="mb-10 flex-row justify-between items-start">
                        <View className="flex-1">
                            <Text className="text-3xl font-bold text-slate-900">
                                Hello, {user?.displayName || 'there'}
                            </Text>
                            <Text className="text-slate-500 mt-1">Ready to pay with Hedera?</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('CustomerNotifications')}
                            className="w-12 h-12 bg-white rounded-full items-center justify-center shadow-sm border border-slate-100"
                        >
                            <Ionicons name="notifications-outline" size={24} color="#1E293B" />
                            {unreadCount > 0 && (
                                <View className="absolute top-1 right-1 w-5 h-5 bg-danger rounded-full items-center justify-center">
                                    <Text className="text-white text-xs font-bold">{unreadCount}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Total Balance Card */}
                    <View className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 mb-8">
                        <Text className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-2">
                            Total Balance
                        </Text>
                        <Text className="text-4xl font-bold text-slate-900">
                            ${totalUsdValue.toFixed(2)}
                        </Text>
                        <View className="flex-row items-center mt-3">
                            <View className="bg-warning/20 px-2 py-1 rounded-md">
                                <Text className="text-warning text-xs font-bold">Testnet</Text>
                            </View>
                            <Text className="text-slate-400 text-xs ml-2">{accountId}</Text>
                        </View>
                    </View>

                    {/* Scan to Pay Button */}
                    <Button
                        label="Scan to Pay"
                        onPress={() => navigation.navigate('Scan')}
                        size="lg"
                        className="shadow-lg shadow-primary/20 mb-8"
                    />

                    {/* Token Balances */}
                    <Text className="text-xl font-bold text-slate-900 mb-4">Your Tokens</Text>
                    {(Object.keys(TOKENS) as TokenSymbol[]).map((symbol) => {
                        const balance = parseFloat(balances[symbol]) || 0;
                        const usdValue = balance * (prices[symbol] || 0);

                        return (
                            <Card key={symbol} variant="outline" className="mb-3 p-4 bg-white">
                                <View className="flex-row justify-between items-center">
                                    <View className="flex-row items-center">
                                        <View className="w-10 h-10 bg-slate-100 rounded-full items-center justify-center mr-3">
                                            <Text className="text-xl">{TOKEN_ICONS[symbol]}</Text>
                                        </View>
                                        <View>
                                            <Text className="font-bold text-slate-900">{TOKENS[symbol].name}</Text>
                                            <Text className="text-slate-500 text-xs">{symbol}</Text>
                                        </View>
                                    </View>
                                    <View className="items-end">
                                        <Text className="font-bold text-slate-900">
                                            {balance > 1000 ? balance.toFixed(2) : balance.toFixed(4)}
                                        </Text>
                                        <Text className="text-slate-400 text-xs">≈ ${usdValue.toFixed(2)}</Text>
                                    </View>
                                </View>
                            </Card>
                        );
                    })}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default CustomerHomeScreen;
