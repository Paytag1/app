import { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import * as LocalAuthentication from 'expo-local-authentication';
import { RootState } from '../store';
import { HederaService } from '../services/blockchain/hedera.service';
import { SaucerSwapService } from '../services/blockchain/saucerswap.service';
import { HCSService } from '../services/blockchain/hcs.service';
import { HEDERA_TOKEN_IDS, TokenSymbol } from '../types/blockchain.types';
import { TOKENS } from '../config/tokens.config';
import { PaymentExecution, PaymentRoute, SwapQuote, PayTagInvoice } from '../types/payment.types';

interface ExecutePaymentParams {
  invoice: PayTagInvoice;
  customerToken: TokenSymbol;
  route: PaymentRoute;
  swapQuote?: SwapQuote;
  customerAmount: string;
}

export const usePaymentExecution = () => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { accountId } = useSelector((state: RootState) => state.wallet);
  const { merchantConfig } = useSelector((state: RootState) => state.auth);

  const executePayment = useCallback(
    async (params: ExecutePaymentParams): Promise<PaymentExecution | null> => {
      const { invoice, customerToken, route, swapQuote, customerAmount } = params;

      setIsExecuting(true);
      setError(null);

      try {
        // Step 1: Biometric authentication
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        if (hasHardware) {
          const authResult = await LocalAuthentication.authenticateAsync({
            promptMessage: `Confirm payment of ${customerAmount} ${customerToken}`,
            fallbackLabel: 'Use PIN',
            disableDeviceFallback: false,
          });

          if (!authResult.success) {
            throw new Error('Biometric authentication failed');
          }
        }

        // Step 2: Execute the payment based on route
        let transactionId: string;

        if (route === 'DIRECT') {
          // Direct transfer — customer and merchant use the same token
          if (customerToken === 'HBAR') {
            transactionId = await HederaService.transferHbar(
              invoice.merchantAccountId,
              customerAmount,
            );
          } else {
            const tokenId = HEDERA_TOKEN_IDS.testnet[customerToken];
            const decimals = TOKENS[customerToken].decimals;
            const amount = Math.floor(parseFloat(customerAmount) * Math.pow(10, decimals));

            transactionId = await HederaService.transferToken(
              tokenId,
              invoice.merchantAccountId,
              amount,
            );
          }
        } else {
          // SWAP route — use SaucerSwap
          if (!swapQuote) {
            throw new Error('Swap quote is required for SWAP route');
          }

          transactionId = await SaucerSwapService.executeSwapAndTransfer(
            swapQuote,
            invoice.merchantAccountId,
          );
        }

        // Step 3: Build execution record
        const execution: PaymentExecution = {
          invoiceId: invoice.id,
          route,
          customerToken,
          merchantToken: invoice.desiredToken,
          customerAmount,
          merchantAmount: invoice.cryptoAmount,
          swapQuote,
          transactionId,
        };

        // Step 4: Publish payment receipt to HCS (best-effort)
        try {
          if (merchantConfig?.hcsTopicId) {
            const seqNum = await HCSService.publishPaymentReceipt(
              merchantConfig.hcsTopicId,
              execution,
            );
            execution.hcsReceiptSequence = seqNum;
          }
        } catch (hcsError) {
          console.warn('Failed to publish payment receipt to HCS:', hcsError);
        }

        setIsExecuting(false);
        return execution;
      } catch (err: any) {
        console.error('Payment execution error:', err);
        setError(err.message || 'Payment failed');
        setIsExecuting(false);
        return null;
      }
    },
    [accountId, merchantConfig],
  );

  return {
    executePayment,
    isExecuting,
    error,
    clearError: () => setError(null),
  };
};
