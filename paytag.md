PAYTAG
Tap-to-Pay Protocol on Hedera
Full Technical Architecture — Production Developer Reference

Technology Stack
Blockchain: Hedera Hashgraph — HCS · HTS · Scheduled Transactions · Mirror Node REST API
Agent Layer: HOL Registry — PayTag Agent (per merchant, autonomous)
Mobile: React Native · Expo · TypeScript · NFC · QR · PWA
Web: Next.js · Tailwind CSS · PWA (payment links + merchant dashboard)
DEX: SaucerSwap V2 SDK — atomic swap + transfer
Identity: HashNS · Sponsored Account Creation · Device Biometrics (Secure Enclave / Keystore)
Track: Open Track | Bounty: Hashgraph Online ($8,000)

Version 2.0 | March 2026

 

1. Product Vision & Core Problem
   SaiffTamerr

The protocol is chain-agnostic in spirit but Hedera-native in implementation, exploiting three Hedera properties that no other chain provides simultaneously: deterministic 3-second finality for point-of-sale viability, Hedera Token Service for native multi-token handling without ERC-20 complexity, and Scheduled Transactions for autonomous recurring payment execution that requires no party to be online at trigger time.

1.1 The Three Payment Failures PayTag Fixes
Payment Failure   Current State   PayTag Fix
Token mismatch   Both merchant and customer must pre-agree on token and chain — impossible at a coffee counter   Merchant sets preference once on HCS. Customer pays in any token. SaucerSwap swap happens automatically and atomically.
Settlement delay   Card payments: 2–3 day settlement, 2–3% fee, PCI compliance overhead   HBAR finality in 3 seconds. $0.001 network fee. No intermediary, no chargebacks, no card rails.
Onboarding friction   New crypto users need to create wallets, manage seed phrases, buy HBAR before first payment   PayTag sponsors Hedera account creation for new customers. Keys stored in device Secure Enclave. No seed phrase shown at onboarding.

2. Full System Architecture
   2.1 Layer Map
   Layer   Detail
   Presentation Layer   Three interfaces: (1) Merchant Mobile App — React Native + Expo, NFC write, dashboard. (2) Customer Mobile App — React Native + Expo, NFC read, QR scan, payment flow. (3) Web PWA — Next.js, WalletConnect, payment links, browser fallback when app not installed.
   API Layer   Next.js API Routes for sponsored account creation and receipt emails. Supabase Edge Functions for HCS sync and Realtime event dispatch. Internal service-to-service calls use signed JWTs.
   Payment Routing Layer   paymentRouter.js service. Queries Mirror Node for customer balances. Queries SaucerSwap V2 for swap quotes. Selects optimal route (DIRECT or SWAP). Validates invoice and quote expiry before execution.
   SaucerSwap Integration Layer   SaucerSwap V2 SDK. Atomic swap + transfer in single contract call. Merchant either receives exact desired token or entire transaction reverts. No partial payment states possible.
   Hedera Services Layer   HCS for merchant configs, payment receipts, subscription authorizations — permanent, ordered, tamper-proof. HTS for multi-token transfers. Scheduled Transactions for recurring payments. Mirror Node REST API for balance lookups and payment history.
   Agent Layer   HOL Registry — PayTag Agent. One agent instance per registered merchant. Monitors HCS for incoming payments. Triggers subscription payment execution. Sends HCS-10 merchant notifications. Node.js service on managed cloud compute.
   Database Layer   Supabase PostgreSQL for mutable state: merchants, customers, subscriptions, payment history. Row Level Security on all tables. Realtime subscriptions for live merchant dashboard feed. Supabase Storage for receipt PDFs.
   Identity Layer   HashNS for human-readable merchant identity (coffeeshop.hbar). Sponsored account creation for new customers — PayTag pays 0.1 HBAR creation fee. Device biometric (Face ID / fingerprint) protects private key locally. Keys stored in iOS Secure Enclave / Android Keystore — never leave device.

2.2 Actor Ecosystem
Actor   Description   Role
Merchant   Business accepting Hedera-native payments   Registers identity on HCS, sets settlement token, writes NFC tags, generates QR codes, receives payments
Customer   Individual making payments   Taps NFC or scans QR, approves payment with biometric, holds any combination of HBAR/USDC/USDT/SAUCE
PayTag Agent   HOL Registry autonomous agent (one per merchant)   Monitors HCS receipts topic, sends HCS-10 push notifications, executes scheduled subscription payments
SaucerSwap V2   Hedera DEX protocol   Provides atomic swap + transfer — converts customer token to merchant desired token in single transaction
Protocol Treasury   PayTag fee collection account   Collects 50 bps protocol fee on each payment, funds sponsored account creation, covers agent hosting
HashNS Registry   Hedera Name Service contract   Resolves human-readable names (coffeeshop.hbar) to Hedera account IDs + HCS topic IDs

2.3 End-to-End Data Flow
PAYMENT FLOW (on-chain):
Customer taps NFC / scans QR → PayTag app reads merchant identity → resolves HCS merchant config
→ queries Mirror Node for customer balances → calculates route (DIRECT or SWAP via SaucerSwap)
→ customer approves → atomic transaction executes → merchant receives desired token
→ receipt anchored to HCS → PayTag Agent notifies merchant device via HCS-10

SUBSCRIPTION FLOW (on-chain):
Customer authorizes recurring payment → SUBSCRIPTION_AUTHORIZATION anchored to HCS
→ Agent reads authorization → creates Hedera Scheduled Transaction per period
→ Scheduled Transaction executes on due date → receipt anchored to HCS
→ Agent updates paymentsCompleted counter → cancels at maxPayments

MERCHANT IDENTITY FLOW (on-chain):
Merchant registers → MERCHANT_CONFIG anchored to HCS topic (permanent, versioned)
→ HashNS name registered → Agent registered in HOL Registry
→ NFC tag written with pay.paytag.app/{hashnsName} → QR generated → payment link live

EVENT FLOW (HCS → Supabase → Realtime UI):
Every action emits HCS message → Mirror Node indexes → Supabase Edge Function syncs
→ Realtime subscription pushes to merchant dashboard within 3 seconds

3. Smart Contract & SaucerSwap Integration
   PayTag deliberately minimizes on-chain contract complexity — all merchant identity, payment receipts, and subscription state live on HCS (not EVM state), keeping gas costs near zero and enabling true decentralized data permanence. The only EVM execution in a PayTag payment is the SaucerSwap V2 swap router call, which handles atomic swap + transfer in a single contract invocation.

