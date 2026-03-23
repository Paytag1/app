import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { CustomerStackParamList } from '../../navigation/types';
import TransactionItem from '../../components/vendor/TransactionItem';
import EmptyState from '../../components/ui/EmptyState';
import { Transaction } from '../../types/transaction.types';
import { MirrorNodeService } from '../../services/blockchain/mirrorNode.service';
import { HEDERA_TOKEN_IDS, TokenSymbol } from '../../types/blockchain.types';

const TOKEN_ID_TO_SYMBOL: Record<string, TokenSymbol> = Object.fromEntries(
    Object.entries(HEDERA_TOKEN_IDS.testnet)
        .filter(([sym]) => sym !== 'HBAR')
        .map(([sym, id]) => [id, sym as TokenSymbol]),
);

const CustomerTransactionsScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
    const [refreshing, setRefreshing] = useState(false);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [error, setError] = useState<string | null>(null);
    const { accountId } = useSelector((state: RootState) => state.wallet);

    const load = async () => {
        if (!accountId) return;
        try {
            setError(null);
            const rawTxs = await MirrorNodeService.getTransactions(accountId, {
                limit: 50,
                order: 'desc',
            });

            const mapped: Transaction[] = rawTxs
                .filter((tx) => tx.result === 'SUCCESS')
                .map((tx) => {
                    // Determine if this is incoming or outgoing
                    const hbarTransfer = tx.transfers?.find((t) => t.account === accountId);
                    const isReceive = hbarTransfer ? hbarTransfer.amount > 0 : false;

                    // Check for token transfers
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

            setTransactions(mapped);
        } catch (e: any) {
            console.error('Failed to load transactions', e);
            setError('Unable to load transactions.');
        }
    };

    useEffect(() => {
        load();
    }, [accountId]);

    const onRefresh = async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
    };

    return (
        <SafeAreaView className="flex-1 bg-surface">
            {/* Header */}
            <View className="flex-row items-center px-6 py-4 bg-white border-b border-slate-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900 flex-1">Transaction History</Text>
                <TouchableOpacity>
                    <Ionicons name="filter-outline" size={24} color="#3B82F6" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={transactions}
                renderItem={({ item }) => (
                    <TransactionItem
                        transaction={item}
                        onPress={() => navigation.navigate('CustomerTransactionDetails', { transaction: item })}
                    />
                )}
                keyExtractor={(item) => item.id}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#3B82F6']} />
                }
                contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
                ListEmptyComponent={
                    error ? (
                        <View className="flex-1 justify-center items-center px-6 py-8">
                            <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
                            <Text className="text-danger font-medium text-center mb-2 mt-4">{error}</Text>
                            <TouchableOpacity onPress={onRefresh} className="mt-4">
                                <Text className="text-primary font-bold">Try again</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <EmptyState
                            title="No Transactions Yet"
                            description="Your payment history will appear here once you make your first payment."
                            icon="💳"
                        />
                    )
                }
            />
        </SafeAreaView>
    );
};

export default CustomerTransactionsScreen;
