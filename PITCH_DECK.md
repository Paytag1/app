# PayTag — Pitch Deck

## Slide 1: Title

**PayTag**
*Tap-to-Pay Protocol on Hedera*

Track: Open Track | Bounty: Hashgraph Online ($8,000)


Members: Saif Tamer

---

## Slide 2: The Problem

**Crypto payments are broken at the point of sale.**

- **Token mismatch**: Merchant wants USDC, customer holds HBAR — payment fails before it starts
- **Settlement delay**: Card payments take 2-3 days, charge 2-3% fees, require PCI compliance
- **Onboarding friction**: Seed phrases, gas fees, and wallet setup block 99% of new users

**Market size**: Global POS market is $15.7B (2025), growing 10% annually. Crypto payment adoption is <1% — held back by UX, not demand.

---

## Slide 3: The Solution

**PayTag eliminates token negotiation from crypto payments.**

1. Merchant registers settlement preference once (e.g., "I want USDC") → published to HCS
2. Customer taps NFC tag or scans QR at checkout
3. PayTag detects customer's token, gets SaucerSwap quote, executes atomic swap + transfer
4. Merchant receives their preferred token in 3 seconds. Done.

**Zero friction**: New customers get a sponsored Hedera account — no seed phrases, no gas fees, no app download required.

---

## Slide 4: Why Hedera?

PayTag exploits three Hedera properties no other chain provides simultaneously:

| Property | Why It Matters |
|----------|---------------|
| **3-second deterministic finality** | Point-of-sale requires sub-5-second settlement — Ethereum can't do this |
| **Hedera Token Service (HTS)** | Native multi-token handling without ERC-20 complexity — transfer any token in one SDK call |
| **Scheduled Transactions** | Autonomous recurring payments (subscriptions) without any party online — no cron jobs, no relayers |

**This cannot be built on Web2**: Atomic swap + transfer, non-custodial wallets, and immutable payment records require blockchain. Hedera's finality and fee structure ($0.001/tx) make it the only viable chain for POS.

**Hedera services used**: HCS, HTS, Scheduled Transactions, Mirror Node REST API, Sponsored Account Creation, SaucerSwap V2

---

## Slide 5: Demo — Key Features

**Merchant Flow:**
1. Set up business → select settlement token → HCS topic created
2. Enter amount → generate QR/NFC tag → wait for payment
3. Payment arrives in 3 seconds → real-time dashboard updates

**Customer Flow:**
1. Tap NFC or scan QR → see merchant, amount, routing
2. Select token to pay with → see DIRECT or SWAP route
3. Biometric confirm → payment executes → HashScan receipt

**MVP Features Delivered:**
- Full merchant + customer mobile apps (React Native)
- HCS-anchored merchant identity and payment receipts
- Multi-token payments with SaucerSwap routing
- Mirror Node balance queries and transaction polling
- NFC + QR payment instruments
- Biometric-protected HD wallet
- Sponsored account creation

---

## Slide 6: Business Model

**Revenue**: 50 basis points (0.5%) protocol fee on every payment

| Allocation | Purpose |
|-----------|---------|
| 40% | Operating costs (Hedera fees, hosting) |
| 30% | Sponsored account reserve |
| 20% | Protocol treasury |
| 10% | Merchant acquisition |

**Unit Economics:**
- New customer sponsorship cost: ~$0.01 (0.5 HBAR)
- Breakeven: ~20 payments per customer
- At 1,000 merchants × 50 tx/day × $10 avg = $2,500/day revenue

**GTM Strategy:**
- Phase 1: Food & beverage merchants (high frequency, low value)
- Phase 2: Subscription businesses (recurring via Scheduled Transactions)
- Phase 3: Web payment links (e-commerce expansion)

---

## Slide 7: Market Validation

**Target Users:**
- Merchants accepting crypto (currently ~50,000 globally, growing 25% YoY)
- Crypto holders who want to spend (not just hold)
- New users onboarded via sponsored accounts

**Validation Approach:**
- Testnet deployment with real Hedera transactions
- Merchant interviews for payment pain points
- A/B testing payment flows (NFC vs. QR preference)

**Hedera Network Impact:**
- Every merchant = new Hedera account
- Every customer = sponsored Hedera account
- Every payment = 3+ Hedera transactions (HCS invoice, HTS transfer, HCS receipt)
- Subscription payments drive recurring TPS via Scheduled Transactions

---

## Slide 8: Architecture

```
┌─────────────────────────────────────────────────┐
│                 Presentation Layer                │
│  Merchant App (RN)  │  Customer App (RN)  │  PWA │
├─────────────────────────────────────────────────┤
│              Payment Routing Layer                │
│   Balance Check → Quote → Route (DIRECT/SWAP)    │
├─────────────────────────────────────────────────┤
│              Hedera Services Layer                │
│  HCS (configs, invoices, receipts)               │
│  HTS (multi-token transfers)                     │
│  Scheduled Tx (subscriptions)                    │
│  Mirror Node (balances, history)                 │
├─────────────────────────────────────────────────┤
│              SaucerSwap V2 Layer                  │
│  Atomic swap + transfer in single transaction    │
├─────────────────────────────────────────────────┤
│              Data Layer                           │
│  Supabase (merchant profiles, analytics)         │
│  Secure Enclave (private keys)                   │
└─────────────────────────────────────────────────┘
```

**Tech Stack:** React Native + Expo, @hashgraph/sdk, SaucerSwap V2 SDK, Redux Toolkit, NativeWind, expo-local-authentication

---

## Slide 9: Future Roadmap

**Key Learnings:**
- Hedera's 3-second finality is genuinely viable for POS — no other chain achieves this
- SaucerSwap V2 atomic swap eliminates partial payment risk
- Sponsored accounts are critical for user onboarding — seed phrases kill adoption

**Next Steps:**
- **Q2 2026**: Mainnet launch with 10 pilot merchants
- **Q3 2026**: Web PWA for payment links (e-commerce)
- **Q4 2026**: HashNS integration for human-readable merchant identity (coffeeshop.hbar)
- **2027**: PayTag Agent (HOL Registry) for autonomous merchant notifications and subscription management
- **2027**: Multi-currency fiat off-ramp partnerships

**Scaling Plan:**
- 100 merchants → 1,000 → 10,000 via referral network effects
- Each merchant brings ~50 customers → 500,000 new Hedera accounts

---

 
*Built for the Hedera Hackathon — March 2026*