3.1 SaucerSwap Atomic Swap Architecture
Feature   Detail
Atomicity   SaucerSwap V2 buildSwapAndTransfer() packages swap + merchant transfer in a single contract call. Either both succeed or neither executes — no stuck intermediate states.
Slippage Protection   Merchant sets slippageTolerancePercent at onboarding (default: 1%). Contract enforces amountOutMin = desiredAmount × (1 − slippage). Transaction reverts if price moves beyond tolerance.
Quote Expiry   SaucerSwap quotes expire in 30 seconds. PayTag validates quote freshness before execution. Expired quotes auto-refresh with a single re-query.
Dust Refund   Sub-cent token remainders after swap are returned to customer wallet. Amounts below $0.000001 are ignored (micro-dust threshold).
Route Selection   V2 router evaluates all available liquidity pools. Returns optimal path with price impact. Multi-hop routes supported (HBAR → SAUCE → USDC in one atomic call).

3.2 Protocol Fee Contract
The only custom smart contract in PayTag is a lightweight fee collector — a single Solidity function deployed on Hedera EVM. Its sole job is to split incoming payments and route 50 bps to the protocol treasury before forwarding the remainder to the merchant.

struct PaymentSplit {
  address merchant;           // Merchant Hedera EVM address
  uint256 grossAmount;        // Full payment amount (in desired token units)
  uint256 feeBps;             // Protocol fee — default 50 bps
  address feeRecipient;       // Protocol Treasury address
  bytes32 receiptId;          // UUID anchored to HCS receipt
  uint256 invoiceExpiry;      // Unix timestamp — revert if expired
}

function processPayment(PaymentSplit calldata split) external {
  require(block.timestamp <= split.invoiceExpiry, "Invoice expired");
  uint256 fee = (split.grossAmount * split.feeBps) / 10000;
  uint256 netAmount = split.grossAmount - fee;
  // Transfer net to merchant, fee to treasury (HTS transfers)
  emit PaymentProcessed(split.receiptId, split.merchant, netAmount, fee);
}

3.3 HCS Message Schema
PayTag does not use EVM events as its primary record — it uses HCS. Every state transition is anchored as an HCS message, making the full payment history readable by anyone without requiring contract ABI access.

HCS Message Type   Trigger   Key Fields
MERCHANT_CONFIG   Merchant onboarding or config update   merchantId, hashnsName, accountId, desiredToken, slippage, configVersion
INVOICE   Merchant generates per-transaction invoice   invoiceId, merchantId, amount, token, memo, expiresAt
PAYMENT_RECEIPT   Payment confirmed on-chain   receiptId, merchantId, customerAccountId, amountPaid, swapPerformed, finalityMs
SUBSCRIPTION_AUTHORIZATION   Customer authorizes recurring payment   subscriptionId, customerAccountId, merchantId, amount, frequency, maxPayments
SUBSCRIPTION_PAYMENT   Scheduled payment executed   subscriptionId, paymentNumber, scheduledTxId
REFUND_ISSUED   Merchant initiates refund   refundId, originalReceiptId, amount, reason
SPONSORED_ACCOUNT_CREATED   New customer account created by PayTag   accountId, publicKey, sponsorFee

4. Merchant Identity & HashNS
   HashNS is the identity foundation of PayTag. A human-readable name like coffeeshop.hbar replaces the need for any customer to know or type a Hedera account ID. The name resolves to an account ID and an HCS topic ID — the permanent home of that merchant's payment configuration. Because HCS messages are immutable and ordered, merchants can update their config by publishing a new version message, and all clients use the highest configVersion automatically.

4.1 Identity Resolution Flow
1. Customer taps NFC tag or scans QR code → receives URL: pay.paytag.app/coffeeshop.hbar
2. PayTag app extracts HashNS name: coffeeshop.hbar
3. HashNS SDK resolves name → returns accountId: 0.0.XXXXX and hcsTopicId: 0.0.YYYYY
4. App queries Mirror Node for all MERCHANT_CONFIG messages on the merchant's HCS topic
5. App selects message with highest configVersion value → this is the active merchant config
6. Fallback path: if HashNS is unavailable → extract merchantId from QR/NFC payload → query paytag.registry HCS topic directly by merchantId
7. Merchant config loaded: desiredToken, desiredTokenId, slippageTolerance, acceptedTokens, agentId, invoiceExpirySec

4.2 Merchant Config Versioning
Merchants never delete HCS messages — they publish new versions. This preserves the full history of a merchant's payment preferences on-chain, enabling:
- Audit: any payment dispute can verify what config was active at the exact HCS consensus timestamp of the payment
- Recovery: if a merchant accidentally misconfigures, the previous version is immediately restorable
- Transparency: regulators, auditors, or customers can inspect any merchant's full config history without PayTag involvement

4.3 Token Association Check
On Hedera, an account must explicitly associate with an HTS token before receiving it. During merchant onboarding, PayTag verifies association before the merchant's config goes live. This prevents payment hard-failures with cryptic SDK errors.

Merchant setup screen checks:
- Green: "Your account is ready to receive USDC"
- Red: "You need to associate your account with USDC first" → [Associate Now] button

Association is also validated at runtime in calculatePaymentRoute() before any route is presented to the customer — surfacing a clear merchant-facing error, never a raw SDK error.

5. Merchant Onboarding Flow
   Merchants are the supply side of PayTag — the businesses whose payment preferences create the demand for routing and swapping. The onboarding is designed to take under 3 minutes on any Android smartphone.

5.1 Onboarding Steps
1. Merchant opens PayTag app → taps "Set Up My Business"
2. Enters: business name, business category (Food & Beverage, Retail, Services, etc.)
3. Enters Hedera account ID (or creates one via sponsored flow — see §6)
4. Selects desired settlement token: HBAR · USDC · USDT · SAUCE · any HTS token ID
5. Sets slippage tolerance: 0.5% / 1% / 1.5% / 2% (default: 1%)
6. Sets invoice expiry default: 5 / 10 / 30 minutes (default: 10 minutes)
7. Optionally registers a HashNS name: enters preferred name → app checks availability → confirms registration fee
8. Token association check runs automatically (see §4.3). If failed: merchant prompted to associate before proceeding.
9. MERCHANT_CONFIG anchored to HCS: permanent, public, versioned record
10. PayTag Agent registered in HOL Registry for this merchant (see §9)
11. App generates three payment instruments simultaneously:
    — NFC tag payload: NDEF URI record pointing to pay.paytag.app/{hashnsName}
    — QR code: PNG exportable, printable, shareable
    — Payment link: paytag.app/pay/coffeeshop.hbar?amount=4.50
