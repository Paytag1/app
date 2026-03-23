# PayTag — Deployment Guide

## Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Hedera Testnet account: [portal.hedera.com](https://portal.hedera.com)
- CoinGecko API key: [coingecko.com](https://www.coingecko.com/en/api)
- Android/iOS device or emulator (Expo Go app installed)

## Step 1: Clone & Install

```bash
git clone <repository-url>
cd chainpay-main
npm install
```

## Step 2: Hedera Testnet Setup

1. Go to [portal.hedera.com](https://portal.hedera.com) and create a testnet account
2. Note your **Account ID** (e.g., `0.0.12345`) and **Private Key** (DER-encoded hex)
3. Fund your account with testnet HBAR via the portal faucet

## Step 3: Environment Configuration

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
EXPO_PUBLIC_HEDERA_OPERATOR_ID=0.0.12345
EXPO_PUBLIC_HEDERA_OPERATOR_KEY=302e020100300506032b657004220420...
EXPO_PUBLIC_HEDERA_MIRROR_NODE=https://testnet.mirrornode.hedera.com
EXPO_PUBLIC_COINGECKO_API_KEY=CG-your-api-key
```

## Step 4: Run the App

```bash
# Start Expo development server
npx expo start

# Run on Android
npx expo start --android

# Run on iOS
npx expo start --ios
```

## Step 5: Verify Deployment

1. App launches to onboarding screen
2. Complete wallet setup — verify a Hedera account ID is generated
3. Create a test invoice — verify HCS message appears on Mirror Node
4. Check balances load from Mirror Node

## Production Build

```bash
# Android APK
npx expo export --platform android

# iOS (requires Apple Developer account)
npx expo export --platform ios
```

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `EXPO_PUBLIC_HEDERA_OPERATOR_ID` | Yes | Hedera testnet operator account ID |
| `EXPO_PUBLIC_HEDERA_OPERATOR_KEY` | Yes | Hedera operator private key (DER hex) |
| `EXPO_PUBLIC_HEDERA_MIRROR_NODE` | Yes | Mirror Node URL |
| `EXPO_PUBLIC_COINGECKO_API_KEY` | Yes | CoinGecko API key for token prices |

## Troubleshooting

- **Metro bundler errors**: Run `npx expo start -c` to clear cache
- **Hedera SDK errors**: Verify operator key format (must be DER-encoded, starts with `302e`)
- **Balance not loading**: Check Mirror Node URL is correct and account is funded
- **NFC not working**: NFC requires a physical device (not emulator)
