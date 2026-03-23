const operatorId = process.env.EXPO_PUBLIC_HEDERA_SPONSOR_ID || process.env.EXPO_PUBLIC_HEDERA_OPERATOR_ID || '0.0.8086981';
const operatorKey = process.env.EXPO_PUBLIC_HEDERA_SPONSOR_KEY || process.env.EXPO_PUBLIC_HEDERA_OPERATOR_KEY || '3030020100300706052b8104000a04220420cab0365cd6d4601ae86783123bd2bea95b884e927bd5f40b81cdedacbd700dba';

export const HEDERA_CONFIG = {
  network: 'testnet' as const,
  mirrorNodeUrl: process.env.EXPO_PUBLIC_HEDERA_MIRROR_NODE || 'https://testnet.mirrornode.hedera.com',
  hashioUrl: 'https://testnet.hashio.io/api',
  explorerUrl: 'https://hashscan.io/testnet',
  chainIdHex: '0x128', // 296
  operatorId,
  operatorKey,
};

export const SAUCERSWAP_CONFIG = {
  apiUrl: 'https://api.saucerswap.finance',
  routerAddress: '0.0.3949061',  // SaucerSwap V2 router on testnet
  whbarTokenId: '0.0.15057',     // Wrapped HBAR on testnet
};

// Sponsored account creation fee in HBAR
export const SPONSOR_FEE_HBAR = 0.5;

// Protocol fee in basis points (50 = 0.50%)
export const PROTOCOL_FEE_BPS = 50;