12. Android: merchant writes NFC tag using phone (NFC write native via react-native-nfc-manager)
    iOS: NFC write not supported — QR code used for merchant setup. Customers on iPhone can read NFC.
13. Merchant dashboard unlocked: live payment feed, revenue analytics, subscription manager

5.2 Invoice Generation (Per Transaction)
Merchant onboarding creates a permanent identity. Invoices are ephemeral per-transaction records. The merchant opens a new invoice for each sale:

14. Merchant opens PayTag app → taps "New Invoice"
15. Enters amount using keypad. Optional memo field: "2x Flat White"
16. Sets expiry: 5 / 10 / 30 minutes
17. App generates: invoiceId (UUID), expiresAt timestamp, QR code + NFC payload pre-filled with amount
18. INVOICE message anchored to HCS: invoiceId, merchantId, amount, token, memo, expiresAt
19. Invoice status: pending. Updates to: paid / expired based on HCS receipt events.
20. Merchant can see all open invoices on their dashboard with status badges

6. Customer Onboarding Flow
   Customers are the demand side — individuals whose token holdings drive the swap routing decisions. The onboarding is designed for zero-crypto experience: no app store required, no seed phrase at setup, and no HBAR required before first payment.

6.1 Onboarding Steps
21. Customer taps NFC tag → browser opens pay.paytag.app/{hashnsName} (web PWA — no app required)
22. If PayTag app is installed: deep link redirects to app automatically within 500ms
23. If not installed: web PWA flow begins. Customer sees: [Get Started] button.
24. App generates ED25519 keypair entirely on-device — private key never transmitted
25. Public key sent to PayTag backend: POST /accounts/create
26. Backend creates Hedera account: AccountCreateTransaction with 0.5 HBAR initial balance (PayTag-sponsored, rate-limited to 1 per IP per 24 hours)
27. Backend anchors SPONSORED_ACCOUNT_CREATED to HCS for transparency
28. accountId returned to device: e.g. 0.0.98765
29. Private key stored in iOS Secure Enclave / Android Keystore. Not in app memory. Not transmitted.
30. Customer sees: "Account ready: 0.0.98765" → immediately proceeds to payment preview
31. No seed phrase shown at onboarding. Accessible from Settings for advanced users.
32. Token association for swap output tokens handled automatically (ensureCustomerAssociation() called pre-payment)

6.2 App Technical Design
Feature   Implementation
Offline Support   Service Worker caches app shell. Payment flows require connectivity — error shown clearly if offline. Mirror Node balance query cached for 30 seconds to reduce latency on re-entry.
Performance   Lighthouse score target: 90+. Minimal JS bundle. Lazy-loaded screens. Critical CSS inlined. Works on 4G+ connections. Mirror Node balance lookup target: <200ms.
Wallet UX   No seed phrase at onboarding. Day-to-day: biometric only. Private key in Secure Enclave — never accessible to the app itself, only used to sign transactions via device crypto APIs.
Deep Link Handling   NFC tag encodes https:// URL (not paytag:// deep link). URL-based NFC survives across Android and iOS and works even without app installed. App intercepts paytag:// scheme if installed.
Notifications   Push notifications via Expo for payment confirmations, subscription renewals, refund receipts. Merchant: HCS-10 via PayTag Agent. Customer: Expo push token stored in Supabase.

7. Payment Execution Flow
   The payment is the atomic unit of PayTag — the moment a customer's token holdings become the merchant's desired settlement currency. Every design decision in the system flows from making this flow fast, safe, and invisible to both parties.

7.1 NFC Payment Steps (Full Detail)
33. Customer taps phone on NFC sticker → NDEF URI record decoded: pay.paytag.app/coffeeshop.hbar
34. App opens (or browser PWA if app not installed)
35. HashNS resolution: coffeeshop.hbar → accountId + HCS topic (see §4.1)
36. Merchant config fetched from HCS: desiredToken=USDC, slippage=1%, agentId=...
37. Token association check: validateMerchantAssociation() — verifies merchant account is associated with USDC
38. Mirror Node query: fetchCustomerBalances(customerAccountId) — returns all non-dust balances with USD values
39. Pre-flight check: checkHBARSufficiency() — verifies customer has >= 0.1 HBAR for network fees
40. Route calculation: calculatePaymentRoute() — DIRECT if customer holds USDC, SWAP via SaucerSwap if not
41. Payment preview shown:
    You pay:    47.2 HBAR
    They get:   $4.50 USDC
    Via:        SaucerSwap (1 hop)
    Fee:        ~$0.001
    Speed:      ~3 seconds
42. Invoice expiry validated: validateInvoiceExpiry(invoice) — throws if past expiresAt
43. Quote expiry validated: validateQuoteExpiry(route) — quotes expire in 30 seconds, auto-refresh if stale
44. Customer approves with biometric (Face ID / fingerprint) — private key used to sign, never exposed
45. Routing progress screen displayed — live step-by-step status prevents customer anxiety:
    Step 1: Route calculated        — 0.1s
    Step 2: Transaction signed       — 0.2s
    Step 3: Submitting to Hedera... — 1.4s
    Step 4: Swap executing...       — 2.1s
    Step 5: Awaiting finality...    — 3.2s
    Step 6: Payment confirmed!      — done
46. Atomic execution: SaucerSwap buildSwapAndTransfer() or direct HTS TransferTransaction
47. Receipt anchored to HCS: PAYMENT_RECEIPT message with full provenance
48. PayTag Agent detects new receipt → HCS-10 notification to merchant device
49. Customer sees: "Paid — 3.2 seconds" — amount, token, HashScan link

7.2 QR Payment Steps
Steps 33–49 identical from step 35 onward. Initiation differs:
33b. Customer opens PayTag app → taps Scan → camera opens
34b. QR code scanned → decodes to paytag://pay/coffeeshop.hbar or pay.paytag.app/coffeeshop.hbar

