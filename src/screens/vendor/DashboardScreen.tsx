import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/ui/Card';
import TransactionItem from '../../components/vendor/TransactionItem';
import { formatCurrency } from '../../utils/formatters';
import { CartesianChart, Bar } from 'victory-native';
import DashboardSkeleton from '../../components/ui/DashboardSkeleton';
import { Transaction } from '../../types/transaction.types';
import { RootState } from '../../store';
import { MirrorNodeService } from '../../services/blockchain/mirrorNode.service';
import { HEDERA_TOKEN_IDS, TokenSymbol } from '../../types/blockchain.types';
import { MerchantStackParamList } from '../../navigation/types';

const TOKEN_ID_TO_SYMBOL: Record<string, TokenSymbol> = Object.fromEntries(
    Object.entries(HEDERA_TOKEN_IDS.testnet)
        .filter(([sym]) => sym !== 'HBAR')
        .map(([sym, id]) => [id, sym as TokenSymbol]),
);

const DashboardScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<MerchantStackParamList>>();
    const { merchantConfig } = useSelector((state: RootState) => state.auth);
    const { accountId } = useSelector((state: RootState) => state.wallet);
    const { unreadCount } = useSelector((state: RootState) => state.notifications);

    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [stats, setStats] = useState<{ date: string; totalVolume: number; transactionCount: number }[]>([]);
    const [recentTxs, setRecentTxs] = useState<Transaction[]>([]);

    const loadData = async () => {
        if (!accountId) {
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError(null);

            const rawTxs = await MirrorNodeService.getTransactions(accountId, {
                limit: 25,
                order: 'desc',
            });

            const mapped: Transaction[] = rawTxs
                .filter((tx) => tx.result === 'SUCCESS')
                .slice(0, 5)
                .map((tx) => {
                    const hbarTransfer = tx.transfers?.find((t) => t.account === accountId);
                    const isReceive = hbarTransfer ? hbarTransfer.amount > 0 : false;
                    const tokenTransfer = tx.token_transfers?.find((t) => t.account === accountId);

                    let token: TokenSymbol = 'HBAR';
                    let amount = '0';
                    if (tokenTransfer) {
                        token = TOKEN_ID_TO_SYMBOL[tokenTransfer.token_id] || 'HBAR';
                        amount = Math.abs(tokenTransfer.amount / 1e6).toFixed(4);
                    } else if (hbarTransfer) {
                        amount = Math.abs(hbarTransfer.amount / 1e8).toFixed(4);
                    }

                    const counterparty = tx.transfers?.find(
                        (t) => t.account !== accountId && (isReceive ? t.amount < 0 : t.amount > 0),
                    );

                    return {
                        id: tx.transaction_id,
                        type: isReceive ? 'receive' : 'send',
                        status: 'confirmed',
                        amount,
                        token,
                        fiatAmount: 0,
                        fiatCurrency: 'USD' as const,
                        transactionId: tx.transaction_id,
                        fromAddress: isReceive ? (counterparty?.account || '') : accountId,
                        toAddress: isReceive ? accountId : (counterparty?.account || ''),
                        timestamp: tx.consensus_timestamp,
                    } satisfies Transaction;
                });

            setRecentTxs(mapped);

            // Generate simple daily stats from transactions
            const dayMap = new Map<string, number>();
            for (const tx of rawTxs) {
                const ts = parseFloat(tx.consensus_timestamp);
                if (isNaN(ts)) continue;
                const date = new Date(ts * 1000).toISOString().split('T')[0];
                const incoming = tx.transfers?.find((t) => t.account === accountId && t.amount > 0);
                const vol = incoming ? incoming.amount / 1e8 : 0;
                dayMap.set(date, (dayMap.get(date) || 0) + vol);
            }

            const dailyStats = Array.from(dayMap.entries())
                .sort(([a], [b]) => a.localeCompare(b))
                .slice(-7)
                .map(([date, totalVolume]) => ({
                    date,
                    totalVolume,
                    transactionCount: 1,
                }));

            setStats(dailyStats);
        } catch (e: any) {
            console.error('Failed to load dashboard stats', e);
            setError('Unable to load dashboard data.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [accountId]);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const totalWeeklyVolume = stats.reduce((acc, curr) => acc + curr.totalVolume, 0);

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <ScrollView 
                className="flex-1" 
                contentContainerStyle={{ paddingBottom: 40 }}
                refreshControl={
                    <RefreshControl 
                        refreshing={refreshing} 
                        onRefresh={onRefresh}
                        colors={['#3B82F6']}
                    />
                }
            >
                {/* Header */}
                <View className="flex-row justify-between items-center px-6 pt-4 pb-2">
                    <View className="flex-row items-center">
                        <View className="w-10 h-10 bg-primary rounded-xl items-center justify-center mr-3">
                            <Text className="text-white text-xl font-bold">P</Text>
                        </View>
                        <Text className="text-2xl font-bold text-slate-900">PayTag</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Notifications')}
                        className="w-10 h-10 bg-white rounded-full items-center justify-center border border-slate-100 relative"
                    >
                        <Ionicons name="notifications-outline" size={22} color="#64748B" />
                        {unreadCount > 0 && (
                            <View className="absolute -top-1 -right-1 bg-danger w-5 h-5 rounded-full items-center justify-center border-2 border-white">
                                <Text className="text-white text-[10px] font-bold">{unreadCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                <View className="p-6">
                    <View className="flex-row justify-between items-center mb-6">
                        <View>
                            <Text className="text-slate-500 font-medium">
                                {merchantConfig?.businessName || 'Weekly Revenue'}
                            </Text>
                            <Text className="text-3xl font-bold text-slate-900">
                                {formatCurrency(totalWeeklyVolume, 'USD')}
                            </Text>
                        </View>
                        <TouchableOpacity className="bg-primary/10 px-4 py-2 rounded-full">
                            <Text className="text-primary font-bold">This Week</Text>
                        </TouchableOpacity>
                    </View>

                    <Card variant="elevated" className="mb-8 p-0 overflow-hidden bg-white">
                        <View className="p-4 border-b border-slate-50">
                            <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs">Revenue Trend</Text>
                        </View>
                        <View className="h-[220px] p-4">
                            {stats.length > 0 ? (
                                <CartesianChart
                                    data={stats as any[]}
                                    xKey="date"
                                    yKeys={['totalVolume']}
                                    axisOptions={{
                                        tickCount: 7,
                                        formatXLabel: (value: any) => String(value).split('-')[2],
                                        formatYLabel: (value: any) => `$${(Number(value) / 1000).toFixed(1)}k`,
                                        labelColor: '#94A3B8',
                                        lineColor: '#F1F5F9',
                                    }}
                                >
                                    {({ points, chartBounds }) => (
                                        <Bar
                                            points={points.totalVolume as any}
                                            chartBounds={chartBounds}
                                            color="#3B82F6"
                                            roundedCorners={{ topLeft: 4, topRight: 4 }}
                                        />
                                    )}
                                </CartesianChart>
                            ) : (
                                <View className="flex-1 items-center justify-center">
                                    <Text className="text-slate-400">No data yet</Text>
                                </View>
                            )}
                        </View>
                    </Card>

                    <View className="flex-row space-x-4 mb-8">
                        <Card variant="outline" className="flex-1 bg-white">
                            <Text className="text-slate-500 text-xs font-bold uppercase mb-1">Total Tx</Text>
                            <Text className="text-2xl font-bold text-slate-900">{recentTxs.length}</Text>
                        </Card>
                        <Card variant="outline" className="flex-1 bg-white">
                            <Text className="text-slate-500 text-xs font-bold uppercase mb-1">Network</Text>
                            <Text className="text-2xl font-bold text-slate-900">Testnet</Text>
                        </Card>
                    </View>

                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-xl font-bold text-slate-900">Recent Transactions</Text>
                    </View>

                    {error ? (
                        <Card variant="outline" className="p-4 bg-white">
                            <Text className="text-danger text-sm font-medium">{error}</Text>
                        </Card>
                    ) : recentTxs.length > 0 ? (
                        <Card variant="outline" className="p-0 overflow-hidden bg-white">
                            {recentTxs.map((tx) => (
                                <TransactionItem 
                                    key={tx.id} 
                                    transaction={tx} 
                                    onPress={() => navigation.navigate('TransactionDetails', { transaction: tx })}
                                />
                            ))}
                        </Card>
                    ) : (
                        <Card variant="outline" className="p-8 items-center bg-white">
                            <Text className="text-slate-400">No transactions yet</Text>
                        </Card>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default DashboardScreen;
