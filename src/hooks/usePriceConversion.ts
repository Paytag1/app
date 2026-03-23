import { useState, useEffect, useCallback } from 'react';
import { PriceOracleService } from '../services/blockchain/priceOracle.service';
import { TokenSymbol } from '../types/blockchain.types';

const ALL_TOKENS: TokenSymbol[] = ['HBAR', 'USDC', 'USDT', 'SAUCE'];

export const usePriceConversion = () => {
  const [prices, setPrices] = useState<Record<TokenSymbol, number>>({
    HBAR: 0.07,
    USDC: 1,
    USDT: 1,
    SAUCE: 0.02,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await PriceOracleService.fetchPrices(ALL_TOKENS);
      setPrices(result);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch prices');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, [fetchPrices]);

  const convertFiatToCrypto = useCallback(
    (fiatAmount: number, token: TokenSymbol): string => {
      return PriceOracleService.convertFiatToCrypto(fiatAmount, prices[token]);
    },
    [prices],
  );

  const convertCryptoToFiat = useCallback(
    (cryptoAmount: string, token: TokenSymbol): number => {
      return PriceOracleService.convertCryptoToFiat(cryptoAmount, prices[token]);
    },
    [prices],
  );

  return {
    prices,
    isLoading,
    error,
    convertFiatToCrypto,
    convertCryptoToFiat,
    refresh: fetchPrices,
  };
};
