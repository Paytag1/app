import { TokenSymbol } from './blockchain.types';

export type UserRole = 'merchant' | 'customer';

export interface PayTagUser {
  role: UserRole;
  hederaAccountId: string;     // 0.0.XXXXX
  publicKey: string;
  displayName?: string;        // merchant business name or customer name
  createdAt: string;
}

export interface MerchantConfig {
  businessName: string;
  category: string;
  desiredToken: TokenSymbol;   // what the merchant wants to receive
  slippageBps: number;         // basis points, e.g. 100 = 1%
  invoiceExpirySeconds: number;
  hcsTopicId?: string;         // merchant's HCS topic for receipts
  hashnsName?: string;         // e.g. coffeeshop.hbar
}

export interface AuthState {
  user: PayTagUser | null;
  merchantConfig: MerchantConfig | null;
  isWalletCreated: boolean;
  isLoading: boolean;
  error: string | null;
}
