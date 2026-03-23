import { TokenSymbol } from './blockchain.types';

export type PaymentStatus =
  | 'idle'
  | 'pending'         // QR shown, waiting for customer to scan
  | 'broadcasting'    // TX submitted by customer
  | 'confirming'      // TX submitted to Hedera
  | 'confirmed'       // Hedera consensus reached
  | 'expired'         // Timer ran out
  | 'failed';

export type PaymentRoute = 'DIRECT' | 'SWAP';

export interface SwapQuote {
  inputToken: TokenSymbol;
  outputToken: TokenSymbol;
  inputAmount: string;
  outputAmount: string;
  priceImpact: number;
  route: string[];            // SaucerSwap pool path
  expiresAt: string;
}

export interface PayTagInvoice {
  id: string;
  merchantAccountId: string;
  merchantName: string;
  desiredToken: TokenSymbol;
  fiatAmount: number;
  fiatCurrency: 'USD';
  cryptoAmount: string;       // amount in desiredToken
  expiresAt: string;
  createdAt: string;
  status: PaymentStatus;
  hcsSequenceNumber?: number;
  note?: string;
}

export interface PayTagQRPayload {
  version: '2';
  invoiceId: string;
  merchantAccountId: string;
  merchantName: string;
  desiredToken: TokenSymbol;
  amount: string;
  fiatAmount: number;
  note?: string;
  expiresAt: string;
}

export interface PaymentExecution {
  invoiceId: string;
  route: PaymentRoute;
  customerToken: TokenSymbol;
  merchantToken: TokenSymbol;
  customerAmount: string;
  merchantAmount: string;
  swapQuote?: SwapQuote;
  transactionId?: string;     // Hedera transaction ID (0.0.XXXXX@timestamp)
  hcsReceiptSequence?: number;
}

export interface PaymentState {
  currentInvoice: PayTagInvoice | null;
  currentExecution: PaymentExecution | null;
  isLoading: boolean;
  error: string | null;
}