7.3 Payment Link Steps (Online / Remote)
33c. Customer opens link in browser: paytag.app/pay/coffeeshop.hbar?amount=4.50
34c. No app required — web PWA loads
35c. WalletConnect: customer connects HashPack or Blade wallet
Steps 35–49 identical from step 35 onward. Used for: online invoices, freelance payments, social media tips.

7.4 Payment Route Formula
Route selection priority:
1. DIRECT: customer holds exact merchant desired token → single HTS transfer, zero swap
2. SWAP via SaucerSwap: customer holds any other token with positive USD balance → SaucerSwap V2 route

Token selection priority when multiple balances available:
Priority 1: merchant's desired token (triggers DIRECT route)
Priority 2: USDC → Priority 3: USDT → Priority 4: HBAR → Priority 5: SAUCE
Fallback: token with highest USD value

Fee calculation:
protocolFee = grossAmount × (feeBps / 10000)   // default feeBps = 50 (0.50%)
netAmount = grossAmount - protocolFee
networkFee ≈ 0.0001 HBAR (base) + 0.0005 HBAR (if swap) + 0.0001 HBAR (HCS receipt)

All amounts stored as integers (tinybars / token atomic units) to avoid floating point.

8. Payment Routing Engine
   The routing engine is the intelligence layer of PayTag — the service that takes a customer's token portfolio, a merchant's payment preference, and produces the optimal execution path in under 200ms.

8.1 Routing Pipeline
async function calculatePaymentRoute(customerAccountId, merchantConfig, paymentAmountUSD) {

  // STEP 1: Validate merchant can receive desired token
  await validateMerchantAssociation(merchantConfig);

  // STEP 2: Pre-flight — customer has enough HBAR for fees
  await checkHBARSufficiency(customerAccountId);

  // STEP 3: Fetch customer balances from Mirror Node
  const balances = await fetchCustomerBalances(customerAccountId);

  // STEP 4: Select optimal payment token
  const paymentToken = selectBestPaymentToken(balances, merchantConfig.acceptedTokens);

  // STEP 5: Build route
  if (paymentToken.tokenId === merchantConfig.desiredTokenId) {
    return { routeType: 'DIRECT', inputToken: paymentToken,
             inputAmount: paymentAmountUSD, swapNeeded: false };
  }

  // STEP 6: Get SaucerSwap quote
  const swapQuote = await saucerSwap.getSwapQuote({
    tokenIn: paymentToken.tokenId,
    tokenOut: merchantConfig.desiredTokenId,
    amountOut: paymentAmountUSD,
    slippage: merchantConfig.slippage,
  });

  return {
    routeType: 'SWAP',
    inputToken: paymentToken,
    inputAmount: swapQuote.amountIn,
    outputAmount: paymentAmountUSD,
    swapPath: swapQuote.path,
    priceImpact: swapQuote.priceImpact,
    expiresAt: Date.now() + 30000, // Quote valid 30 seconds
  };
}

8.2 Execution Engine
async function executePayment(route, merchantConfig, customerPrivateKey, client) {
  const startTime = Date.now();

  if (route.routeType === 'DIRECT') {
    // Single HTS transfer — no DEX interaction
    const tx = new TransferTransaction()
      .addTokenTransfer(route.inputToken.tokenId, customerAccountId, -route.inputAmount)
      .addTokenTransfer(route.inputToken.tokenId, merchantConfig.accountId, netAmount);
    // Execute, sign, await receipt
  }

  if (route.routeType === 'SWAP') {
    // SaucerSwap atomic swap + transfer
    const tx = await saucerSwap.buildSwapAndTransfer({
      tokenIn: route.inputToken.tokenId,
      amountIn: route.inputAmount,
      tokenOut: merchantConfig.desiredTokenId,
      amountOutMin: route.outputAmount * (1 - merchantConfig.slippage / 100),
      recipient: merchantConfig.accountId,
      path: route.swapPath,
    });
    // Execute, sign, await receipt
  }

  await logPaymentReceipt({ route, merchantConfig, finalityMs: Date.now() - startTime });
}

9. PayTag Agent (HOL Registry)
   The PayTag Agent is a HOL Registry autonomous agent running as a Node.js service. One agent instance is deployed per registered merchant. The agent is stateless between restarts: all durable state is stored in Supabase and reconstructed from HCS history. The agent's job is to close the loop after an on-chain payment confirms — notifying the merchant, tracking subscriptions, and ensuring no payment event is ever missed.

9.1 Agent Responsibilities
Function   Detail
Payment Monitoring   Polls HCS receipts topic every 5 seconds for new PAYMENT_RECEIPT messages matching this merchant's merchantId. Triggers Expo push notification to merchant device immediately on detection.
Subscription Execution   On SUBSCRIPTION_DUE trigger: reads authorization from HCS, validates paymentsCompleted < maxPayments, creates Hedera Scheduled Transaction for the due amount. Anchors SUBSCRIPTION_PAYMENT to HCS.
Subscription Cancellation   When paymentsCompleted reaches maxPayments: cancels remaining Scheduled Transactions. Anchors SUBSCRIPTION_CANCELLED to HCS. Notifies both merchant and customer.
Config Sync   On MERCHANT_CONFIG update: reloads merchant config from HCS into agent memory. Ensures agent is always using the live config version.
Refund Notification   On REFUND_ISSUED: reads receipt, sends HCS-10 notification to customer account with refund details and txId.
HCS-10 Messaging   All merchant → customer and agent → device communications use HCS-10 standard for interoperability with the broader HOL ecosystem.

9.2 Agent Technical Architecture
Concern   Implementation
Runtime   Node.js 20 LTS. TypeScript. Deployed on managed cloud VM. One process per merchant. Spawned at merchant registration.
HCS Subscription   Mirror Node REST API polling every 5 seconds on merchant receipts topic. BullMQ + Redis message queue for reliable processing. At-least-once delivery semantics.
State Management   Agent holds no in-memory state across restarts. On startup: query Supabase for last processed HCS sequence number. Replay all missed messages since that sequence.
Failure Handling   If agent crashes mid-notification: Scheduled Transaction already submitted to Hedera — payment executes regardless. On restart: scan for receipts with notification_status=pending and retry.
Rate Limiting   Agent processes max 50 payment events/minute. Queue-based — no events dropped, only delayed. Scales horizontally if merchant volume exceeds single-agent capacity.
Monitoring   Prometheus metrics: payments_notified, subscriptions_triggered, subscriptions_cancelled, notification_failures. Grafana dashboard for ops team.

