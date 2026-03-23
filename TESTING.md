# PayTag — Testing Guide

## Prerequisites

- App running via `npx expo start`
- Hedera testnet operator account configured in `.env`
- Device/emulator with camera (for QR scanning)

---

## Test Flow 1: Onboarding

### 1.1 Welcome & Onboarding Slides

| # | Step | Expected Result |
|---|------|----------------|
| 1 | Launch app | Onboarding slides appear (3 slides) |
| 2 | Swipe through slides | Hedera-Powered Payments → Tap to Pay → Your Keys, Your Money |
| 3 | Tap "Get Started" | Navigate to Role Select screen |

### 1.2 Role Selection

| # | Step | Expected Result |
|---|------|----------------|
| 1 | View Role Select | Two cards: "I'm a Merchant" and "I'm a Customer" |
| 2 | Tap "I'm a Merchant" | Navigate to Wallet Setup with role=merchant |

### 1.3 Wallet Setup

| # | Step | Expected Result |
|---|------|----------------|
| 1 | View Wallet Setup | Loading indicator while generating mnemonic |
| 2 | Wait for generation | 24-word mnemonic displayed, Hedera account ID shown |
| 3 | Tap "Continue" | Biometric prompt appears |
| 4 | Authenticate biometric | If merchant → navigate to Merchant Setup |
| 5 | (If customer) | Navigate directly to Customer Home |

### 1.4 Merchant Setup

| # | Step | Expected Result |
|---|------|----------------|
| 1 | View Merchant Setup | Form: business name, category, settlement token picker |
| 2 | Fill in business name | Text input accepts input |
| 3 | Select settlement token | Dropdown: HBAR, USDC, USDT, SAUCE |
| 4 | Tap "Complete Setup" | HCS topic created, merchant config published, navigate to Merchant Home |

---

## Test Flow 2: Create Invoice (Merchant)

| # | Step | Expected Result |
|---|------|----------------|
| 1 | From Merchant Home, tap "Create Invoice" | Navigate to CreateInvoice screen |
| 2 | Enter amount (e.g., "5.00") | USD amount displayed, crypto equivalent shown below |
| 3 | Optionally add a note | Text input accepts memo |
| 4 | Tap "Generate QR" | Invoice created, published to HCS, navigate to QR Display |
| 5 | View QR Display | QR code shown with PayTag v2 payload, countdown timer active |
| 6 | Wait for payment or timeout | Timer counts down, status updates on incoming payment |

---

## Test Flow 3: Scan & Pay (Customer)

| # | Step | Expected Result |
|---|------|----------------|
| 1 | From Customer Home, tap "Scan to Pay" | Camera opens for QR scanning |
| 2 | Scan merchant's QR code | QR parsed, navigate to Payment Review |
| 3 | View Payment Review | Merchant name, amount, token selector displayed |
| 4 | Select payment token | Shows balance for each token, route indicator (DIRECT or SWAP) |
| 5 | If SWAP route | SaucerSwap quote shown: input amount, output amount, price impact |
| 6 | Tap "Confirm Payment" | Biometric prompt appears |
| 7 | Authenticate | Payment executes via Hedera, loading indicator |
| 8 | Payment succeeds | Navigate to Payment Success screen |
| 9 | View Payment Success | Transaction ID shown, "View on HashScan" link, share button |

---

## Test Flow 4: Merchant Dashboard

| # | Step | Expected Result |
|---|------|----------------|
| 1 | Navigate to Dashboard tab | Revenue chart loads, daily stats shown |
| 2 | Pull to refresh | Data refreshes from Mirror Node |
| 3 | Navigate to Transactions tab | Transaction history loads with Hedera transaction IDs |
| 4 | Navigate to Wallet tab | Account ID, 4 token balances (HBAR, USDC, USDT, SAUCE), total USD value |

---

## Test Flow 5: Customer Home

| # | Step | Expected Result |
|---|------|----------------|
| 1 | View Customer Home | Total balance in USD, token list with balances |
| 2 | Pull to refresh | Balances refresh from Mirror Node |
| 3 | Verify token prices | USD values update based on CoinGecko prices |

---

## Test Flow 6: Settings & Backup

| # | Step | Expected Result |
|---|------|----------------|
| 1 | Navigate to Settings tab | Profile card, security section, general settings |
| 2 | Toggle biometric unlock | Biometric prompt if enabling |
| 3 | Tap "Backup Wallet" | Navigate to backup screen, mnemonic displayed |
| 4 | Tap "Sign Out" | Confirmation, app resets to Welcome screen |

---

## Verification Checklist

- [ ] Onboarding completes without crashes
- [ ] Wallet generates valid Hedera account ID (0.0.XXXXX format)
- [ ] Merchant config publishes to HCS (check Mirror Node)
- [ ] QR code contains valid PayTag v2 payload (version, invoiceId, merchantAccountId, etc.)
- [ ] Customer can scan and parse QR correctly
- [ ] Payment routes correctly (DIRECT for same token, SWAP for different)
- [ ] Transaction ID appears on HashScan.io after payment
- [ ] Balances update after payment on both merchant and customer sides
- [ ] App handles network errors gracefully (no raw SDK errors shown)
