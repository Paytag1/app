export type HederaNetwork = 'testnet';

export type TokenSymbol = 'HBAR' | 'USDC' | 'USDT' | 'SAUCE';

export type FiatCurrency = 'USD';

export const HEDERA_TOKEN_IDS: Record<HederaNetwork, Record<TokenSymbol, string>> = {
  testnet: {
    HBAR: 'HBAR',           // native — no token ID
    USDC: '0.0.429274',     // testnet USDC
    USDT: '0.0.429279',     // testnet USDT
    SAUCE: '0.0.4691024',   // testnet SAUCE
  },
};

export interface HederaToken {
  symbol: TokenSymbol;
  name: string;
  decimals: number;
  tokenId: string;          // testnet token ID
  coingeckoId: string;
  logoUri: string;
  isNative: boolean;
}

export interface HederaWallet {
  accountId: string | null;   // 0.0.XXXXX format
  evmAddress: string;         // derived EVM alias
  publicKey: string;          // DER-encoded
  associatedTokens: TokenSymbol[];
  balances: Record<TokenSymbol, string>;
}

export interface WalletState {
  accountId: string | null;
  evmAddress: string | null;
  publicKey: string | null;
  balances: Record<TokenSymbol, string>;
  associatedTokens: TokenSymbol[];
  isLoading: boolean;
  error: string | null;
}