9.3 Agent Message Handling Pipeline
async function handleHCSMessage(msg: HCSMessage): Promise<void> {

  // HANDLER 1: Payment receipt — notify merchant
  if (msg.type === 'PAYMENT_RECEIPT' && msg.merchantId === this.merchantId) {
    await sendPushNotification(merchantConfig.expoPushToken, {
      title: 'Payment received!',
      body: `${msg.amountPaid} ${msg.amountPaidToken} — ${msg.finalityMs}ms`,
    });
    await updatePaymentStatus(msg.receiptId, 'notified');
  }

  // HANDLER 2: Subscription due — execute scheduled payment
  if (msg.type === 'SUBSCRIPTION_DUE' && msg.merchantId === this.merchantId) {
    await processSubscriptionPayment(msg.subscriptionId);
  }

  // HANDLER 3: Config update — reload merchant config
  if (msg.type === 'MERCHANT_CONFIG' && msg.merchantId === this.merchantId) {
    this.merchantConfig = await fetchLatestMerchantConfig(this.hcsTopicId);
  }
}

10. SaucerSwap V2 Integration
    SaucerSwap is the only external protocol dependency in PayTag. The integration is deliberately minimal: one SDK, one function call per swap payment. All complexity lives inside the SaucerSwap V2 contracts — PayTag simply calls them with validated inputs.

10.1 Integration Architecture
Feature   Detail
SDK   @saucerswap/sdk — official SaucerSwap V2 SDK. Testnet and mainnet contracts deployed.
Swap + Transfer   buildSwapAndTransfer() packages swap and merchant payment in a single atomic contract call. Merchant receives exact desiredToken or transaction reverts.
Quote Management   Quotes are valid for 30 seconds. PayTag validates quote freshness before execution. Stale quotes trigger automatic re-query with user notification: "Price refreshed — please review."
Price Impact Warning   If swapQuote.priceImpact > 3%: customer shown warning before approval screen. Payers can cancel and top up with a closer token to reduce impact.
Multi-Hop Routing   V2 router supports multi-hop: HBAR → SAUCE → USDC in one atomic call. PayTag uses the router's path recommendation without custom path-finding.
Testnet   SaucerSwap V2 contracts deployed on Hedera testnet. All dev/demo payments use testnet tokens.

10.2 Supported Token Pairs
Input Token   Output Token   Route   Notes
HBAR   USDC   HBAR → USDC (direct pool)   Most common route — high liquidity
HBAR   USDT   HBAR → USDT (direct pool)   Alternative stablecoin
HBAR   SAUCE   HBAR → SAUCE (direct pool)   Native DEX token
USDT   USDC   USDT → HBAR → USDC (2-hop)   Stablecoin-to-stablecoin via HBAR pool
SAUCE   USDC   SAUCE → USDC (direct pool)   DEX token → stablecoin
USDC   USDC   DIRECT (no swap)   Zero-fee direct transfer — ideal route

11. Subscription & Recurring Payments
    Subscriptions are PayTag's answer to standing orders and SaaS billing on Hedera. The customer authorizes once; the PayTag Agent and Hedera Scheduled Transactions handle all subsequent executions — no action required from either party on payment dates.

11.1 Subscription Setup Flow
50. Customer navigates to merchant's payment link or opens subscription setup in app
51. Merchant shares subscription template: amount=9.99, token=USDC, frequency=MONTHLY, maxPayments=12
52. Customer reviews subscription terms: total commitment = 12 × $9.99 = $119.88
53. Customer sets optional custom parameters: max payments, cancellation notice
54. Customer approves with biometric — signs authorization transaction
55. SUBSCRIPTION_AUTHORIZATION anchored to HCS: subscriptionId, customerAccountId, merchantId, amount, frequency, maxPayments, status=ACTIVE
56. Agent reads authorization from HCS → stores subscription in Supabase subscriptions table
57. Agent creates first Hedera Scheduled Transaction for nextPaymentDate
58. Customer sees active subscription in Subscription Manager with countdown to next payment

11.2 Subscription Execution Flow
59. Hedera Scheduled Transaction executes on nextPaymentDate — autonomous, no party online required
60. Merchant receives exact payment amount in desired token
61. Agent polls HCS for receipt confirmation
62. SUBSCRIPTION_PAYMENT anchored to HCS: subscriptionId, paymentNumber, scheduledTxId
63. Agent increments paymentsCompleted counter in Supabase
64. Agent creates next Scheduled Transaction for following period
65. If paymentsCompleted = maxPayments: agent cancels remaining Scheduled Transactions → anchors SUBSCRIPTION_CANCELLED → notifies merchant and customer
66. Customer can cancel at any time: revokes authorization on HCS → SUBSCRIPTION_CANCELLED anchored → agent reads cancellation → cancels pending Scheduled Transactions

11.3 Subscription Frequency Options
Frequency   Hedera Scheduled Transaction Strategy
WEEKLY   Agent creates one scheduled TX per week. Created 24 hours before due date.
MONTHLY   Agent creates one scheduled TX per month. Created 48 hours before due date.
QUARTERLY   Agent creates one scheduled TX per quarter. Created 72 hours before due date.
ANNUAL   Agent creates one scheduled TX per year. Created 7 days before due date.
CUSTOM   Merchant specifies interval in days. Agent calculates next date from last execution.

12. Batch Payment System
    Batch payments allow customers to settle multiple open invoices (from one or multiple merchants) in a single Hedera transaction. One biometric approval, one network fee, all merchants paid simultaneously.

12.1 Batch Payment Flow
67. Customer opens PayTag app → taps "Pay Multiple"
68. App queries HCS for all pending invoices linked to customer's accounts
69. Customer selects 2–10 invoices (max batch size limited by Hedera single-transaction transfer limit)
70. Pre-flight checks run per invoice: validateInvoiceExpiry(), validateQuoteExpiry(), checkHBARSufficiency()
71. Batch preview shown:
    Merchant A — The Daily Grind:   $4.50 USDC (you spend 47.2 HBAR via SaucerSwap)
    Merchant B — Bookshop Cairo:    $12.00 USDC (you spend 125.6 HBAR via SaucerSwap)
    Merchant C — Corner Store:      $8.75 USDC (you spend 91.7 HBAR via SaucerSwap)
    Total HBAR spent: 264.5 HBAR | Protocol fee: ~$0.003 | Est. time: ~3.5s
