import * as bip39 from 'bip39';
import { BIP32Factory } from 'bip32';
import ecc from '@bitcoinerlab/secp256k1';
import { PrivateKey } from '@hashgraph/sdk';
import { SecureStorageService, SECURE_KEYS } from './secureStorage.service';

const bip32 = BIP32Factory(ecc);

const generateMnemonic = (): string => {
  return bip39.generateMnemonic(256); // 24 words
};

const getMnemonic = async (): Promise<string | null> => {
  return await SecureStorageService.getItem(SECURE_KEYS.MNEMONIC);
};

const saveMnemonic = async (mnemonic: string) => {
  await SecureStorageService.saveItem(SECURE_KEYS.MNEMONIC, mnemonic);
};

/**
 * Derive a Hedera ECDSA key from the stored mnemonic.
 * Uses BIP-44 path m/44'/60'/0'/0/index (ECDSA secp256k1, same as EVM).
 * Hedera supports ECDSA keys natively — the EVM address serves as an account alias.
 */
const deriveHederaKey = async (index: number = 0): Promise<{
  evmAddress: string;
  privateKey: string;
  publicKey: string;
}> => {
  const mnemonic = await getMnemonic();
  if (!mnemonic) throw new Error('No mnemonic found');

  const seed = await bip39.mnemonicToSeed(mnemonic);
  const root = bip32.fromSeed(seed);
  const path = `m/44'/60'/0'/0/${index}`;
  const child = root.derivePath(path);

  if (!child.privateKey) throw new Error('Failed to derive private key');

  const privateKeyHex = Buffer.from(child.privateKey).toString('hex');
  const publicKeyHex = Buffer.from(child.publicKey).toString('hex');

  // Derive real EVM address: keccak256(uncompressed_pubkey)[-20 bytes] via Hedera SDK
  const hederaPrivKey = PrivateKey.fromStringECDSA(privateKeyHex);
  const evmAddress = '0x' + hederaPrivKey.publicKey.toEvmAddress();

  return {
    evmAddress,
    privateKey: privateKeyHex,
    publicKey: publicKeyHex,
  };
};

export const HDWalletService = {
  generateMnemonic,
  getMnemonic,
  saveMnemonic,
  deriveHederaKey,
};
