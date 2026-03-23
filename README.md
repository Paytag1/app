# PayTag — Tap-to-Pay Protocol on Hedera

> **Track:** Open Track | **Bounty:** Hashgraph Online ($8,000)

## The Problem

Every crypto payment solution forces both parties to agree on a token and chain before the transaction begins — impossible at a coffee counter. Settlement takes days, fees eat 2-3%, and new users face a wall of seed phrases and gas fees before their first payment.

## The Solution

PayTag eliminates token negotiation entirely. Merchants register their settlement preference once (e.g., "I want USDC"), customers pay in whatever token they hold, and the protocol handles the swap automatically via SaucerSwap V2 — completing the entire payment in under 5 seconds on Hedera.

## Key Features

- **Any-Token Payments**: Customer pays in HBAR, USDC, USDT, or SAUCE — merchant always receives their preferred token
- **Atomic Swap + Transfer**: SaucerSwap V2 handles conversion in a single transaction — no partial payment states
- **NFC + QR**: Tap-to-pay via NFC tags or scan QR codes at point of sale
- **Sponsored Onboarding**: New customers get a Hedera account created for free — no seed phrases, no gas fees
- **Biometric Security**: Private keys stored in device Secure Enclave, protected by Face ID / fingerprint
- **Real-Time Dashboard**: Merchants see payments arrive in 3 seconds via Mirror Node polling
- **Subscription Payments**: Recurring payments via Hedera Scheduled Transactions — no party needs to be online
- **Non-Custodial**: HD wallet derived on-device using BIP-39/BIP-44 — merchants own their keys

## System Architecture

```mermaid
flowchart TD
    subgraph Actors
        M(🏪 Merchant)
        C(📱 Customer)
    end

    subgraph App["PayTag — React Native + Expo"]
        MS[Merchant App\nDashboard · QR · Invoices]
        CA[Customer App\nScan · Pay · Balance]
    end

    subgraph Hedera["Hedera Hashgraph"]
        HCS[HCS\nMerchant configs · Invoices · Receipts]
        HTS[HTS\nMulti-token transfers\nHBAR · USDC · USDT · SAUCE]
        SCH[Scheduled Transactions\nRecurring subscriptions]
        MN[Mirror Node\nBalance queries · History]
    end

    subgraph DEX["SaucerSwap V2"]
        SW[Atomic Swap\nAny token → Merchant's preferred token]
    end

    M --> MS
    C --> CA
    MS -->|anchor config + invoices| HCS
    CA -->|scan QR / tap NFC| MS
    CA -->|DIRECT: same token| HTS
    CA -->|SWAP: different token| SW
    SW -->|output token| HTS
    HTS -->|receipt| HCS
    SCH -->|auto recurring payment| HTS
    MN -->|balance + history| MS & CA
```

---

## Payment Flow

```mermaid
sequenceDiagram
    participant Mer as 🏪 Merchant App
    participant Cus as 📱 Customer App
    participant SS  as SaucerSwap V2
    participant HCS as Hedera HCS
    participant HTS as Hedera HTS

    Mer->>HCS: Publish merchant config (settlement token: USDC)
    Mer->>Mer: Generate QR / NFC tag (invoice ID + amount)
    Cus->>Mer: Scan QR / tap NFC
    Cus->>Cus: Biometric confirmation (Face ID / fingerprint)

    alt DIRECT route (customer has USDC)
        Cus->>HTS: transferToken USDC → merchant
    else SWAP route (customer has HBAR)
        Cus->>SS: swapExactETHForTokens\n(HBAR → USDC, atomic)
        SS->>HTS: settle USDC → merchant
    end

    HTS-->>Cus: ✅ Confirmed in ~3 seconds
    Cus->>HCS: Publish payment receipt (immutable proof)
    HCS-->>Mer: Real-time notification via Mirror Node polling
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native + Expo SDK 54 + TypeScript |
| Styling | NativeWind (Tailwind CSS) + React Native Reanimated |
| State | Redux Toolkit + Redux Persist (AsyncStorage) |
| Blockchain | @hashgraph/sdk v2.80 |
| DEX | SaucerSwap V2 SDK |
| Wallet | BIP-39 mnemonic + BIP-44 ECDSA derivation |
| Auth | expo-local-authentication (biometrics) |
| Payment | react-native-nfc-manager + react-native-qrcode-svg |
| Charts | Victory Native + Shopify React Native Skia |
| Prices | Hardcoded fallback prices (testnet) |

## Hedera Services Used

| Service | Usage |
|---------|-------|
| **HCS** | Merchant configs, invoices, payment receipts, subscription authorizations — all anchored as immutable, ordered records |
| **HTS** | Multi-token transfers (HBAR, USDC, USDT, SAUCE), token association management |
| **Scheduled Transactions** | Autonomous recurring subscription payment execution |
| **Mirror Node REST API** | Balance queries, transaction history, payment polling, HCS message retrieval |
| **Account Creation** | Sponsored account creation for zero-friction customer onboarding |

## Project Structure

```
src/
├── config/          # Hedera config, token definitions
├── components/      # UI components (Button, Card, AmountInput)
├── hooks/           # usePaymentExecution, useTransactionPolling, usePriceConversion
├── navigation/      # Auth, Merchant, Customer navigators
├── screens/
│   ├── auth/        # Onboarding, WalletSetup, RoleSelect, MerchantSetup
│   ├── vendor/      # Home, Dashboard, CreateInvoice, QRDisplay, Settings
│   └── client/      # CustomerHome, Scan, PaymentReview, PaymentSuccess
├── services/
│   ├── blockchain/  # hedera, hcs, mirrorNode, saucerswap, priceOracle
│   ├── wallet/      # hdWallet, secureStorage
│   └── auth/        # biometric
├── store/           # Redux slices (auth, wallet, payment, settings, network)
└── types/           # TypeScript types (blockchain, auth, payment, hcs)
```

## Quick Start

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Hedera Testnet account ([portal.hedera.com](https://portal.hedera.com))
- Android/iOS device or emulator

### Install & Run

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your Hedera operator credentials and CoinGecko API key

# Start development server
npx expo start

# Run on device
npx expo start --android   # or --ios
```

## Documentation

- [Architecture](./paytag.md) — Full technical architecture document
- [Testing Guide](./TESTING.md) — Manual test flows and verification steps
- [Deployment Guide](./DEPLOYMENT.md) — Production deployment instructions
- [Pitch Deck](./PITCH_DECK.md) — Hackathon presentation

## License

MIT
