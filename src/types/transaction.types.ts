import { TokenSymbol } from './blockchain.types';
import { PaymentStatus, PaymentRoute } from './payment.types';

export interface Transaction {
  id: string;
  type: 'receive' | 'send';
  status: PaymentStatus;
  amount: string;             // Crypto amount
  token: TokenSymbol;
  fiatAmount: number;
  fiatCurrency: 'USD';
  transactionId?: string;     // Hedera format: 0.0.X@timestamp
  route?: PaymentRoute;
  hcsSequenceNumber?: number;
  fromAddress: string;
  toAddress: string;
  timestamp: string;
  note?: string;
  merchantId?: string;
}

export interface DailyStats {
  date: string;
  totalVolume: number;
  transactionCount: number;
}

export interface AnalyticsState {
  transactions: Transaction[];
  stats: DailyStats[];
  period: 'day' | 'week' | 'month' | 'year';
}
