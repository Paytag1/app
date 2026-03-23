import {
  Client, AccountId, PrivateKey, TransferTransaction, Hbar,
  AccountCreateTransaction, TokenAssociateTransaction,
  AccountBalanceQuery,
} from '@hashgraph/sdk';
import { HDWalletService } from '../wallet/hdWallet.service';
import { SecureStorageService, SECURE_KEYS } from '../wallet/secureStorage.service';
import { HEDERA_CONFIG } from '../../config/hedera.config';
import { TokenSymbol, HEDERA_TOKEN_IDS } from '../../types/blockchain.types';

const getClient = (): Client => {
  return Client.forTestnet();
};

/**
 * Get an operator client using the stored wallet key and account ID.
 */
const getOperatorClient = async (): Promise<Client> => {
  const client = getClient();

  const { privateKey } = await HDWalletService.deriveHederaKey(0);
  const accountId = await SecureStorageService.getItem(SECURE_KEYS.HEDERA_ACCOUNT_ID);

  if (accountId && privateKey) {
    client.setOperator(accountId, PrivateKey.fromStringECDSA(privateKey));
  } else {
    throw new Error('No wallet configured. Please set up your wallet first.');
  }

  return client;
};

/**
 * Get an operator client using the pre-funded sponsor account (for account creation).
 */
const getSponsorClient = (): Client => {
  const client = getClient();
  const operatorId = HEDERA_CONFIG.operatorId;
  const operatorKey = HEDERA_CONFIG.operatorKey;

  console.log('Sponsor Config Check:', {
    hasOperatorId: !!operatorId,
    hasOperatorKey: !!operatorKey,
    operatorId: operatorId || 'MISSING',
    keyLength: operatorKey?.length || 0,
  });

  if (!operatorId || !operatorKey) {
    throw new Error(`Sponsor operator not configured in environment variables. ID: ${operatorId || 'MISSING'}, Key: ${operatorKey ? 'EXISTS' : 'MISSING'}`);
  }

  try {
    // Try DER format first (starts with 302e or 3030)
    const key = operatorKey.startsWith('302') 
      ? PrivateKey.fromStringDer(operatorKey)
      : PrivateKey.fromStringECDSA(operatorKey);
    
    client.setOperator(operatorId, key);
  } catch (error) {
    throw new Error(`Failed to parse operator key: ${error}`);
  }

  return client;
};

/**
 * Create a sponsored Hedera account for a new user.
 * The sponsor account pays the creation fee.
 */
const createSponsoredAccount = async (ecdsaPublicKeyHex: string): Promise<string> => {
  const client = getSponsorClient();

  const publicKey = PrivateKey.fromStringECDSA(ecdsaPublicKeyHex).publicKey;

  const tx = new AccountCreateTransaction()
    .setKey(publicKey)
    .setInitialBalance(new Hbar(0.5))
    .setMaxAutomaticTokenAssociations(10);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  if (!receipt.accountId) {
    throw new Error('Account creation failed — no account ID returned');
  }

  const accountId = receipt.accountId.toString();

  // Store account ID in secure storage
  await SecureStorageService.saveItem(SECURE_KEYS.HEDERA_ACCOUNT_ID, accountId);

  return accountId;
};

/**
 * Create a Hedera account using the derived private key directly.
 */
const createAccountWithKey = async (): Promise<string> => {
  const client = getSponsorClient();
  const { privateKey: privKeyHex } = await HDWalletService.deriveHederaKey(0);

  const privateKey = PrivateKey.fromStringECDSA(privKeyHex);
  const publicKey = privateKey.publicKey;

  const tx = new AccountCreateTransaction()
    .setKey(publicKey)
    .setInitialBalance(new Hbar(0.5))
    .setMaxAutomaticTokenAssociations(10);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  if (!receipt.accountId) {
    throw new Error('Account creation failed — no account ID returned');
  }

  const accountId = receipt.accountId.toString();
  await SecureStorageService.saveItem(SECURE_KEYS.HEDERA_ACCOUNT_ID, accountId);

  return accountId;
};

/**
 * Get the account balance using the SDK.
 */
const getAccountBalance = async (accountId: string): Promise<Record<TokenSymbol, string>> => {
  const client = getClient();
  const balance = await new AccountBalanceQuery()
    .setAccountId(AccountId.fromString(accountId))
    .execute(client);

  const balances: Record<TokenSymbol, string> = {
    HBAR: balance.hbars.toString(),
    USDC: '0',
    USDT: '0',
    SAUCE: '0',
  };

  // Check HTS token balances
  const tokenMap = balance.tokens;
  if (tokenMap) {
    const tokenIds = HEDERA_TOKEN_IDS.testnet;
    for (const [symbol, tokenId] of Object.entries(tokenIds)) {
      if (symbol === 'HBAR') continue;
      try {
        const tokenBal = tokenMap.get(tokenId);
        if (tokenBal) {
          balances[symbol as TokenSymbol] = tokenBal.toString();
        }
      } catch {
        // Token not associated or no balance
      }
    }
  }

  return balances;
};

/**
 * Associate an HTS token with the user's account.
 */
const associateToken = async (tokenId: string): Promise<string> => {
  const client = await getOperatorClient();

  const tx = new TokenAssociateTransaction()
    .setAccountId(client.operatorAccountId!)
    .setTokenIds([tokenId]);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  return receipt.status.toString();
};

/**
 * Transfer HBAR to an account.
 */
const transferHbar = async (toAccountId: string, hbarAmount: string): Promise<string> => {
  const client = await getOperatorClient();

  const tx = new TransferTransaction()
    .addHbarTransfer(client.operatorAccountId!, new Hbar(-Number(hbarAmount)))
    .addHbarTransfer(AccountId.fromString(toAccountId), new Hbar(Number(hbarAmount)));

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  if (receipt.status.toString() !== 'SUCCESS') {
    throw new Error(`HBAR transfer failed: ${receipt.status.toString()}`);
  }

  return response.transactionId.toString();
};

/**
 * Transfer an HTS token to an account.
 */
const transferToken = async (
  tokenId: string,
  toAccountId: string,
  amount: number,
): Promise<string> => {
  const client = await getOperatorClient();

  const tx = new TransferTransaction()
    .addTokenTransfer(tokenId, client.operatorAccountId!.toString(), -amount)
    .addTokenTransfer(tokenId, toAccountId, amount);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  if (receipt.status.toString() !== 'SUCCESS') {
    throw new Error(`Token transfer failed: ${receipt.status.toString()}`);
  }

  return response.transactionId.toString();
};

/**
 * Look up a Hedera account by EVM address alias via Mirror Node.
 */
const lookupAccountByEvmAddress = async (evmAddress: string): Promise<string | null> => {
  try {
    const url = `${HEDERA_CONFIG.mirrorNodeUrl}/api/v1/accounts/${evmAddress}`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = await response.json();
    return data.account || null;
  } catch {
    return null;
  }
};

export const HederaService = {
  getClient,
  getOperatorClient,
  getSponsorClient,
  createSponsoredAccount,
  createAccountWithKey,
  getAccountBalance,
  associateToken,
  transferHbar,
  transferToken,
  lookupAccountByEvmAddress,
};