72. Customer approves with single biometric
73. Single TransferTransaction built with all merchant transfers
74. Multi-transfer transaction executed atomically: all merchants paid or none paid
75. Individual HCS PAYMENT_RECEIPT anchored per invoice
76. Each merchant's PayTag Agent notified via HCS-10

12.2 Batch Technical Constraints
- Maximum 10 invoices per batch (Hedera multi-transfer limit)
- All invoices must be non-expired at execution time — one expired invoice fails the entire batch
- Batches with mixed DIRECT and SWAP routes require SaucerSwap multi-route contract call
- Protocol fee calculated per invoice, not on batch total — prevents fee arbitrage

13. Refund System
    Without a refund mechanism, no real merchant will adopt PayTag. Chargebacks exist for a reason. PayTag implements merchant-initiated refunds fully on-chain — both the refund transaction and a receipt linking it to the original payment are anchored to HCS.

13.1 Refund Flow
77. Merchant opens dashboard → finds payment → taps [Refund]
78. Modal: Full refund or partial amount input. Reason field: "Wrong order" / "Overcharged" / "Customer request" / Custom
79. Full refund: amount = original amountPaid. Partial refund: amount < original — validated by contract.
80. Merchant approves with biometric — signs refund TransferTransaction (merchant wallet → customer wallet)
81. Refund transaction executed: merchant's settlement token transferred back to customer
82. REFUND_ISSUED anchored to HCS: refundId, originalReceiptId, amount, reason, refundTxId
83. Agent sends HCS-10 notification to customer: "Refund received: X USDC from coffeeshop.hbar"
84. Original receipt on HCS updated with refund_receipt_id link (new PAYMENT_RECEIPT_UPDATED message)
85. Customer activity feed shows refund badge on original payment. Tap to see: original, refunded, reason, timestamp.

14. Merchant Analytics & Reputation
    PayTag builds a merchant's on-chain financial history entirely from HCS data — no centralized database needed for the core record. This history is portable, verifiable, and can serve as a merchant's financial identity for future credit, insurance, or partnership products.

14.1 Merchant Dashboard Metrics
Widget   Description
Today's Revenue   Settlement token earned today from confirmed payments. Large, prominent. HBAR equivalent shown alongside.
Live Payment Feed   Real-time payments from HCS receipts topic. Each row: amount, token customer used, swap performed, finality time, HashScan link.
Weekly / Monthly Revenue   Bar chart with daily totals. Source: Supabase payments table synced from HCS.
Top Customers   Customers by volume in last 30 days — by accountId (anonymized unless customer shares identity)
Token Split   Pie chart: what tokens customers are paying with. Useful for merchant to understand their customer base.
Subscription Dashboard   Active subscriptions, monthly recurring revenue, next payment dates, cancellation rate.
Average Finality   Rolling average payment confirmation time. Target: <5 seconds. Visible to merchants as a trust signal.

14.2 Merchant Reputation Tiers
Tier   Requirements   Benefits
New Merchant (0–50 payments)   Just registered   Standard QR + NFC. Basic dashboard.
Active Merchant (51–500 payments)   30+ days live   HashNS name discount. Priority support. Featured in PayTag merchant directory.
Established Merchant (501–2,000 payments)   90+ days, >$1,000 volume   Subscription feature unlocked. Analytics API access. Batch invoice generation.
Premium Merchant (2,001+ payments)   180+ days, >$10,000 volume   White-label payment page. Fiat off-ramp partner introductions. Enterprise dashboard features.

15. Event Logging & HCS Topics

15.1 HCS Topic Structure
Topic   Content   Access
paytag.registry   Merchant MERCHANT_CONFIG registrations and updates. All versions preserved.   Public. Write: merchants. Read: anyone for merchant resolution.
paytag.invoices.{merchantId}   Per-merchant invoice creation and status updates.   Public. Write: merchant PayTag app. Read: Agent + customers.
paytag.receipts   All PAYMENT_RECEIPT messages across all merchants.   Public. Write: PayTag payment executor. Read: Agents + anyone.
paytag.subscriptions   SUBSCRIPTION_AUTHORIZATION, SUBSCRIPTION_PAYMENT, SUBSCRIPTION_CANCELLED.   Public. Write: customers (auth), Agent (payments). Read: anyone.
paytag.refunds   REFUND_ISSUED messages.   Public. Write: merchants. Read: anyone.
paytag.accounts   SPONSORED_ACCOUNT_CREATED messages — transparency log of PayTag-funded accounts.   Public. Write: PayTag backend. Read: anyone.
paytag.governance   Protocol parameter changes: fee updates, supported token additions.   Public. Write: protocol admin multisig. Read: anyone.

15.2 Full Event Type Registry
Event   When   Key Fields
MERCHANT_REGISTERED   Merchant onboarding complete   merchantId, hashnsName, accountId, desiredToken, agentId, configVersion
MERCHANT_CONFIG_UPDATED   Merchant changes settlement token, slippage, or expiry   merchantId, configVersion, changedFields[]
INVOICE_CREATED   Merchant generates per-transaction invoice   invoiceId, merchantId, amount, token, expiresAt
PAYMENT_RECEIPT   Payment confirmed on-chain   receiptId, merchantId, customerAccountId, amountPaid, swapPerformed, finalityMs
PAYMENT_DIRECT   Direct transfer (no swap)   receiptId, tokenId, amount, transferTxId
PAYMENT_SWAPPED   Swap + transfer (via SaucerSwap)   receiptId, tokenIn, amountIn, tokenOut, amountOut, swapTxId, priceImpact
SUBSCRIPTION_AUTHORIZED   Customer activates recurring payment   subscriptionId, customerAccountId, merchantId, amount, frequency, maxPayments
SUBSCRIPTION_PAYMENT   Scheduled payment executed   subscriptionId, paymentNumber, scheduledTxId, amount
SUBSCRIPTION_CANCELLED   Subscription terminated   subscriptionId, cancelledBy, paymentsCompleted, reason
REFUND_ISSUED   Merchant refunds customer   refundId, originalReceiptId, amount, reason, refundTxId
BATCH_PAYMENT   Multi-invoice settlement   batchId, invoiceCount, totalAmount, batchTxId, finalityMs
SPONSORED_ACCOUNT_CREATED   PayTag funds new customer account   accountId, publicKey, sponsorFee

