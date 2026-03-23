import { HEDERA_CONFIG } from '../../config/hedera.config';

const BASE_URL = HEDERA_CONFIG.mirrorNodeUrl;

interface MirrorNodeBalance {
  account: string;
  balance: number;
  tokens: Array<{ token_id: string; balance: number }>;
}

interface MirrorNodeTransaction {
  transaction_id: string;
  consensus_timestamp: string;
  transfers: Array<{ account: string; amount: number }>;
  token_transfers: Array<{ token_id: string; account: string; amount: number }>;
  result: string;
  name: string;
  memo_base64?: string;
}

interface MirrorNodeAccount {
  account: string;
  balance: { balance: number; tokens: Array<{ token_id: string; balance: number }> };
  key: { key: string; _type: string };
  alias?: string;
  evm_address?: string;
}

interface TopicMessage {
  sequence_number: number;
  consensus_timestamp: string;
  message: string; // base64 encoded
  topic_id: string;
}

/**
 * Get account balances from Mirror Node REST API.
 */
const getAccountBalances = async (accountId: string): Promise<MirrorNodeBalance | null> => {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/balances?account.id=${accountId}&limit=1`);
    if (!response.ok) return null;
    const data = await response.json();
    return data.balances?.[0] || null;
  } catch (error) {
    console.error('Mirror Node balance query failed:', error);
    return null;
  }
};

/**
 * Get account info from Mirror Node.
 */
const getAccountInfo = async (accountId: string): Promise<MirrorNodeAccount | null> => {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/accounts/${accountId}`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Mirror Node account info query failed:', error);
    return null;
  }
};

/**
 * Look up an account by EVM alias address.
 */
const getAccountByAlias = async (evmAlias: string): Promise<MirrorNodeAccount | null> => {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/accounts/${evmAlias}`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Mirror Node account alias lookup failed:', error);
    return null;
  }
};

/**
 * Get recent transactions for an account.
 */
const getTransactions = async (
  accountId: string,
  params?: { limit?: number; order?: 'asc' | 'desc'; transactionType?: string; timestamp?: string },
): Promise<MirrorNodeTransaction[]> => {
  try {
    const queryParams = new URLSearchParams();
    queryParams.set('account.id', accountId);
    queryParams.set('limit', String(params?.limit || 25));
    queryParams.set('order', params?.order || 'desc');
    if (params?.transactionType) {
      queryParams.set('transactiontype', params.transactionType);
    }
    if (params?.timestamp) {
      queryParams.set('timestamp', params.timestamp);
    }

    const response = await fetch(`${BASE_URL}/api/v1/transactions?${queryParams.toString()}`);
    if (!response.ok) return [];
    const data = await response.json();
    return data.transactions || [];
  } catch (error) {
    console.error('Mirror Node transactions query failed:', error);
    return [];
  }
};

/**
 * Get a specific transaction by ID.
 */
const getTransactionById = async (transactionId: string): Promise<MirrorNodeTransaction | null> => {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/transactions/${transactionId}`);
    if (!response.ok) return null;
    const data = await response.json();
    return data.transactions?.[0] || null;
  } catch (error) {
    console.error('Mirror Node transaction lookup failed:', error);
    return null;
  }
};

/**
 * Get messages from an HCS topic.
 */
const getTopicMessages = async (
  topicId: string,
  params?: { limit?: number; sequenceNumber?: number; order?: 'asc' | 'desc' },
): Promise<TopicMessage[]> => {
  try {
    const queryParams = new URLSearchParams();
    queryParams.set('limit', String(params?.limit || 25));
    queryParams.set('order', params?.order || 'desc');
    if (params?.sequenceNumber) {
      queryParams.set('sequencenumber', `gt:${params.sequenceNumber}`);
    }

    const response = await fetch(`${BASE_URL}/api/v1/topics/${topicId}/messages?${queryParams.toString()}`);
    if (!response.ok) return [];
    const data = await response.json();
    return data.messages || [];
  } catch (error) {
    console.error('Mirror Node topic messages query failed:', error);
    return [];
  }
};

/**
 * Check if Mirror Node is reachable (health check).
 */
const checkHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/network/supply`, { method: 'GET' });
    return response.ok;
  } catch {
    return false;
  }
};

export const MirrorNodeService = {
  getAccountBalances,
  getAccountInfo,
  getAccountByAlias,
  getTransactions,
  getTransactionById,
  getTopicMessages,
  checkHealth,
};
