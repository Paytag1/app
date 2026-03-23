import { HederaToken, TokenSymbol, HEDERA_TOKEN_IDS } from '../types/blockchain.types';

export const TOKENS: Record<TokenSymbol, HederaToken> = {
  HBAR: {
    symbol: 'HBAR',
    name: 'Hedera',
    decimals: 8,
    tokenId: HEDERA_TOKEN_IDS.testnet.HBAR,
    coingeckoId: 'hedera-hashgraph',
    logoUri: 'https://cryptologos.cc/logos/hedera-hbar-logo.png?v=040',
    isNative: true,
  },
  USDC: {
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    tokenId: HEDERA_TOKEN_IDS.testnet.USDC,
    coingeckoId: 'usd-coin',
    logoUri: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png?v=040',
    isNative: false,
  },
  USDT: {
    symbol: 'USDT',
    name: 'Tether',
    decimals: 6,
    tokenId: HEDERA_TOKEN_IDS.testnet.USDT,
    coingeckoId: 'tether',
    logoUri: 'https://cryptologos.cc/logos/tether-usdt-logo.png?v=040',
    isNative: false,
  },
  SAUCE: {
    symbol: 'SAUCE',
    name: 'SaucerSwap',
    decimals: 6,
    tokenId: HEDERA_TOKEN_IDS.testnet.SAUCE,
    coingeckoId: 'saucerswap',
    logoUri: 'https://www.saucerswap.finance/images/tokens/sauce.svg',
    isNative: false,
  },
};

export const TOKEN_LIST: HederaToken[] = Object.values(TOKENS);

export const getToken = (symbol: TokenSymbol): HederaToken => TOKENS[symbol];
