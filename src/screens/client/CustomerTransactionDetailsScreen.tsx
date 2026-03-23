import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/ui/Card';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { CustomerStackParamList } from '../../navigation/types';
import { HEDERA_CONFIG } from '../../config/hedera.config';

type CustomerTransactionDetailsRouteProp = RouteProp<CustomerStackParamList, 'CustomerTransactionDetails'>;

const CustomerTransactionDetailsScreen = () => {
    const route = useRoute<CustomerTransactionDetailsRouteProp>();
    const navigation = useNavigation();
    const { transaction } = route.params;

    const openInExplorer = () => {
        const url = `${HEDERA_CONFIG.explorerUrl}/transaction/${transaction.transactionId}`;
        Linking.openURL(url);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
            case 'confirmed':
                return 'text-success';
            case 'pending':
                return 'text-warning';
            case 'expired':
            case 'failed':
                return 'text-danger';
            default:
                return 'text-slate-500';
        }
    };

    const getStatusBg = (status: string) => {
        switch (status) {
            case 'completed':
            case 'confirmed':
                return 'bg-success/10';
            case 'pending':
                return 'bg-warning/10';
            case 'expired':
            case 'failed':
                return 'bg-danger/10';
            default:
                return 'bg-slate-100';
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-surface">
            {/* Header */}
            <View className="flex-row items-center px-6 py-4 bg-white border-b border-slate-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900">Transaction Details</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Status Card */}
                <Card variant="elevated" className="mb-6 p-6 bg-white items-center">
                    <View className={`w-16 h-16 rounded-full items-center justify-center mb-4 ${getStatusBg(transaction.status)}`}>
                        <Ionicons 
                            name={transaction.type === 'receive' ? 'arrow-down' : 'arrow-up'} 
                            size={32} 
                            color={transaction.type === 'receive' ? '#10B981' : '#3B82F6'} 
                        />
                    </View>
                    <Text className="text-3xl font-bold text-slate-900 mb-2">
                        {transaction.type === 'receive' ? '+' : '-'}{transaction.amount} {transaction.token}
                    </Text>
                    <Text className="text-slate-500 text-lg mb-3">
                        {formatCurrency(transaction.fiatAmount, transaction.fiatCurrency)}
                    </Text>
                    <View className={`px-4 py-2 rounded-full ${getStatusBg(transaction.status)}`}>
                        <Text className={`font-bold uppercase text-xs ${getStatusColor(transaction.status)}`}>
                            {transaction.status}
                        </Text>
                    </View>
                </Card>

                {/* Transaction Info */}
                <Card variant="outline" className="mb-6 p-0 overflow-hidden bg-white">
                    <View className="p-4 border-b border-slate-50">
                        <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs">Transaction Info</Text>
                    </View>
                    
                    <View className="p-4 border-b border-slate-50">
                        <Text className="text-slate-500 text-sm mb-1">Type</Text>
                        <Text className="text-slate-900 font-bold capitalize">{transaction.type}</Text>
                    </View>

                    <View className="p-4 border-b border-slate-50">
                        <Text className="text-slate-500 text-sm mb-1">Date & Time</Text>
                        <Text className="text-slate-900 font-bold">
                            {transaction.timestamp ? formatDate(transaction.timestamp) : 'N/A'}
                        </Text>
                    </View>

                    <View className="p-4 border-b border-slate-50">
                        <Text className="text-slate-500 text-sm mb-1">From</Text>
                        <Text className="text-slate-900 font-mono text-xs">{transaction.fromAddress}</Text>
                    </View>

                    <View className="p-4 border-b border-slate-50">
                        <Text className="text-slate-500 text-sm mb-1">To</Text>
                        <Text className="text-slate-900 font-mono text-xs">{transaction.toAddress}</Text>
                    </View>

                    <View className="p-4">
                        <Text className="text-slate-500 text-sm mb-1">Transaction ID</Text>
                        <Text className="text-slate-900 font-mono text-xs">{transaction.transactionId}</Text>
                    </View>
                </Card>

                {/* Additional Info */}
                {transaction.note && (
                    <Card variant="outline" className="mb-6 p-4 bg-white">
                        <Text className="text-slate-500 text-sm mb-1">Note</Text>
                        <Text className="text-slate-900">{transaction.note}</Text>
                    </Card>
                )}

                {/* Actions */}
                <TouchableOpacity
                    onPress={openInExplorer}
                    className="flex-row items-center justify-center bg-primary/10 py-4 rounded-2xl border border-primary/20 mb-4"
                >
                    <Ionicons name="open-outline" size={20} color="#3B82F6" style={{ marginRight: 8 }} />
                    <Text className="text-primary font-bold">View on HashScan</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default CustomerTransactionDetailsScreen;
