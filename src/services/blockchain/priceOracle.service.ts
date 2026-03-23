import { TokenSymbol } from '../../types/blockchain.types';

// Fallback prices — used directly (no CoinGecko API calls)
const FALLBACK_PRICES: Record<TokenSymbol, number> = {
  HBAR: 0.09314,
  USDC: 1.0,
  USDT: 1.0,
  SAUCE: 0.02,
};

const fetchPrices = async (
  _tokens: TokenSymbol[]
): Promise<Record<TokenSymbol, number>> => {
  return FALLBACK_PRICES;
};

const convertFiatToCrypto = (
  fiatAmount: number,
  tokenPriceInFsd: number
): string => {
  if (tokenPriceInFsd === 0) return '0';
  return (fiatAmount / tokenPriceInFsd).toString();
};

const convertCryptoToFiat = (
  cryptoAmount: string,
  tokenPriceInUsd: number
): number => {
  const amount = parseFloat(cryptoAmount);
  if (isNaN(amount)) return 0;
  return amount * tokenPriceInUsd;
};

export const PriceOracleService = {
  fetchPrices,
  convertFiatToCrypto,
  convertCryptoToFiat,
};
