import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Transaction } from '../../types/transaction.types';
import { Badge } from '../ui/Card';
import { formatCurrency, formatDate, shortenAddress } from '../../utils/formatters';

interface TransactionItemProps {
    transaction: Transaction;
    onPress?: () => void;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ transaction, onPress }) => {
    const getStatusVariant = (status: string): any => {
        switch (status) {
            case 'completed': return 'success';
            case 'pending': return 'warning';
            case 'expired': return 'danger';
            default: return 'neutral';
        }
    };

    return (
        <TouchableOpacity
            className="flex-row items-center justify-between p-4 bg-white border-b border-slate-100"
            onPress={onPress}
        >
            <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 bg-slate-50 rounded-full items-center justify-center mr-3">
                    <Text className="text-lg">💰</Text>
                </View>
                <View className="flex-1">
                    <View className="flex-row items-center">
                        <Text className="text-slate-900 font-bold mr-2">
                            {transaction.token} Payment
                        </Text>
                        <Badge
                            label={transaction.status}
                            variant={getStatusVariant(transaction.status)}
                        />
                    </View>
                    <Text className="text-slate-400 text-xs mt-0.5">
                        {formatDate(transaction.timestamp)} • {shortenAddress(transaction.fromAddress)}
                    </Text>
                </View>
            </View>

            <View className="items-end">
                <Text className="text-slate-900 font-bold text-base">
                    {formatCurrency(transaction.fiatAmount, transaction.fiatCurrency)}
                </Text>
                <Text className="text-slate-400 text-xs">
                    {transaction.amount} {transaction.token}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

export default TransactionItem;