16. Edge Cases & Failure Modes

16.1 Invoice Expiry During Payment Flow
- Customer scans QR / taps NFC → takes 8 minutes to approve → invoice expired at step 43
- Detection: validateInvoiceExpiry() checks expiresAt before execution. Throws: "Invoice expired at {time}. Ask merchant to generate a new one."
- UX: clear blocking error screen, not a toast. [Ask for New Invoice] button opens chat/contact link.
- Prevention: merchant dashboard shows invoices approaching expiry (< 2 minutes) with amber badge

16.2 SaucerSwap Quote Expiry (Race Condition)
- Customer sees payment preview → wallet biometric prompt takes 35 seconds → quote expired
- Detection: validateQuoteExpiry() checks expiresAt (30 seconds from quote fetch) before execution
- Resolution: route auto-recalculated with fresh quote. Customer sees updated preview: "Price refreshed — 47.6 HBAR (was 47.2 HBAR)"
- Customer must re-approve with biometric — never auto-executes with stale quote

16.3 Merchant Token Disassociation
- Merchant changes desired token but forgets to associate their account with the new token
- Detection: validateMerchantAssociation() runs in calculatePaymentRoute() — fails before any customer sees a route
- Resolution: merchant shown association error on first payment attempt after config update. [Associate Now] in-app fix.

16.4 Customer Insufficient HBAR (Zero Balance)
- Customer holds 50 USDC but 0 HBAR — cannot pay any network fees
- Detection: checkHBARSufficiency() checks balance >= 0.1 HBAR before showing payment preview
- Resolution: blocking error screen with [Top Up HBAR] button → opens SaucerSwap in browser
- Never surfaces as a cryptic SDK error to the customer

16.5 New Customer No Hedera Account
- Brand new crypto user taps NFC — no Hedera account, no HBAR, no seed phrase
- Resolution: sponsored account creation flow (see §6). PayTag pays 0.1 HBAR creation fee.
- Rate limit: 1 account per IP per 24 hours prevents abuse
- Cost: ~$0.01 per new user. Recouped from protocol fees after ~20 payments.

16.6 NFC App Not Installed (Cold Tap)
- Customer taps NFC sticker — PayTag app not installed on phone
- NFC tag encodes https:// URL (not paytag:// deep link) → browser opens pay.paytag.app automatically
- Web PWA loads: full payment flow in browser via WalletConnect (HashPack / Blade)
- Customer can "Add to Home Screen" for a native-like icon without App Store

16.7 HashNS Resolution Failure
- HashNS service unavailable during payment
- Fallback: extract merchantId from QR/NFC payload → query paytag.registry HCS topic directly by merchantId (no HashNS needed)
- HashNS used only for name resolution — the actual config always lives on HCS

16.8 Agent Outage
- PayTag Agent for merchant X goes offline
- Payments still execute on-chain — agent is not in the payment critical path
- Consequence: merchant push notifications delayed. Subscription payments delayed.
- On Agent restart: query Supabase for last processed HCS sequence → replay all missed messages in order
- Max acceptable outage: 2 hours. SLA target: 99.5% uptime.

16.9 Subscription Payment Failure
- Scheduled Transaction fails (customer account closed, token disassociated, insufficient balance)
- Detection: Agent monitors Scheduled Transaction execution status on HCS
- Retry: Agent attempts once per 24 hours for up to 3 days before marking subscription failed
- SUBSCRIPTION_PAYMENT_FAILED anchored to HCS. Both parties notified via HCS-10.
- Subscription status updated to suspended in Supabase

17. Real-Time Dashboard Specifications

17.1 Merchant Dashboard
Widget   Description
Revenue Today   Settlement token earned today from confirmed payments. Large, prominent. HBAR equivalent below.
Live Payment Feed   HCS receipts topic subscription — new payments appear in real time. Each row: amount received, token customer used, finality time, HashScan link, [Refund] button.
This Month   Monthly total revenue by settlement token. Running bar chart with daily breakdown.
Token Mix   What tokens customers are paying with. Insight for merchant: "70% HBAR, 20% USDC, 10% SAUCE."
Active Subscriptions   Count, monthly recurring revenue, and next payment dates. [Cancel] button per subscription.
Invoice Queue   Pending invoices with expiry countdown. Each: amount, memo, QR code download, status badge.
Agent Status   PayTag Agent health indicator — last heartbeat, notifications sent today.

17.2 Customer Activity Feed
Widget   Description
Recent Payments   Chronological list of all payments: merchant name, amount paid, finality time, refund badge if applicable.
Payment Detail   Tap any payment: full breakdown — merchant, amount, token used, swap route, protocol fee, HashScan link, [Share Receipt] button.
Active Subscriptions   Subscriptions authorized by customer: merchant, amount, frequency, payments remaining, next date, [Cancel] button.
Wallet Balances   Current HBAR + all HTS token balances with USD value. Source: Mirror Node query.

18. Supabase Database Schema

merchants
CREATE TABLE merchants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hedera_account_id TEXT UNIQUE NOT NULL,
  hashns_name TEXT UNIQUE,
  business_name TEXT NOT NULL,
  category TEXT,
  desired_token TEXT NOT NULL,
  desired_token_id TEXT NOT NULL,
  slippage_pct NUMERIC(5,2) DEFAULT 1.0,
  accepted_tokens TEXT[],
  invoice_expiry_sec INTEGER DEFAULT 600,
  agent_id TEXT,
  hcs_topic_id TEXT,
  hcs_config_sequence BIGINT,
  config_version INTEGER DEFAULT 1,
  expo_push_token TEXT,
  reputation_tier INTEGER DEFAULT 0,
  total_payments BIGINT DEFAULT 0,
  total_volume_usd NUMERIC(18,6) DEFAULT 0,
  status TEXT DEFAULT ('active'), -- active | suspended | blacklisted
  created_at TIMESTAMPTZ DEFAULT NOW()
);

customers
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hedera_account_id TEXT UNIQUE NOT NULL,
  public_key TEXT NOT NULL,
  display_name TEXT,
  expo_push_token TEXT,
  country_code TEXT,
  is_sponsored BOOLEAN DEFAULT FALSE,
  sponsor_fee_hbar NUMERIC(10,4),
  total_payments BIGINT DEFAULT 0,
  total_volume_usd NUMERIC(18,6) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

