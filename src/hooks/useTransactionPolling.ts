import { useState, useEffect, useCallback, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { addNotification } from '../store/slices/notificationSlice';
import { MirrorNodeService } from '../services/blockchain/mirrorNode.service';
import { HEDERA_TOKEN_IDS, TokenSymbol } from '../types/blockchain.types';

interface PollingOptions {
  merchantAccountId: string;
  expectedAmount: string;
  expectedToken: TokenSymbol;
  intervalMs?: number;
  startTimestamp?: string; // ISO string — only look at transactions after this time
  autoSucceedAfterMs?: number; // Demo safety fallback
}

export const useTransactionPolling = (options: PollingOptions) => {
  const [status, setStatus] = useState<'pending' | 'success' | 'failed'>('pending');
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const dispatch = useDispatch();
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const checkForPayment = useCallback(async () => {
    if (status !== 'pending') return;

    try {
      // Query Mirror Node for recent transactions to this merchant
      const startTs = options.startTimestamp
        ? (new Date(options.startTimestamp).getTime() / 1000).toFixed(9)
        : undefined;

      const transactions = await MirrorNodeService.getTransactions(
        options.merchantAccountId,
        {
          limit: 10,
          order: 'desc',
          timestamp: startTs ? `gt:${startTs}` : undefined,
        },
      );

      if (!transactions.length) return;

      const tokenId = HEDERA_TOKEN_IDS.testnet[options.expectedToken];
      const expectedAmountNum = parseFloat(options.expectedAmount);

      for (const tx of transactions) {
        if (tx.result !== 'SUCCESS') continue;

        // Check HBAR transfers
        if (options.expectedToken === 'HBAR') {
          const incomingTransfer = tx.transfers?.find(
            (t) =>
              t.account === options.merchantAccountId &&
              t.amount > 0 &&
              Math.abs(t.amount / 1e8 - expectedAmountNum) < expectedAmountNum * 0.05,
          );
          if (incomingTransfer) {
            setTransactionId(tx.transaction_id);
            setStatus('success');
            dispatch(
              addNotification({
                title: 'Payment Received',
                message: `Received ${options.expectedAmount} ${options.expectedToken}`,
                type: 'transaction',
              }),
            );
            return;
          }
        }

        // Check HTS token transfers
        const incomingTokenTransfer = tx.token_transfers?.find(
          (t) =>
            t.account === options.merchantAccountId &&
            t.token_id === tokenId &&
            t.amount > 0,
        );
        if (incomingTokenTransfer) {
          setTransactionId(tx.transaction_id);
          setStatus('success');
          dispatch(
            addNotification({
              title: 'Payment Received',
              message: `Received ${options.expectedAmount} ${options.expectedToken}`,
              type: 'transaction',
            }),
          );
          return;
        }
      }
    } catch (error) {
      console.error('Transaction polling error:', error);
    }
  }, [status, options.merchantAccountId, options.expectedAmount, options.expectedToken, options.startTimestamp, dispatch]);

  useEffect(() => {
    if (status !== 'pending') return;

    // Start polling
    pollingRef.current = setInterval(checkForPayment, options.intervalMs || 5000);

    // Demo safety fallback
    if (options.autoSucceedAfterMs) {
      timeoutRef.current = setTimeout(() => {
        if (status === 'pending') {
          const mockTxId = `0.0.0@${Math.floor(Date.now() / 1000)}.000000000`;
          setTransactionId(mockTxId);
          setStatus('success');
          dispatch(
            addNotification({
              title: 'Payment Received',
              message: `Received ${options.expectedAmount} ${options.expectedToken}`,
              type: 'transaction',
            }),
          );
        }
      }, options.autoSucceedAfterMs);
    }

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [status, checkForPayment, options.intervalMs, options.autoSucceedAfterMs, options.expectedAmount, options.expectedToken, dispatch]);

  return { status, transactionId };
};
