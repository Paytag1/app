import { Transaction, DailyStats } from '../types/transaction.types';
import { TokenSymbol } from '../types/blockchain.types';
import { subDays, format } from 'date-fns';

export const generateMockTransactions = (count: number = 10): Transaction[] => {
    const transactions: Transaction[] = [];
    const tokens: TokenSymbol[] = ['HBAR', 'USDC', 'USDT', 'SAUCE'];
    const statuses: any[] = ['confirmed', 'pending', 'expired'];

    for (let i = 0; i < count; i++) {
        const accountNum = Math.floor(Math.random() * 99999);
        transactions.push({
            id: `tx_${Math.random().toString(36).substr(2, 9)}`,
            type: 'receive',
            status: statuses[Math.floor(Math.random() * statuses.length)],
            amount: (Math.random() * 100).toFixed(4),
            token: tokens[Math.floor(Math.random() * tokens.length)],
            fiatAmount: parseFloat((Math.random() * 1000).toFixed(2)),
            fiatCurrency: 'USD',
            transactionId: `0.0.${accountNum}@${Math.floor(Date.now() / 1000)}.000000000`,
            fromAddress: `0.0.${accountNum}`,
            toAddress: `0.0.${accountNum + 1}`,
            timestamp: subDays(new Date(), Math.floor(Math.random() * 7)).toISOString(),
            note: 'Coffee & Sandwich',
        });
    }

    return transactions.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const generateMockStats = (days: number = 7): DailyStats[] => {
    const stats: DailyStats[] = [];
    for (let i = days; i >= 0; i--) {
        stats.push({
            date: format(subDays(new Date(), i), 'yyyy-MM-dd'),
            totalVolume: Math.floor(Math.random() * 5000) + 1000,
            transactionCount: Math.floor(Math.random() * 50) + 10,
        });
    }
    return stats;
};