invoices
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id TEXT UNIQUE NOT NULL,
  merchant_id UUID REFERENCES merchants(id),
  amount NUMERIC(18,6) NOT NULL,
  token TEXT NOT NULL,
  memo TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  hcs_sequence BIGINT,
  status TEXT DEFAULT ('pending'), -- pending | paid | expired
  paid_by UUID REFERENCES customers(id),
  receipt_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

payments
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id TEXT UNIQUE NOT NULL,
  merchant_id UUID REFERENCES merchants(id),
  customer_id UUID REFERENCES customers(id),
  invoice_id UUID REFERENCES invoices(id),
  amount_paid NUMERIC(18,6) NOT NULL,
  amount_paid_token TEXT NOT NULL,
  customer_paid_with TEXT NOT NULL,
  customer_paid_amount NUMERIC(18,6) NOT NULL,
  swap_performed BOOLEAN DEFAULT FALSE,
  swap_tx_id TEXT,
  transfer_tx_id TEXT NOT NULL,
  protocol_fee NUMERIC(18,6) DEFAULT 0,
  price_impact_pct NUMERIC(5,2),
  finality_ms INTEGER,
  hcs_sequence BIGINT,
  refund_id UUID,
  is_batch BOOLEAN DEFAULT FALSE,
  batch_id TEXT,
  status TEXT DEFAULT ('confirmed'), -- confirmed | refunded | partially_refunded
  paid_at TIMESTAMPTZ NOT NULL
);

subscriptions
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id TEXT UNIQUE NOT NULL,
  merchant_id UUID REFERENCES merchants(id),
  customer_id UUID REFERENCES customers(id),
  amount NUMERIC(18,6) NOT NULL,
  token TEXT NOT NULL,
  frequency TEXT NOT NULL, -- WEEKLY | MONTHLY | QUARTERLY | ANNUAL
  next_payment_date TIMESTAMPTZ,
  payments_completed INTEGER DEFAULT 0,
  max_payments INTEGER,
  hcs_auth_sequence BIGINT,
  status TEXT DEFAULT ('active'), -- active | suspended | cancelled | completed
  cancelled_by TEXT, -- merchant | customer | system
  authorized_at TIMESTAMPTZ NOT NULL,
  cancelled_at TIMESTAMPTZ
);

refunds + batch_payments + event_log (abbreviated)
CREATE TABLE refunds (
  id, refund_id, payment_id, merchant_id, customer_id,
  amount, token_id, reason, refund_tx_id, hcs_sequence, issued_at
);

CREATE TABLE batch_payments (
  id, batch_id, customer_id, invoice_ids[], batch_tx_id,
  total_amount_hbar, invoice_count, finality_ms, hcs_sequence, paid_at
);

CREATE TABLE event_log (
  id, event_type, merchant_id, customer_id, payment_id, subscription_id,
  payload_json, hcs_sequence, tx_hash, created_at
);

19. Protocol Tokenomics & Sustainability
    PayTag must be economically self-sustaining without requiring ongoing grants. This section defines how the protocol funds its own operations, subsidizes new user onboarding, and remains competitive against traditional payment rails.

19.1 Revenue Model
Source   Mechanism
Protocol Fee (50 bps)   Primary revenue. Collected on every payment processed through PayTag. 0.50% of gross payment amount. Distributed to operating costs, sponsored accounts, and treasury (see §19.3 breakdown).
Merchant Premium Tier   Future: optional subscription fee for Established and Premium merchant features (Analytics API, white-label, enterprise dashboard). Free tier sufficient for basic usage — no paywall on core payment flow.
HashNS Registration   PayTag facilitates HashNS registrations at onboarding. If a referral or facilitation fee applies: routed to protocol treasury.
Dispute Resolution   Future: contested payment arbitration fee (refundable on successful appeal). Minor revenue, primarily spam deterrent.

19.2 Cost Model
Cost   Detail
Hedera Fees   HCS messages: ~$0.0001 each. HTS transfers: ~$0.001 each. Scheduled Transactions: ~$0.001 each. SaucerSwap contract calls: ~$0.005 each. Estimate: $500–$2,000/month at medium scale.
Agent Hosting   One VM per merchant (or shared multi-tenant agent): ~$20/month for 100 merchants on shared infra. Scales linearly.
Supabase   Pro plan: $25/month base. $5–10/month per 1M Realtime messages. Estimate: $100–$400/month.
Sponsored Accounts   0.5 HBAR per new customer ≈ $0.01. 1,000 new customers = 500 HBAR ($35). Funded by protocol fee reserve.
Support & Ops   Merchant onboarding review, HashNS issues, dispute escalations. Covered by protocol treasury.

19.3 Protocol Fee Distribution
50 bps collected on every payment, distributed as:
40% → Operating costs (Hedera fees, Agent hosting, Supabase)
30% → Sponsored Account Reserve (new customer onboarding)
20% → Protocol Treasury (infrastructure buffer, future development)
10% → Merchant Acquisition Fund (incentives for high-volume merchant referrals)

Fee is non-negotiable and set in the protocol fee contract — cannot be changed without governance action.

20. Future Expansion

20.1 Technology
- Point-of-Sale Hardware Integration: certified NFC-enabled POS terminals auto-generate invoices and display payment QR codes — removes phone dependency for high-volume merchants entirely
- AI Receipt OCR: customer photographs a paper receipt → AI extracts amount + merchant → auto-populates payment invoice — bridge between physical and crypto commerce
- Multi-Sig Merchant Wallets: business accounts requiring 2-of-3 approval for payments above threshold — enterprise treasury management on Hedera
- Cross-Chain Payment Bridge: accept payments from Ethereum, Polygon, or Solana via Wormhole → settle to Hedera merchant in desired token — true cross-chain without cross-chain risk during Hedera settlement

20.2 Financial Inclusion
- Mobile Money Off-Ramp: USDC → local mobile money (M-Pesa, GCash, bKash, Fawry) via Transak integration — for merchants without formal banking in emerging markets
- Merchant Credit Scoring: on-chain payment history becomes the basis for micro-credit — 12 mont

---

**Important note:** The document is truncated at the very end. The original JSONL line itself contains the marker `